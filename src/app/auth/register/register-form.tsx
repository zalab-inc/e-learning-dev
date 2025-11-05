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
import { Mail, Lock, Eye, EyeOff, X, AlertCircle, CheckCircle2, User } from "lucide-react"
import { registerAction } from "./register-actions"

export function RegisterForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null)
  const router = useRouter()

  const { execute, status, result } = useAction(registerAction, {
    onSuccess: ({ data }) => {
      console.log("CLIENT: onSuccess called with data:", data)
      if (data?.success) {
        setFeedback({ type: "success", message: data.message || "Registration successful" })
        setTimeout(() => router.push("/dashboard"), 1500)
      } else if (data?.error) {
        setFeedback({ type: "error", message: data.error })
      }
    },
    onError: ({ error }) => {
      console.log("CLIENT: onError called")
      console.log("CLIENT: Full error:", JSON.stringify(error, null, 2))

      // Handle validation errors
      if (error.validationErrors) {
        const fieldErrors = error.validationErrors.fieldErrors
        console.log("CLIENT: Field errors found:", JSON.stringify(fieldErrors, null, 2))

        // Show first validation error
        const firstError = Object.values(fieldErrors || {})[0]
        if (firstError && Array.isArray(firstError) && firstError.length > 0) {
          setFeedback({ type: "error", message: firstError[0] })
          return
        }
      }

      setFeedback({ type: "error", message: error.serverError || "An error occurred during registration" })
    },
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const name = formData.get("name") as string
    const email = formData.get("email") as string
    const password = formData.get("password") as string
    const confirmPassword = formData.get("confirmPassword") as string

    execute({ name, email, password, confirmPassword })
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
          <CardTitle>Create an account</CardTitle>
          <CardDescription>
            Enter your information below to create your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} onChange={handleFormChange}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name">Name</FieldLabel>
                <InputGroup>
                  <InputGroupAddon>
                    <User className="size-4" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="name"
                    name="name"
                    type="text"
                    placeholder="John Doe"
                    required
                    disabled={isExecuting}
                  />
                </InputGroup>
                {result.validationErrors?.fieldErrors?.name && (
                  <p className="text-sm text-destructive mt-1">
                    {result.validationErrors.fieldErrors.name[0]}
                  </p>
                )}
              </Field>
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
                <FieldLabel htmlFor="password">Password</FieldLabel>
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
                <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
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
                  className="cursor-pointer"
                  disabled={isExecuting}
                >
                  {isExecuting ? "Creating account..." : "Create account"}
                </Button>
                <FieldDescription className="text-center">
                  Already have an account? <a href="/auth/login">Login</a>
                </FieldDescription>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
