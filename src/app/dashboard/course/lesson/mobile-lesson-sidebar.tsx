"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Home,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  UserCircle,
  KeyRound,
  Award,
  CheckCircle2,
  Circle,
  PlayCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  LogOut,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { logoutAction } from "@/app/auth/login/login-actions"

const mainNavigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Course Content",
    href: "/dashboard/course",
    icon: BookOpen,
  },
  {
    title: "My Progress",
    href: "/dashboard/progress",
    icon: GraduationCap,
  },
  {
    title: "Certificate",
    href: "/dashboard/certificate",
    icon: Award,
  },
  {
    title: "Edit Profile",
    href: "/dashboard/edit-profile",
    icon: UserCircle,
  },
  {
    title: "Change Password",
    href: "/dashboard/change-password",
    icon: KeyRound,
  },
]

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

interface MobileLessonSidebarProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  course: Course
  currentLessonId: string
  completedLessonIds: string[]
}

export function MobileLessonSidebar({
  open,
  onOpenChange,
  course,
  currentLessonId,
  completedLessonIds,
}: MobileLessonSidebarProps) {
  const pathname = usePathname()
  const [expandedSections, setExpandedSections] = useState<Set<string>>(
    new Set(course.sections.map((s) => s.id))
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

  const handleLogout = async () => {
    await logoutAction()
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[320px] p-0 md:hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <SheetHeader className="border-b px-6 py-4">
            <Link
              href="/dashboard"
              className="flex items-center gap-3"
              onClick={() => onOpenChange(false)}
            >
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                <Home className="w-6 h-6 text-primary-foreground" />
              </div>
              <SheetTitle className="text-xl font-semibold">
                E-Learning
              </SheetTitle>
            </Link>
          </SheetHeader>

          <ScrollArea className="flex-1">
            {/* Main Navigation */}
            <div className="border-b py-4 px-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-4">
                Main Navigation
              </h3>
              <div className="space-y-1">
                {mainNavigationItems.map((item) => {
                  const isActive = pathname === item.href
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => onOpenChange(false)}
                      className={cn(
                        "flex items-center gap-3 px-4 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer",
                        isActive
                          ? "bg-primary/10 text-primary"
                          : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      )}
                    >
                      <item.icon
                        className={cn(
                          "h-4 w-4 flex-shrink-0",
                          isActive ? "text-primary" : "text-muted-foreground"
                        )}
                      />
                      <span>{item.title}</span>
                    </Link>
                  )
                })}
              </div>
            </div>

            {/* Lesson Navigation */}
            <div className="py-4 px-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-4">
                Course Lessons
              </h3>
              <div className="space-y-3">
                {course.sections.map((section) => {
                  const isExpanded = expandedSections.has(section.id)
                  const sectionCompletedCount = section.lessons.filter((lesson) =>
                    completedLessonIds.includes(lesson.id)
                  ).length
                  const sectionProgress =
                    section.lessons.length > 0
                      ? Math.round((sectionCompletedCount / section.lessons.length) * 100)
                      : 0

                  return (
                    <div key={section.id}>
                      {/* Section Header */}
                      <button
                        onClick={() => toggleSection(section.id)}
                        className="w-full flex items-center justify-between px-4 py-2 text-sm font-semibold hover:bg-muted rounded-lg transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2 flex-1 min-w-0">
                          <span className="truncate">{section.title}</span>
                          <span className="text-xs text-muted-foreground flex-shrink-0">
                            {sectionProgress}%
                          </span>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 flex-shrink-0 text-muted-foreground" />
                        )}
                      </button>

                      {/* Section Lessons */}
                      {isExpanded && (
                        <div className="mt-1 space-y-1 pl-2">
                          {section.lessons.map((lesson) => {
                            const isCompleted = completedLessonIds.includes(lesson.id)
                            const isCurrent = currentLessonId === lesson.id
                            const lessonUrl = `/dashboard/course/lesson/${lesson.id}`

                            return (
                              <Link
                                key={lesson.id}
                                href={lessonUrl}
                                onClick={() => onOpenChange(false)}
                                className={cn(
                                  "flex items-start gap-2.5 px-3 py-2.5 rounded-md text-sm transition-all cursor-pointer border-2",
                                  isCurrent
                                    ? "bg-emerald-50 dark:bg-emerald-900/50 border-emerald-500 text-emerald-800 dark:text-emerald-50 font-semibold shadow-sm"
                                    : "border-transparent hover:bg-muted/60 hover:border-muted",
                                  isCompleted && !isCurrent && "text-muted-foreground"
                                )}
                              >
                                {/* Status Icon */}
                                <div className="flex-shrink-0 mt-0.5">
                                  {isCompleted ? (
                                    <CheckCircle2
                                      className={cn(
                                        "size-4",
                                        isCurrent
                                          ? "text-emerald-700 dark:text-emerald-100"
                                          : "text-primary"
                                      )}
                                    />
                                  ) : (
                                    <Circle
                                      className={cn(
                                        "size-4",
                                        isCurrent
                                          ? "text-emerald-700 dark:text-emerald-100"
                                          : "text-muted-foreground"
                                      )}
                                    />
                                  )}
                                </div>

                                {/* Lesson Title */}
                                <span className="flex-1 font-normal leading-snug line-clamp-2 min-w-0">
                                  {lesson.title}
                                </span>

                                {/* Lesson Type Icon */}
                                <div className="flex-shrink-0 mt-0.5">
                                  {lesson.type === "VIDEO" ? (
                                    <PlayCircle
                                      className={cn(
                                        "size-3.5",
                                        isCurrent
                                          ? "text-emerald-700 dark:text-emerald-100"
                                          : "text-muted-foreground"
                                      )}
                                    />
                                  ) : (
                                    <FileText
                                      className={cn(
                                        "size-3.5",
                                        isCurrent
                                          ? "text-emerald-700 dark:text-emerald-100"
                                          : "text-muted-foreground"
                                      )}
                                    />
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
            </div>
          </ScrollArea>

          {/* Logout Button */}
          <div className="border-t px-4 py-4">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
