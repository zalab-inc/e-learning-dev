import { getSession } from "@/lib/session"
import { DashboardContent } from "./content"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, Clock, Award, TrendingUp, PlayCircle, FileText } from "lucide-react"
import prisma from "@/lib/prisma"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function DashboardPage() {
  const session = await getSession()

  if (!session.isLoggedIn || !session.userId) {
    redirect("/auth/login")
  }

  // Fetch course with sections and lessons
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

  // Calculate total duration (rough estimate)
  const totalMinutes = course.sections.reduce((acc, section) => {
    return acc + section.lessons.reduce((lessonAcc, lesson) => {
      const minutes = parseInt(lesson.duration) || 0
      return lessonAcc + minutes
    }, 0)
  }, 0)
  const totalHours = (totalMinutes / 60).toFixed(1)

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

  const stats = [
    {
      title: "Total Lessons",
      value: totalLessons.toString(),
      description: "In your course",
      icon: BookOpen,
      trend: `${course.sections.length} sections`,
    },
    {
      title: "Completed",
      value: completedLessons.toString(),
      description: "Lessons finished",
      icon: Award,
      trend: `${totalLessons - completedLessons} remaining`,
    },
    {
      title: "Progress",
      value: `${progressPercentage}%`,
      description: "Overall completion",
      icon: TrendingUp,
      trend: progressPercentage === 100 ? "Course completed!" : "Keep going!",
    },
    {
      title: "Course Duration",
      value: `${totalHours}h`,
      description: "Total content time",
      icon: Clock,
      trend: `${totalMinutes} minutes`,
    },
  ]

  return (
    <DashboardContent>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome back, {session.name}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your learning journey today.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    {stat.title}
                  </CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.description}
                  </p>
                  <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                    {stat.trend}
                  </p>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="col-span-4">
            <CardHeader>
              <CardTitle>Continue Learning</CardTitle>
              <CardDescription>
                Pick up where you left off
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {nextLesson ? (
                <Link
                  href={`/dashboard/course/lesson/${nextLesson.id}`}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3 flex-1">
                    <div className="flex-shrink-0 mt-0.5">
                      {nextLesson.type === "VIDEO" ? (
                        <PlayCircle className="size-5 text-primary" />
                      ) : (
                        <FileText className="size-5 text-primary" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{nextLesson.title}</h3>
                      <p className="text-sm text-muted-foreground">{nextLesson.section.title}</p>
                      <div className="mt-2 w-full bg-secondary rounded-full h-2">
                        <div className="bg-primary h-2 rounded-full" style={{ width: `${progressPercentage}%` }} />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">{progressPercentage}% course complete</p>
                    </div>
                  </div>
                </Link>
              ) : (
                <div className="p-4 border rounded-lg text-center">
                  <p className="text-sm text-muted-foreground">
                    {progressPercentage === 100 ? "Congratulations! You've completed the course!" : "No lessons available"}
                  </p>
                </div>
              )}

              {progressPercentage < 100 && (
                <Link href="/dashboard/course">
                  <Button className="w-full cursor-pointer">
                    View Full Course
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          <Card className="col-span-3">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>
                Your latest achievements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentlyCompleted.length > 0 ? (
                recentlyCompleted.map((progress) => (
                  <div key={progress.id} className="flex items-start gap-3">
                    <div className="mt-1 w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">Completed: {progress.lesson.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {progress.completedAt && new Date(progress.completedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-sm text-muted-foreground">No completed lessons yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Start learning to see your progress here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardContent>
  )
}
