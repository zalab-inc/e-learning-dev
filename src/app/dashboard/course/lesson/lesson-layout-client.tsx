"use client"

import { usePathname } from "next/navigation"
import { LessonSidebar } from "./lesson-sidebar"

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

  // Extract lessonId from pathname: /dashboard/course/lesson/[lessonId]
  const segments = pathname.split("/")
  const lessonId = segments[segments.length - 1] || ""

  return (
    <div className="flex flex-1 overflow-hidden">
      <LessonSidebar
        course={course}
        currentLessonId={lessonId}
        completedLessonIds={completedLessonIds}
      />
      <div className="flex flex-col flex-1 md:ml-80 overflow-hidden">
        {children}
      </div>
    </div>
  )
}
