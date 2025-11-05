import { DashboardContent } from "../content"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { CheckCircle2, Circle, Clock, FileText, PlayCircle, Layers } from "lucide-react"
import { cn } from "@/lib/utils"
import prisma from "@/lib/prisma"
import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function CoursePage() {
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
    select: { lessonId: true, isCompleted: true },
  })

  // Create a map for quick lookup
  const progressMap = new Map(
    lessonProgress.map((p) => [p.lessonId, p.isCompleted])
  )

  // Calculate overall progress
  const totalLessons = course.sections.reduce((acc, section) => acc + section.lessons.length, 0)
  const completedLessons = course.sections.reduce(
    (acc, section) => acc + section.lessons.filter((lesson) => progressMap.get(lesson.id) === true).length,
    0
  )
  const progressPercentage = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0

  return (
    <DashboardContent>
      <div className="space-y-6">
        {/* Course Header */}
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{course.title}</h1>
          <p className="text-muted-foreground mt-1">{course.description}</p>
        </div>

        {/* Progress Card */}
        <Card>
          <CardHeader>
            <CardTitle>Course Progress</CardTitle>
            <CardDescription>
              {completedLessons} of {totalLessons} lessons completed
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Overall Progress</span>
                <span className="font-medium">{progressPercentage}%</span>
              </div>
              <div className="h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Course Sections */}
        <Card>
          <CardHeader>
            <CardTitle>Course Content</CardTitle>
            <CardDescription>
              {course.sections.length} sections • {totalLessons} lessons
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion
              type="multiple"
              defaultValue={course.sections.map(s => s.id)}
              className="w-full"
            >
              {course.sections.map((section) => {
                const sectionCompletedLessons = section.lessons.filter(
                  (lesson) => progressMap.get(lesson.id) === true
                ).length
                const sectionProgress = section.lessons.length > 0
                  ? Math.round((sectionCompletedLessons / section.lessons.length) * 100)
                  : 0

                return (
                  <AccordionItem key={section.id} value={section.id}>
                    <AccordionTrigger className="hover:no-underline cursor-pointer">
                      <div className="flex items-start justify-between w-full pr-4">
                        <div className="text-left">
                          <div className="flex items-center gap-2 mb-1">
                            <Layers className="size-4 text-muted-foreground" />
                            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                              Section {section.order}
                            </span>
                          </div>
                          <div className="font-medium">{section.title}</div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {section.description}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <Badge variant="secondary" className="text-xs">
                            {sectionCompletedLessons}/{section.lessons.length}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {sectionProgress}%
                          </span>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="space-y-2 pt-2">
                        {section.lessons.map((lesson) => {
                          const isCompleted = progressMap.get(lesson.id) === true
                          return (
                            <Link
                              key={lesson.id}
                              href={`/dashboard/course/lesson/${lesson.id}`}
                              className={cn(
                                "flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer",
                                isCompleted
                                  ? "bg-green-50/50 dark:bg-green-950/20 border-green-200/50 dark:border-green-900/30 hover:bg-green-100/50 dark:hover:bg-green-950/30"
                                  : "bg-background hover:bg-muted/50"
                              )}
                            >
                              <div className="flex-shrink-0 mt-0.5">
                                {isCompleted ? (
                                  <CheckCircle2 className="size-5 text-green-500" />
                                ) : (
                                  <Circle className="size-5 text-muted-foreground" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <h4
                                    className={cn(
                                      "font-medium text-sm",
                                      isCompleted && "text-green-700 dark:text-green-400"
                                    )}
                                  >
                                    {lesson.title}
                                  </h4>
                                  <Badge
                                    variant={lesson.type === "VIDEO" ? "default" : "outline"}
                                    className="flex-shrink-0 text-xs"
                                  >
                                    {lesson.type === "VIDEO" ? (
                                      <PlayCircle className="size-3 mr-1" />
                                    ) : (
                                      <FileText className="size-3 mr-1" />
                                    )}
                                    {lesson.type.toLowerCase()}
                                  </Badge>
                                </div>
                              <p className="text-xs text-muted-foreground mt-1">
                                {lesson.description}
                              </p>
                              <div className="flex items-center gap-1 mt-2 text-xs text-muted-foreground">
                                <Clock className="size-3" />
                                <span>{lesson.duration}</span>
                              </div>
                            </div>
                            </Link>
                          )
                        })}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </DashboardContent>
  )
}
