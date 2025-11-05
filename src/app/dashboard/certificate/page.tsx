import { DashboardContent } from "../content";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { CertificateView } from "./certificate-view";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Award, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function CertificatePage() {
  const session = await getSession();

  if (!session.isLoggedIn || !session.userId) {
    redirect("/auth/login");
  }

  // Fetch course with all sections and lessons
  const course = await prisma.course.findFirst({
    include: {
      sections: {
        include: {
          lessons: {
            orderBy: { order: "asc" },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  });

  if (!course) {
    return (
      <DashboardContent>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold">No course found</h1>
          <p className="text-muted-foreground mt-2">Please contact support.</p>
        </div>
      </DashboardContent>
    );
  }

  // Fetch user's lesson progress
  const lessonProgress = await prisma.lessonProgress.findMany({
    where: { userId: session.userId },
  });

  // Calculate progress
  const totalLessons = course.sections.reduce(
    (acc, section) => acc + section.lessons.length,
    0
  );
  const completedLessons = lessonProgress.filter((p) => p.isCompleted).length;
  const progressPercentage =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const isEligible = progressPercentage === 100;

  // If not eligible, show progress message
  if (!isEligible) {
    return (
      <DashboardContent>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Certificate</h1>
            <p className="text-muted-foreground mt-1">
              Complete the course to earn your certificate
            </p>
          </div>

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You need to complete all lessons to be eligible for a certificate.
              You are currently at {progressPercentage}% completion.
            </AlertDescription>
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Certificate Requirements
              </CardTitle>
              <CardDescription>
                Complete the following to earn your certificate
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Course Progress</span>
                  <span className="text-sm text-muted-foreground">
                    {completedLessons} / {totalLessons} lessons
                  </span>
                </div>
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary transition-all"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>

              <div className="pt-4">
                <Link href="/dashboard/progress">
                  <Button>View Progress</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardContent>
    );
  }

  // User is eligible - check if certificate exists
  let certificate = await prisma.certificate.findUnique({
    where: {
      userId_courseId: {
        userId: session.userId,
        courseId: course.id,
      },
    },
    include: {
      user: true,
      course: true,
    },
  });

  // If certificate doesn't exist, create it
  if (!certificate) {
    // Get the latest completion date
    const completedLessonsWithDates = lessonProgress.filter(
      (p) => p.isCompleted && p.completedAt
    );
    const completedAt = completedLessonsWithDates.reduce((latest, current) => {
      const currentDate = current.completedAt;
      if (!currentDate) return latest;
      if (!latest) return currentDate;
      return currentDate > latest ? currentDate : latest;
    }, null as Date | null);

    if (!completedAt) {
      return (
        <DashboardContent>
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              Error: Unable to determine completion date. Please contact support.
            </AlertDescription>
          </Alert>
        </DashboardContent>
      );
    }

    // Generate unique certificate number
    const year = new Date().getFullYear();
    const randomString = Math.random()
      .toString(36)
      .substring(2, 10)
      .toUpperCase();
    const certificateNumber = `CERT-${year}-${randomString}`;

    // Create certificate
    certificate = await prisma.certificate.create({
      data: {
        userId: session.userId,
        courseId: course.id,
        certificateNumber,
        completedAt,
      },
      include: {
        user: true,
        course: true,
      },
    });
  }

  return (
    <DashboardContent>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Award className="h-8 w-8 text-primary" />
            Your Certificate
          </h1>
          <p className="text-muted-foreground mt-1">
            Congratulations on completing the course!
          </p>
        </div>

        <Alert className="bg-primary/5 border-primary/20">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <AlertDescription>
            You have successfully completed all lessons in {course.title}. Your
            certificate is ready to download and share.
          </AlertDescription>
        </Alert>

        <CertificateView
          certificateNumber={certificate.certificateNumber}
          userName={certificate.user.name}
          courseTitle={certificate.course.title}
          completedAt={certificate.completedAt}
          issuedAt={certificate.issuedAt}
        />
      </div>
    </DashboardContent>
  );
}
