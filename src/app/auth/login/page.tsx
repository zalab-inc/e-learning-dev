import { LoginForm } from "./login-form"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Login - E-Learning App",
  description: "Login to your e-learning account to access courses, track progress, and continue your learning journey.",
  robots: {
    index: false,
    follow: true,
  },
}

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <LoginForm />
      </div>
    </div>
  )
}
