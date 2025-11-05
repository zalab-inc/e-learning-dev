"use client"

import { useState, useEffect } from "react"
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
import { Mail, Lock, Eye, EyeOff, X, AlertCircle, CheckCircle2 } from "lucide-react"
import { loginAction } from "./login-actions"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [showPassword, setShowPassword] = useState(false)
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const router = useRouter()

  const { execute, status, result } = useAction(loginAction, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        setFeedback({ type: "success", message: data.message || "Login successful" })
        setTimeout(() => router.push("/dashboard"), 1500)
      } else if (data?.error) {
        setFeedback({ type: "error", message: data.error })
      }
    },
    onError: ({ error }) => {
      setFeedback({ type: "error", message: error.serverError || "An error occurred during login" })
    },
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const email = formData.get("email") as string
    const password = formData.get("password") as string

    execute({ email, password })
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
          <CardTitle>Login to your account</CardTitle>
          <CardDescription>
            Enter your email below to login to your account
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
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <a
                    href="/auth/forgot-password"
                    className="ml-auto inline-block text-sm underline-offset-4 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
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
                  className="cursor-pointer"
                  disabled={isExecuting}
                >
                  {isExecuting ? "Logging in..." : "Login"}
                </Button>
                <FieldDescription className="text-center">
                  Don&apos;t have an account? <a href="/auth/register">Sign up</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
