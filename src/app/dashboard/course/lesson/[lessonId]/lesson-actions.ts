"use server"

import { z } from "zod"
import { actionClient } from "@/lib/safe-action"
import prisma from "@/lib/prisma"
import { getSession } from "@/lib/session"
import { revalidatePath } from "next/cache"

const toggleLessonProgressSchema = z.object({
  lessonId: z.string().min(1, "Lesson ID is required"),
  isCompleted: z.boolean(),
})

export const toggleLessonProgressAction = actionClient
  .inputSchema(toggleLessonProgressSchema)
  .action(async ({ parsedInput: { lessonId, isCompleted } }) => {
    const session = await getSession()

    if (!session.isLoggedIn || !session.userId) {
      return { error: "You must be logged in to update lesson progress" }
    }

    try {
      // Check if lesson exists
      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
      })

      if (!lesson) {
        return { error: "Lesson not found" }
      }

      // Check if progress record exists
      const existingProgress = await prisma.lessonProgress.findUnique({
        where: {
          userId_lessonId: {
            userId: session.userId,
            lessonId,
          },
        },
      })

      if (existingProgress) {
        // Update existing progress
        await prisma.lessonProgress.update({
          where: {
            userId_lessonId: {
              userId: session.userId,
              lessonId,
            },
          },
          data: {
            isCompleted,
            completedAt: isCompleted ? new Date() : null,
          },
        })
      } else {
        // Create new progress record
        await prisma.lessonProgress.create({
          data: {
            userId: session.userId,
            lessonId,
            isCompleted,
            completedAt: isCompleted ? new Date() : null,
          },
        })
      }

      // Revalidate the course page and lesson page
      revalidatePath("/dashboard/course")
      revalidatePath(`/dashboard/course/lesson/${lessonId}`)

      return {
        success: true,
        message: isCompleted
          ? "Lesson marked as completed"
          : "Lesson marked as incomplete",
      }
    } catch (error) {
      console.error("Error updating lesson progress:", error)
      return { error: "Failed to update lesson progress" }
    }
  })
