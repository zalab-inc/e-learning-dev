import { DashboardContent } from "@/app/dashboard/content"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import prisma from "@/lib/prisma"
import { getSession } from "@/lib/session"
import { CheckCircle2, Circle, Clock, ChevronLeft, ChevronRight, PlayCircle, FileText } from "lucide-react"
import { redirect, notFound } from "next/navigation"
import Link from "next/link"
import { LessonProgressToggle } from "./lesson-progress-toggle"
import { YouTubePlayer } from "@/components/youtube-player"

interface LessonPageProps {
  params: Promise<{
    lessonId: string
  }>
}

export default async function LessonPage({ params }: LessonPageProps) {
  const { lessonId } = await params
  const session = await getSession()

  if (!session.isLoggedIn || !session.userId) {
    redirect("/auth/login")
  }

  // Fetch lesson with section and course info
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: {
      section: {
        include: {
          course: {
            include: {
              sections: {
                include: {
                  lessons: {
                    orderBy: { order: "asc" },
                    select: { id: true, order: true },
                  },
                },
                orderBy: { order: "asc" },
              },
            },
          },
          lessons: {
            orderBy: { order: "asc" },
            select: { id: true, order: true },
          },
        },
      },
    },
  })

  if (!lesson) {
    notFound()
  }

  // Get user's progress for this lesson
  const progress = await prisma.lessonProgress.findUnique({
    where: {
      userId_lessonId: {
        userId: session.userId,
        lessonId: lesson.id,
      },
    },
  })

  const isCompleted = progress?.isCompleted ?? false

  // Find previous and next lessons (across sections)
  const allSections = lesson.section.course.sections
  const currentSectionIndex = allSections.findIndex((s) => s.id === lesson.section.id)
  const currentSection = allSections[currentSectionIndex]
  const currentLessonIndex = currentSection.lessons.findIndex((l) => l.id === lesson.id)

  let previousLesson = null
  let nextLesson = null

  // Find previous lesson
  if (currentLessonIndex > 0) {
    // Previous lesson in same section
    previousLesson = currentSection.lessons[currentLessonIndex - 1]
  } else if (currentSectionIndex > 0) {
    // Last lesson of previous section
    const previousSection = allSections[currentSectionIndex - 1]
    if (previousSection.lessons.length > 0) {
      previousLesson = previousSection.lessons[previousSection.lessons.length - 1]
    }
  }

  // Find next lesson
  if (currentLessonIndex < currentSection.lessons.length - 1) {
    // Next lesson in same section
    nextLesson = currentSection.lessons[currentLessonIndex + 1]
  } else if (currentSectionIndex < allSections.length - 1) {
    // First lesson of next section
    const nextSection = allSections[currentSectionIndex + 1]
    if (nextSection.lessons.length > 0) {
      nextLesson = nextSection.lessons[0]
    }
  }

  return (
    <DashboardContent>
      <div className="space-y-6">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/dashboard/course" className="hover:text-foreground transition-colors">
            {lesson.section.course.title}
          </Link>
          <ChevronRight className="size-4" />
          <span className="text-foreground">{lesson.section.title}</span>
        </div>

        {/* Lesson Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold tracking-tight">{lesson.title}</h1>
              {isCompleted && <CheckCircle2 className="size-6 text-primary" />}
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <Clock className="size-4" />
                <span>{lesson.duration}</span>
              </div>
              <Badge variant={lesson.type === "VIDEO" ? "default" : "outline"}>
                {lesson.type === "VIDEO" ? (
                  <PlayCircle className="size-3 mr-1" />
                ) : (
                  <FileText className="size-3 mr-1" />
                )}
                {lesson.type.toLowerCase()}
              </Badge>
            </div>
          </div>
        </div>

        {/* Lesson Content */}
        {lesson.type === "VIDEO" ? (
          <>
            {lesson.videoUrl ? (
              <YouTubePlayer videoUrl={lesson.videoUrl} title={lesson.title} />
            ) : (
              <div className="aspect-video bg-muted flex items-center justify-center rounded-lg">
                <div className="text-center">
                  <PlayCircle className="size-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">Video not available</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Video content will be added soon
                  </p>
                </div>
              </div>
            )}
          </>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Assignment Instructions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <p className="text-muted-foreground">
                  Assignment content and instructions will be displayed here.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Progress Toggle */}
        <div className="flex justify-center">
          <LessonProgressToggle lessonId={lesson.id} initialCompleted={isCompleted} />
        </div>

        {/* Lesson Description */}
        <Card>
          <CardHeader>
            <CardTitle>About this lesson</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{lesson.description}</p>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between pt-6">
          <div>
            {previousLesson ? (
              <Link href={`/dashboard/course/lesson/${previousLesson.id}`}>
                <Button variant="outline" className="cursor-pointer">
                  <ChevronLeft className="size-4 mr-2" />
                  Previous Lesson
                </Button>
              </Link>
            ) : (
              <Button variant="outline" disabled>
                <ChevronLeft className="size-4 mr-2" />
                Previous Lesson
              </Button>
            )}
          </div>
          <Link href="/dashboard/course">
            <Button variant="ghost" className="cursor-pointer">
              Back to Course
            </Button>
          </Link>
          <div>
            {nextLesson ? (
              <Link href={`/dashboard/course/lesson/${nextLesson.id}`}>
                <Button className="cursor-pointer">
                  Next Lesson
                  <ChevronRight className="size-4 ml-2" />
                </Button>
              </Link>
            ) : (
              <Button disabled>
                Next Lesson
                <ChevronRight className="size-4 ml-2" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </DashboardContent>
  )
}
