import { DashboardContent } from "../content"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Clock, BookOpen, TrendingUp, PlayCircle, FileText, Award } from "lucide-react"
import prisma from "@/lib/prisma"
import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"

export default async function ProgressPage() {
  const session = await getSession()

  if (!session.isLoggedIn || !session.userId) {
    redirect("/auth/login")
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
  })

  if (!course) {
    return (
      <DashboardContent>
        <div className="text-center py-12">
          <h1 className="text-2xl font-bold">No course found</h1>
          <p className="text-muted-foreground mt-2">Please contact support.</p>
        </div>
      </DashboardContent>
    )
  }

  // Fetch user's lesson progress
  const lessonProgress = await prisma.lessonProgress.findMany({
    where: { userId: session.userId },
    include: {
      lesson: {
        include: {
          section: true,
        },
      },
    },
    orderBy: { completedAt: "desc" },
  })

  // Calculate statistics
  const totalLessons = course.sections.reduce((acc, section) => acc + section.lessons.length, 0)
  const completedLessons = lessonProgress.filter((p) => p.isCompleted).length
  const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  // Get recently completed lessons (last 5)
  const recentlyCompleted = lessonProgress
    .filter((p) => p.isCompleted && p.completedAt)
    .slice(0, 5)

  // Find next lesson to continue
  let nextLesson = null
  for (const section of course.sections) {
    for (const lesson of section.lessons) {
      const isCompleted = lessonProgress.some((p) => p.lessonId === lesson.id && p.isCompleted)
      if (!isCompleted) {
        nextLesson = { ...lesson, section }
        break
      }
    }
    if (nextLesson) break
  }

  // Calculate section-wise progress
  const sectionProgress = course.sections.map((section) => {
    const sectionLessons = section.lessons
    const completedInSection = sectionLessons.filter((lesson) =>
      lessonProgress.some((p) => p.lessonId === lesson.id && p.isCompleted)
    ).length
    const percentage = sectionLessons.length > 0
      ? Math.round((completedInSection / sectionLessons.length) * 100)
      : 0

    return {
      section,
      completed: completedInSection,
      total: sectionLessons.length,
      percentage,
    }
  })

  return (
    <DashboardContent>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Progress</h1>
          <p className="text-muted-foreground mt-1">
            Track your learning journey and achievements
          </p>
        </div>

        {/* Overall Statistics */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Lessons</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalLessons}</div>
              <p className="text-xs text-muted-foreground">
                Across {course.sections.length} sections
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completed</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedLessons}</div>
              <p className="text-xs text-muted-foreground">
                {totalLessons - completedLessons} remaining
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Progress</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{progressPercentage}%</div>
              <Progress value={progressPercentage} className="mt-2" />
            </CardContent>
          </Card>
        </div>

        {/* Continue Learning */}
        {nextLesson && (
          <Card>
            <CardHeader>
              <CardTitle>Continue Learning</CardTitle>
              <CardDescription>Pick up where you left off</CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                href={`/dashboard/course/lesson/${nextLesson.id}`}
                className={cn(
                  "flex items-start gap-3 p-4 rounded-lg border transition-colors cursor-pointer hover:bg-muted/50"
                )}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {nextLesson.type === "VIDEO" ? (
                    <PlayCircle className="size-5 text-primary" />
                  ) : (
                    <FileText className="size-5 text-primary" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-medium">{nextLesson.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {nextLesson.section.title}
                      </p>
                    </div>
                    <Badge variant="secondary">
                      <Clock className="size-3 mr-1" />
                      {nextLesson.duration}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">
                    {nextLesson.description}
                  </p>
                </div>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Section Progress */}
        <Card>
          <CardHeader>
            <CardTitle>Progress by Section</CardTitle>
            <CardDescription>Your completion status for each section</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {sectionProgress.map(({ section, completed, total, percentage }) => (
              <div key={section.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h4 className="font-medium">{section.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {completed} of {total} lessons completed
                    </p>
                  </div>
                  <Badge variant={percentage === 100 ? "default" : "secondary"}>
                    {percentage}%
                  </Badge>
                </div>
                <Progress value={percentage} />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recently Completed */}
        {recentlyCompleted.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Recently Completed</CardTitle>
              <CardDescription>Your latest achievements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentlyCompleted.map((progress) => (
                  <Link
                    key={progress.id}
                    href={`/dashboard/course/lesson/${progress.lesson.id}`}
                    className="flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer hover:bg-muted/50"
                  >
                    <CheckCircle2 className="size-5 text-primary flex-shrink-0 mt-0.5" />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm">{progress.lesson.title}</h4>
                      <p className="text-xs text-muted-foreground mt-1">
                        {progress.lesson.section.title}
                      </p>
                      {progress.completedAt && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Completed {new Date(progress.completedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </p>
                      )}
                    </div>
                    <Badge variant="outline" className="flex-shrink-0">
                      <Clock className="size-3 mr-1" />
                      {progress.lesson.duration}
                    </Badge>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Completion Message */}
        {progressPercentage === 100 && (
          <Card className="border-primary bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="size-6 text-primary" />
                Course Completed!
              </CardTitle>
              <CardDescription>
                Congratulations! You've completed all lessons in this course.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/certificate">
                <Button className="gap-2">
                  <Award className="h-4 w-4" />
                  View Certificate
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardContent>
  )
}
