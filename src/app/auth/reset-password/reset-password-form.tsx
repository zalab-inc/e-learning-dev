"use client"

import { useState } from "react"
import { useAction } from "next-safe-action/hooks"
import { useRouter } from "next/navigation"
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
import { InputGroup, InputGroupAddon, InputGroupInput, InputGroupButton } from "@/components/ui/input-group"
import { Lock, Eye, EyeOff, X, AlertCircle, CheckCircle2 } from "lucide-react"
import { resetPasswordAction } from "./reset-password-actions"

interface ResetPasswordFormProps extends React.ComponentProps<"div"> {
  token: string
}

export function ResetPasswordForm({
  token,
  className,
  ...props
}: ResetPasswordFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const router = useRouter()

  const { execute, status, result } = useAction(resetPasswordAction, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        setFeedback({ type: "success", message: data.message || "Password reset successful" })
        setTimeout(() => router.push("/dashboard"), 1500)
      } else if (data?.error) {
        setFeedback({ type: "error", message: data.error })
      }
    },
    onError: ({ error }) => {
      // Handle validation errors
      if (error.validationErrors) {
        const fieldErrors = error.validationErrors.fieldErrors
        const firstError = Object.values(fieldErrors || {})[0]
        if (firstError && Array.isArray(firstError) && firstError.length > 0) {
          setFeedback({ type: "error", message: firstError[0] })
          return
        }
      }

      setFeedback({ type: "error", message: error.serverError || "An error occurred" })
    },
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string

    execute({ token, password, confirmPassword })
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
          <CardTitle>Reset your password</CardTitle>
          <CardDescription>
            Enter your new password below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} onChange={handleFormChange}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="password">New Password</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <Lock className="size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    disabled={isExecuting}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="cursor-pointer"
                      type="button"
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {result.validationErrors?.fieldErrors?.password && (
                  <p className="text-sm text-destructive mt-1">
                    {result.validationErrors.fieldErrors.password[0]}
                  </p>
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="confirmPassword">Confirm New Password</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <Lock className="size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    disabled={isExecuting}
                  />
                  <InputGroupAddon align="inline-end">
                    <InputGroupButton
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                      className="cursor-pointer"
                      type="button"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
                {result.validationErrors?.fieldErrors?.confirmPassword && (
                  <p className="text-sm text-destructive mt-1">
                    {result.validationErrors.fieldErrors.confirmPassword[0]}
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
                  {isExecuting ? "Resetting password..." : "Reset password"}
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
