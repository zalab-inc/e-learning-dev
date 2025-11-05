"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronDown, ChevronRight, CheckCircle2, Circle, PlayCircle, FileText, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"

interface Lesson {
  id: string
  title: string
  type: string
  duration: string
  order: number
}

interface Section {
  id: string
  title: string
  order: number
  lessons: Lesson[]
}

interface Course {
  id: string
  title: string
  sections: Section[]
}

interface LessonSidebarProps {
  course: Course
  currentLessonId: string
  completedLessonIds: string[]
}

export function LessonSidebar({ course, currentLessonId, completedLessonIds }: LessonSidebarProps) {
  // Find current section to expand it by default
  const currentSection = course.sections.find((section) =>
    section.lessons.some((lesson) => lesson.id === currentLessonId)
  )

  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(currentSection ? [currentSection.id] : [])
  )

  const toggleSection = (sectionId: string) => {
    const newExpanded = new Set(expandedSections)
    if (newExpanded.has(sectionId)) {
      newExpanded.delete(sectionId)
    } else {
      newExpanded.add(sectionId)
    }
    setExpandedSections(newExpanded)
  }

  const pathname = usePathname()

  return (
    <div className="hidden md:flex md:w-80 md:flex-col md:fixed md:inset-y-0 md:left-[60px] bg-background border-r">
      <div className="flex flex-col h-full">
        {/* Course Title */}
        <div className="flex items-center gap-3 h-16 px-6 border-b bg-muted/30">
          <BookOpen className="size-5 text-primary flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <h2 className="font-semibold text-sm truncate">{course.title}</h2>
            <p className="text-xs text-muted-foreground">Course Syllabus</p>
          </div>
        </div>

        {/* Sections and Lessons */}
        <div className="flex-1 min-h-0">
          <ScrollArea className="h-full">
          <div className="py-4 pl-4 pr-6 space-y-3">
            {course.sections.map((section) => {
              const isExpanded = expandedSections.has(section.id)
              const completedCount = section.lessons.filter((lesson) =>
                completedLessonIds.includes(lesson.id)
              ).length
              const totalCount = section.lessons.length
              const hasCurrentLesson = section.lessons.some((lesson) => lesson.id === currentLessonId)

              return (
                <div key={section.id} className="space-y-1">
                  {/* Section Header */}
                  <button
                    onClick={() => toggleSection(section.id)}
                    className={cn(
                      "w-full flex items-start gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-all hover:bg-muted/70 cursor-pointer group",
                      hasCurrentLesson && "bg-muted/50"
                    )}
                  >
                    {/* Chevron Icon */}
                    <div className="flex-shrink-0 mt-0.5">
                      {isExpanded ? (
                        <ChevronDown className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      ) : (
                        <ChevronRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                      )}
                    </div>

                    {/* Section Title & Badge */}
                    <div className="flex-1 text-left min-w-0">
                      <div className="truncate block mb-1.5">
                        {section.order}. {section.title}
                      </div>

                      {/* Progress Badge */}
                      <Badge
                        variant="secondary"
                        className="min-w-[3rem] justify-center font-semibold tabular-nums"
                      >
                        {completedCount}/{totalCount}
                      </Badge>
                    </div>
                  </button>

                  {/* Lessons */}
                  {isExpanded && (
                    <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-muted pl-3">
                      {section.lessons.map((lesson) => {
                        const isCompleted = completedLessonIds.includes(lesson.id)
                        const isCurrent = lesson.id === currentLessonId
                        const lessonUrl = `/dashboard/course/lesson/${lesson.id}`

                        return (
                          <Link
                            key={lesson.id}
                            href={lessonUrl}
                            className={cn(
                              "flex items-start gap-2.5 px-3 py-2.5 rounded-md text-sm transition-all group cursor-pointer border-2",
                              isCurrent
                                ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-500 text-emerald-700 dark:text-emerald-400 font-semibold shadow-sm ring-1 ring-emerald-500/20"
                                : "border-transparent hover:bg-muted/60 hover:border-muted",
                              isCompleted && !isCurrent && "text-muted-foreground"
                            )}
                          >
                            {/* Status Icon */}
                            <div className="flex-shrink-0 mt-0.5">
                              {isCompleted ? (
                                <CheckCircle2 className={cn(
                                  "size-4",
                                  isCurrent ? "text-emerald-600 dark:text-emerald-400" : "text-primary"
                                )} />
                              ) : (
                                <Circle className={cn(
                                  "size-4",
                                  isCurrent ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                                )} />
                              )}
                            </div>

                            {/* Lesson Title */}
                            <span className="flex-1 font-normal leading-snug line-clamp-2 min-w-0">
                              {lesson.title}
                            </span>

                            {/* Lesson Type Icon */}
                            <div className="flex-shrink-0 mt-0.5">
                              {lesson.type === "VIDEO" ? (
                                <PlayCircle className={cn(
                                  "size-3.5",
                                  isCurrent ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                                )} />
                              ) : (
                                <FileText className={cn(
                                  "size-3.5",
                                  isCurrent ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground"
                                )} />
                              )}
                            </div>
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
          </ScrollArea>
        </div>
      </div>
    </div>
  )
}
