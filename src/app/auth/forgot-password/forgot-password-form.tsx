"use client"

import { useState } from "react"
import { useAction } from "next-safe-action/hooks"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Mail, X, AlertCircle, CheckCircle2 } from "lucide-react"
import { forgotPasswordAction } from "./forgot-password-actions"

export function ForgotPasswordForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null)

  const { execute, status, result } = useAction(forgotPasswordAction, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        setFeedback({ type: "success", message: data.message || "Password reset email sent" })
      } else if (data?.error) {
        setFeedback({ type: "error", message: data.error })
      }
    },
    onError: ({ error }) => {
      setFeedback({ type: "error", message: error.serverError || "An error occurred" })
    },
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string

    execute({ email })
  }

  const handleFormChange = () => {
    if (feedback) {
      setFeedback(null)
    }
  }

  const isExecuting = status === "executing"

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle>Forgot your password?</CardTitle>
          <CardDescription>
            Enter your email address and we&apos;ll send you a link to reset your password
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} onChange={handleFormChange}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <Mail className="size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="email"
                    name="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                    disabled={isExecuting}
                  />
                </InputGroup>
                {result.validationErrors?.fieldErrors?.email && (
                  <p className="text-sm text-destructive mt-1">
                    {result.validationErrors.fieldErrors.email[0]}
                  </p>
                )}
              </Field>

              {feedback && (
                <Alert variant={feedback.type === "error" ? "destructive" : "default"}>
                  {feedback.type === "error" ? (
                    <AlertCircle className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                  <AlertDescription>
                    {feedback.message}
                  </AlertDescription>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-2 top-2 h-5 w-5 hover:bg-transparent cursor-pointer"
                    onClick={() => setFeedback(null)}
                    type="button"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </Alert>
              )}

              <Field>
                <Button
                  type="submit"
                  className="cursor-pointer w-full"
                  disabled={isExecuting}
                >
                  {isExecuting ? "Sending..." : "Send reset link"}
                </Button>
                <FieldDescription className="text-center">
                  Remember your password? <a href="/auth/login" className="underline-offset-4 hover:underline">Back to login</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
