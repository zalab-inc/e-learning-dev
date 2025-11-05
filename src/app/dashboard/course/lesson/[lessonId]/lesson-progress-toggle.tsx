"use client"

import { useState } from "react"
import { useAction } from "next-safe-action/hooks"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { CheckCircle2, Circle } from "lucide-react"
import { toggleLessonProgressAction } from "./lesson-actions"

interface LessonProgressToggleProps {
  lessonId: string
  initialCompleted: boolean
}

export function LessonProgressToggle({ lessonId, initialCompleted }: LessonProgressToggleProps) {
  const [isCompleted, setIsCompleted] = useState(initialCompleted)

  const { execute, status } = useAction(toggleLessonProgressAction, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        setIsCompleted(!isCompleted)
        toast.success(data.message)
      } else if (data?.error) {
        toast.error(data.error)
      }
    },
    onError: ({ error }) => {
      toast.error(error.serverError || "Failed to update lesson progress")
    },
  })

  const handleToggle = () => {
    execute({
      lessonId,
      isCompleted: !isCompleted,
    })
  }

  const isExecuting = status === "executing"

  return (
    <Button
      onClick={handleToggle}
      disabled={isExecuting}
      variant={isCompleted ? "outline" : "default"}
      className={
        isCompleted
          ? "cursor-pointer bg-emerald-700 dark:bg-emerald-800 text-white border-emerald-700 dark:border-emerald-800 hover:bg-emerald-800 dark:hover:bg-emerald-900 hover:text-white"
          : "cursor-pointer bg-emerald-600 dark:bg-emerald-700 text-white hover:bg-emerald-700 dark:hover:bg-emerald-800"
      }
    >
      {isCompleted ? (
        <>
          <CheckCircle2 className="size-4 mr-2" />
          Mark as Incomplete
        </>
      ) : (
        <>
          <Circle className="size-4 mr-2" />
          Mark as Complete
        </>
      )}
    </Button>
  )
}
