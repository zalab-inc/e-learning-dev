import { getSession } from "@/lib/session"
import { redirect } from "next/navigation"
import prisma from "@/lib/prisma"
import { LessonLayoutClient } from "./lesson-layout-client"
import { cache } from "react"

// Cache the course fetch to avoid duplicate requests
const getCourseWithProgress = cache(async (userId: string) => {
  // Fetch course with all sections and lessons
  const course = await prisma.course.findFirst({
    include: {
      sections: {
        include: {
          lessons: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              title: true,
              type: true,
              duration: true,
              order: true,
            },
          },
        },
        orderBy: { order: "asc" },
      },
    },
  })

  if (!course) {
    return null
  }

  // Fetch user's completed lessons
  const lessonProgress = await prisma.lessonProgress.findMany({
    where: {
      userId: userId,
      isCompleted: true,
    },
    select: {
      lessonId: true,
    },
  })

  const completedLessonIds = lessonProgress.map((p) => p.lessonId)

  return {
    course,
    completedLessonIds,
  }
})

export default async function LessonLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session.isLoggedIn || !session.userId) {
    redirect("/auth/login")
  }

  const data = await getCourseWithProgress(session.userId)

  if (!data) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <h2 className="text-2xl font-bold">No course found</h2>
          <p className="text-muted-foreground mt-2">Please contact support.</p>
        </div>
      </div>
    )
  }

  const { course, completedLessonIds } = data

  return (
    <LessonLayoutClient course={course} completedLessonIds={completedLessonIds}>
      {children}
    </LessonLayoutClient>
  )
}
