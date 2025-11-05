import { ForgotPasswordForm } from "./forgot-password-form"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Forgot Password - E-Learning App",
  description: "Reset your password to regain access to your e-learning account.",
  robots: {
    index: false,
    follow: true,
  },
}

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <ForgotPasswordForm />
      </div>
    </div>
  )
}
