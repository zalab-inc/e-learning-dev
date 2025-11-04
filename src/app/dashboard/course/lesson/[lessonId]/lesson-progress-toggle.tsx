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
      className="cursor-pointer"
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
