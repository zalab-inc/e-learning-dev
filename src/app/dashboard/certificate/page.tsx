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
        <div className="space-y-8 max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 mb-2">
              <Award className="h-8 w-8 text-amber-600 dark:text-amber-400" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
              Certificate of Completion
            </h1>
            <p className="text-muted-foreground text-lg">
              Complete the course to unlock your certificate
            </p>
          </div>

          {/* Progress Card */}
          <Card className="relative overflow-hidden border-2">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-amber-500/5"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-primary/10 to-transparent rounded-full blur-3xl"></div>

            <CardHeader className="relative text-center pb-6">
              <CardTitle className="text-2xl">Your Progress</CardTitle>
              <CardDescription className="text-base">
                You're {progressPercentage}% of the way there!
              </CardDescription>
            </CardHeader>

            <CardContent className="relative space-y-8 pb-8">
              {/* Circular Progress */}
              <div className="flex justify-center">
                <div className="relative">
                  <svg className="w-40 h-40 transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      className="text-muted/20"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="currentColor"
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 70}`}
                      strokeDashoffset={`${2 * Math.PI * 70 * (1 - progressPercentage / 100)}`}
                      className="text-primary transition-all duration-1000 ease-out"
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center flex-col">
                    <span className="text-4xl font-bold">{progressPercentage}%</span>
                    <span className="text-sm text-muted-foreground">Complete</span>
                  </div>
                </div>
              </div>

              {/* Progress Details */}
              <div className="space-y-4 max-w-md mx-auto">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">Lessons Completed</span>
                  <span className="text-muted-foreground font-semibold">
                    {completedLessons} / {totalLessons}
                  </span>
                </div>
                <div className="h-3 bg-muted rounded-full overflow-hidden shadow-inner">
                  <div
                    className="h-full bg-gradient-to-r from-primary to-amber-500 transition-all duration-1000 ease-out rounded-full"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>

                {progressPercentage > 0 && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground justify-center pt-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <span>Only {totalLessons - completedLessons} lesson{totalLessons - completedLessons !== 1 ? 's' : ''} remaining!</span>
                  </div>
                )}
              </div>

              {/* Requirements */}
              <div className="bg-muted/30 rounded-xl p-6 space-y-4 max-w-md mx-auto backdrop-blur-sm">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Award className="h-4 w-4 text-primary" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-medium">Certificate Requirements</p>
                    <p className="text-sm text-muted-foreground">
                      Complete all {totalLessons} lessons in the course to unlock your personalized certificate of completion.
                    </p>
                  </div>
                </div>
              </div>

              {/* CTA Button */}
              <div className="flex justify-center pt-4">
                <Link href="/dashboard/course">
                  <Button size="lg" className="gap-2 shadow-lg">
                    Continue Learning
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </Button>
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
      <div className="space-y-8 max-w-6xl mx-auto">
        {/* Header with celebration */}
        <div className="text-center space-y-4 relative">
          <div className="absolute inset-0 -z-10">
            <div className="absolute top-0 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute top-0 right-1/4 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>

          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-amber-500/20 mb-2 animate-bounce">
            <Award className="h-10 w-10 text-primary" />
          </div>

          <div className="space-y-2">
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-primary via-primary to-amber-500 bg-clip-text text-transparent">
              Congratulations!
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              You've successfully completed <span className="font-semibold text-foreground">{course.title}</span>
            </p>
          </div>
        </div>

        {/* Success Message */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-amber-500/5 to-primary/5 rounded-2xl blur"></div>
          <Alert className="relative bg-gradient-to-br from-background to-muted/30 border-2 border-primary/20 shadow-lg">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            <AlertDescription className="text-base">
              Your certificate is ready! Download, print, or share your achievement with the world.
            </AlertDescription>
          </Alert>
        </div>

        {/* Certificate View */}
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
