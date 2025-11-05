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
    <div className={cn("flex flex-col gap-6 max-w-2xl")}>
      <Card>
        <CardHeader>
          <CardTitle>Edit Profile</CardTitle>
          <CardDescription>
            Update your account information
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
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
                    defaultValue={user.name}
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
                    defaultValue={user.email}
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
                <Button
                  type="submit"
                  className="cursor-pointer"
                  disabled={isExecuting}
                >
                  {isExecuting ? "Updating..." : "Update Profile"}
                </Button>
              </Field>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
