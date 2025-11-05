"use client"

import { useState } from "react"
import { useAction } from "next-safe-action/hooks"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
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
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Mail, User } from "lucide-react"
import { updateProfileAction } from "./edit-profile-actions"

interface EditProfileFormProps {
  user: {
    name: string
    email: string
  }
}

export function EditProfileForm({ user }: EditProfileFormProps) {
  const router = useRouter()

  const { execute, status, result } = useAction(updateProfileAction, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        toast.success(data.message || "Profile updated successfully")
        // Refresh the page to update the UI with new data
        setTimeout(() => router.refresh(), 1500)
      } else if (data?.error) {
        toast.error(data.error)
      }
    },
    onError: ({ error }) => {
      toast.error(error.serverError || "An error occurred while updating your profile")
    },
  })

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const name = formData.get("name") as string
    const email = formData.get("email") as string

    execute({ name, email })
  }

  const isExecuting = status === "executing"

  return (
    <div className={cn("flex flex-col gap-6")}>
      <Card className="border-2 shadow-lg">
        <CardHeader className="space-y-1 pb-6">
          <CardTitle className="text-2xl">Personal Information</CardTitle>
          <CardDescription className="text-base">
            Update your profile details below
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="name" className="text-sm font-semibold">
                  Full Name
                </FieldLabel>
                <InputGroup className="mt-2">
                  <InputGroupAddon className="bg-primary/5 border-r">
                    <User className="size-4 text-primary" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="name"
                    name="name"
                    type="text"
                    placeholder="Enter your full name"
                    defaultValue={user.name}
                    required
                    disabled={isExecuting}
                    className="h-11 text-base"
                  />
                </InputGroup>
                {result.validationErrors?.fieldErrors?.name && (
                  <p className="text-sm text-destructive mt-2 flex items-center gap-1">
                    <span className="inline-block w-1 h-1 rounded-full bg-destructive"></span>
                    {result.validationErrors.fieldErrors.name[0]}
                  </p>
                )}
              </Field>

              <Field>
                <FieldLabel htmlFor="email" className="text-sm font-semibold">
                  Email Address
                </FieldLabel>
                <InputGroup className="mt-2">
                  <InputGroupAddon className="bg-primary/5 border-r">
                    <Mail className="size-4 text-primary" />
                  </InputGroupAddon>
                  <InputGroupInput
                    id="email"
                    name="email"
                    type="email"
                    placeholder="your.email@example.com"
                    defaultValue={user.email}
                    required
                    disabled={isExecuting}
                    className="h-11 text-base"
                  />
                </InputGroup>
                {result.validationErrors?.fieldErrors?.email && (
                  <p className="text-sm text-destructive mt-2 flex items-center gap-1">
                    <span className="inline-block w-1 h-1 rounded-full bg-destructive"></span>
                    {result.validationErrors.fieldErrors.email[0]}
                  </p>
                )}
              </Field>

              <Field className="pt-2">
                <div className="flex gap-3">
                  <Button
                    type="submit"
                    className="cursor-pointer flex-1 h-11 text-base font-semibold shadow-lg"
                    disabled={isExecuting}
                  >
                    {isExecuting ? (
                      <>
                        <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></span>
                        Updating...
                      </>
                    ) : (
                      "Save Changes"
                    )}
                  </Button>
                </div>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>

      {/* Additional Info Card */}
      <Card className="border-2 bg-gradient-to-br from-muted/30 to-muted/10">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <svg className="w-4 h-4 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1 space-y-1">
              <h3 className="font-semibold text-sm">Profile Update Guidelines</h3>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Your email will be used for account notifications and communications</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Make sure to use a valid email address that you have access to</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>Changes will be reflected across your entire account</span>
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
