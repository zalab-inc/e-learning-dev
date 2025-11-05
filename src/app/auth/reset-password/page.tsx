import { ResetPasswordForm } from "./reset-password-form"
import type { Metadata } from "next"
import { redirect } from "next/navigation"

export const metadata: Metadata = {
  title: "Reset Password - E-Learning App",
  description: "Create a new password for your e-learning account.",
  robots: {
    index: false,
    follow: true,
  },
}

interface PageProps {
  searchParams: Promise<{ token?: string }>
}

export default async function Page({ searchParams }: PageProps) {
  const params = await searchParams
  const token = params.token

  // Redirect to forgot password if no token provided
  if (!token) {
    redirect("/auth/forgot-password")
  }

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <ResetPasswordForm token={token} />
      </div>
    </div>
  )
}
