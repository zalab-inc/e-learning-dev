"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LessonSidebar } from "./lesson-sidebar"
import { MobileLessonSidebar } from "./mobile-lesson-sidebar"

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

interface LessonLayoutClientProps {
  course: Course
  completedLessonIds: string[]
  children: React.ReactNode
}

export function LessonLayoutClient({
  course,
  completedLessonIds,
  children,
}: LessonLayoutClientProps) {
  const pathname = usePathname()
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  // Extract lessonId from pathname: /dashboard/course/lesson/[lessonId]
  const segments = pathname.split("/")
  const lessonId = segments[segments.length - 1] || ""

  // Listen for header menu button clicks (custom event from parent)
  useEffect(() => {
    const handleMenuClick = () => {
      setMobileSidebarOpen(true)
    }

    window.addEventListener("mobile-menu-click", handleMenuClick)
    return () => {
      window.removeEventListener("mobile-menu-click", handleMenuClick)
    }
  }, [])

  return (
    <div className="flex flex-1 overflow-hidden relative">
      {/* Desktop Lesson Sidebar */}
      <LessonSidebar
        course={course}
        currentLessonId={lessonId}
        completedLessonIds={completedLessonIds}
      />

      {/* Mobile Lesson Sidebar */}
      <MobileLessonSidebar
        open={mobileSidebarOpen}
        onOpenChange={setMobileSidebarOpen}
        course={course}
        currentLessonId={lessonId}
        completedLessonIds={completedLessonIds}
      />

      {/* Floating Mobile Menu Button */}
      <Button
        variant="outline"
        size="icon"
        onClick={() => setMobileSidebarOpen(true)}
        className="md:hidden fixed bottom-6 right-6 z-40 h-14 w-14 rounded-full shadow-lg bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
      >
        <Menu className="h-6 w-6" />
      </Button>

      <div className="flex flex-col flex-1 md:ml-80 overflow-hidden">
        {children}
      </div>
    </div>
  )
}
