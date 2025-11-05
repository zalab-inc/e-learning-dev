import { DashboardContent } from "../content"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Circle, Clock, FileText, PlayCircle, Layers, BookOpen, Award, TrendingUp, Target } from "lucide-react"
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
      <div className="space-y-8">
        {/* Course Hero Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border-2 border-primary/20">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:radial-gradient(white,transparent_85%)]"></div>
          <div className="relative px-6 py-8 md:px-8 md:py-12">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
                <BookOpen className="h-8 w-8 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="secondary" className="text-xs font-semibold">
                    COURSE
                  </Badge>
                  {progressPercentage === 100 && (
                    <Badge className="text-xs bg-gradient-to-r from-green-500 to-emerald-500 text-white">
                      <Award className="h-3 w-3 mr-1" />
                      Completed
                    </Badge>
                  )}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
                  {course.title}
                </h1>
                <p className="text-muted-foreground text-base md:text-lg max-w-3xl">
                  {course.description}
                </p>
              </div>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
              <div className="bg-background/50 backdrop-blur-sm rounded-xl p-4 border border-primary/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Layers className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{course.sections.length}</div>
                    <div className="text-xs text-muted-foreground">Sections</div>
                  </div>
                </div>
              </div>

              <div className="bg-background/50 backdrop-blur-sm rounded-xl p-4 border border-primary/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                    <Target className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{totalLessons}</div>
                    <div className="text-xs text-muted-foreground">Total Lessons</div>
                  </div>
                </div>
              </div>

              <div className="bg-background/50 backdrop-blur-sm rounded-xl p-4 border border-primary/10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{progressPercentage}%</div>
                    <div className="text-xs text-muted-foreground">Completed</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Card */}
        <Card className="border-2 shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Your Progress</CardTitle>
                <CardDescription className="text-sm mt-1">
                  {completedLessons} of {totalLessons} lessons completed
                </CardDescription>
              </div>
              {progressPercentage === 100 ? (
                <Link href="/dashboard/certificate">
                  <Button size="sm" className="gap-2">
                    <Award className="h-4 w-4" />
                    View Certificate
                  </Button>
                </Link>
              ) : (
                <Link href="/dashboard/progress">
                  <Button size="sm" variant="outline" className="gap-2">
                    View Details
                  </Button>
                </Link>
              )}
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="h-4 bg-muted rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-primary via-primary to-amber-500 transition-all duration-500 rounded-full relative overflow-hidden"
                  style={{ width: `${progressPercentage}%` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer"></div>
                </div>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground font-medium">
                  {totalLessons - completedLessons} lessons remaining
                </span>
                <span className="font-bold text-primary">{progressPercentage}%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Course Sections */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Course Content</h2>
              <p className="text-muted-foreground text-sm mt-1">
                {course.sections.length} sections with {totalLessons} lessons
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <Accordion
              type="multiple"
              defaultValue={course.sections.map(s => s.id)}
              className="space-y-4"
            >
              {course.sections.map((section) => {
                const sectionCompletedLessons = section.lessons.filter(
                  (lesson) => progressMap.get(lesson.id) === true
                ).length
                const sectionProgress = section.lessons.length > 0
                  ? Math.round((sectionCompletedLessons / section.lessons.length) * 100)
                  : 0

                return (
                  <AccordionItem
                    key={section.id}
                    value={section.id}
                    className="border-2 rounded-xl overflow-hidden bg-card shadow-sm hover:shadow-md transition-shadow"
                  >
                    <AccordionTrigger className="hover:no-underline cursor-pointer px-6 py-5 hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between w-full pr-4">
                        <div className="text-left flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Layers className="size-4 text-primary" />
                            </div>
                            <Badge variant="outline" className="text-xs font-semibold">
                              SECTION {section.order}
                            </Badge>
                          </div>
                          <div className="font-semibold text-lg mb-1">{section.title}</div>
                          <div className="text-sm text-muted-foreground">
                            {section.description}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 flex-shrink-0 ml-4">
                          <Badge
                            variant={sectionProgress === 100 ? "default" : "secondary"}
                            className={cn(
                              "text-xs font-semibold",
                              sectionProgress === 100 && "bg-gradient-to-r from-green-500 to-emerald-500"
                            )}
                          >
                            {sectionCompletedLessons}/{section.lessons.length} Lessons
                          </Badge>
                          <div className="flex items-center gap-2">
                            <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-primary to-amber-500 transition-all"
                                style={{ width: `${sectionProgress}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-primary min-w-[2.5rem] text-right">
                              {sectionProgress}%
                            </span>
                          </div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-6 pb-5">
                      <div className="space-y-2 pt-2">
                        {section.lessons.map((lesson, index) => {
                          const isCompleted = progressMap.get(lesson.id) === true
                          return (
                            <Link
                              key={lesson.id}
                              href={`/dashboard/course/lesson/${lesson.id}`}
                              className={cn(
                                "group flex items-start gap-4 p-4 rounded-xl border-2 transition-all cursor-pointer relative overflow-hidden",
                                isCompleted
                                  ? "bg-gradient-to-br from-green-50/50 to-emerald-50/30 dark:from-green-950/20 dark:to-emerald-950/10 border-green-200/50 dark:border-green-900/30 hover:shadow-md hover:border-green-300 dark:hover:border-green-800"
                                  : "bg-background hover:bg-muted/50 hover:shadow-md hover:border-primary/20"
                              )}
                            >
                              {/* Lesson Number */}
                              <div className={cn(
                                "w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm transition-all",
                                isCompleted
                                  ? "bg-green-500 text-white"
                                  : "bg-muted text-muted-foreground group-hover:bg-primary group-hover:text-primary-foreground"
                              )}>
                                {isCompleted ? (
                                  <CheckCircle2 className="size-5" />
                                ) : (
                                  <span>{index + 1}</span>
                                )}
                              </div>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-3 mb-2">
                                  <h4
                                    className={cn(
                                      "font-semibold text-sm leading-snug",
                                      isCompleted && "text-green-700 dark:text-green-400"
                                    )}
                                  >
                                    {lesson.title}
                                  </h4>
                                  <Badge
                                    variant={lesson.type === "VIDEO" ? "default" : "outline"}
                                    className="flex-shrink-0 text-xs gap-1"
                                  >
                                    {lesson.type === "VIDEO" ? (
                                      <PlayCircle className="size-3" />
                                    ) : (
                                      <FileText className="size-3" />
                                    )}
                                    {lesson.type.toLowerCase()}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed mb-2">
                                  {lesson.description}
                                </p>
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <Clock className="size-3.5" />
                                    <span className="font-medium">{lesson.duration}</span>
                                  </div>
                                  {isCompleted && (
                                    <Badge variant="secondary" className="text-xs bg-green-100 dark:bg-green-950/50 text-green-700 dark:text-green-400">
                                      ✓ Completed
                                    </Badge>
                                  )}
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
          </div>
        </div>
      </div>
    </DashboardContent>
  )
}
