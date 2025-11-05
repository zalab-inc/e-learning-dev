import { DashboardContent } from "../content"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Clock, BookOpen, TrendingUp, PlayCircle, FileText, Award, Sparkles, Target, Zap } from "lucide-react"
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
      <div className="space-y-8">
        {/* Page Header with gradient accent */}
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-2xl blur-3xl -z-10"></div>
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text">
              My Progress
            </h1>
            <p className="text-muted-foreground text-lg">
              Track your learning journey and achievements
            </p>
          </div>
        </div>

        {/* Overall Statistics with modern cards */}
        <div className="grid gap-6 md:grid-cols-3">
          {/* Total Lessons Card */}
          <Card className="relative overflow-hidden border-2 hover:border-blue-500/50 transition-all duration-300 group hover:shadow-xl hover:shadow-blue-500/10 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl -z-10 group-hover:bg-blue-500/10 transition-colors"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                Total Lessons
              </CardTitle>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-blue-500/20 to-blue-600/20 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-blue-500/20">
                <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold bg-gradient-to-br from-blue-600 to-blue-800 dark:from-blue-400 dark:to-blue-600 bg-clip-text text-transparent">{totalLessons}</div>
              <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                Across {course.sections.length} sections
              </p>
            </CardContent>
          </Card>

          {/* Completed Card */}
          <Card className="relative overflow-hidden border-2 hover:border-emerald-500/50 transition-all duration-300 group hover:shadow-xl hover:shadow-emerald-500/10 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl -z-10 group-hover:bg-emerald-500/10 transition-colors"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                Completed
              </CardTitle>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold bg-gradient-to-br from-emerald-600 to-emerald-800 dark:from-emerald-400 dark:to-emerald-600 bg-clip-text text-transparent">{completedLessons}</div>
              <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5 text-emerald-500" />
                {totalLessons - completedLessons} remaining
              </p>
            </CardContent>
          </Card>

          {/* Progress Card */}
          <Card className="relative overflow-hidden border-2 hover:border-primary/50 transition-all duration-300 group hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl -z-10 group-hover:bg-primary/10 transition-colors"></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 relative z-10">
              <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
                Overall Progress
              </CardTitle>
              <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/30 flex items-center justify-center group-hover:scale-110 transition-transform shadow-lg shadow-primary/20">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-bold bg-gradient-to-br from-primary to-primary/70 bg-clip-text text-transparent">{progressPercentage}%</div>
              <Progress
                value={progressPercentage}
                className="mt-3 h-2.5 shadow-sm"
              />
            </CardContent>
          </Card>
        </div>

        {/* Continue Learning - Enhanced CTA */}
        {nextLesson && (
          <Card className="relative overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-background">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -z-10"></div>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Zap className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-xl">Continue Learning</CardTitle>
                  <CardDescription className="text-base">Pick up where you left off</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Link
                href={`/dashboard/course/lesson/${nextLesson.id}`}
                className="block group"
              >
                <div className="flex items-start gap-4 p-5 rounded-xl border-2 border-primary/20 bg-card transition-all hover:border-primary hover:shadow-lg hover:shadow-primary/10">
                  <div className="flex-shrink-0 mt-1">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      {nextLesson.type === "VIDEO" ? (
                        <PlayCircle className="h-6 w-6 text-primary" />
                      ) : (
                        <FileText className="h-6 w-6 text-primary" />
                      )}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg group-hover:text-primary transition-colors">
                          {nextLesson.title}
                        </h4>
                        <p className="text-sm text-muted-foreground mt-1">
                          {nextLesson.section.title}
                        </p>
                      </div>
                      <Badge variant="secondary" className="flex-shrink-0">
                        <Clock className="h-3 w-3 mr-1" />
                        {nextLesson.duration}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                      {nextLesson.description}
                    </p>
                    <Button className="mt-4 gap-2" size="sm">
                      <PlayCircle className="h-4 w-4" />
                      Start Lesson
                    </Button>
                  </div>
                </div>
              </Link>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Section Progress */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <BookOpen className="h-4 w-4 text-primary" />
                </div>
                Progress by Section
              </CardTitle>
              <CardDescription>Your completion status for each section</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {sectionProgress.map(({ section, completed, total, percentage }) => (
                <div key={section.id} className="space-y-3 p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold">{section.title}</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        {completed} of {total} lessons completed
                      </p>
                    </div>
                    <Badge
                      variant={percentage === 100 ? "default" : "secondary"}
                      className={cn(
                        "flex-shrink-0",
                        percentage === 100 && "bg-green-500 hover:bg-green-600"
                      )}
                    >
                      {percentage === 100 && <CheckCircle2 className="h-3 w-3 mr-1" />}
                      {percentage}%
                    </Badge>
                  </div>
                  <Progress
                    value={percentage}
                    className={cn(
                      "h-2",
                      percentage === 100 && "[&>div]:bg-green-500"
                    )}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recently Completed */}
          {recentlyCompleted.length > 0 && (
            <Card className="border-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                  </div>
                  Recently Completed
                </CardTitle>
                <CardDescription>Your latest achievements</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentlyCompleted.map((progress) => (
                    <Link
                      key={progress.id}
                      href={`/dashboard/course/lesson/${progress.lesson.id}`}
                      className="flex items-start gap-3 p-4 rounded-lg border-2 transition-all hover:border-primary/50 hover:shadow-md group bg-card"
                    >
                      <div className="h-10 w-10 rounded-lg bg-green-500/10 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium group-hover:text-primary transition-colors">
                          {progress.lesson.title}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-1">
                          {progress.lesson.section.title}
                        </p>
                        {progress.completedAt && (
                          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(progress.completedAt).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </p>
                        )}
                      </div>
                      <Badge variant="outline" className="flex-shrink-0 self-start">
                        {progress.lesson.duration}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Completion Message - Celebration Card */}
        {progressPercentage === 100 && (
          <Card className="relative overflow-hidden border-2 border-primary bg-gradient-to-br from-primary/10 via-primary/5 to-background">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl -z-10"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-green-500/10 rounded-full blur-3xl -z-10"></div>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-green-500/10 flex items-center justify-center">
                  <Award className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <CardTitle className="text-2xl flex items-center gap-2">
                    <Sparkles className="h-6 w-6 text-primary" />
                    Course Completed!
                  </CardTitle>
                  <CardDescription className="text-base mt-1">
                    Congratulations! You've completed all lessons in this course.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Link href="/dashboard/certificate">
                <Button size="lg" className="gap-2 shadow-lg">
                  <Award className="h-5 w-5" />
                  View Your Certificate
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardContent>
  )
}
