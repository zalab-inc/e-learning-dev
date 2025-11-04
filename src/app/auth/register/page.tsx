import { RegisterForm } from "./register-form"
import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Register - E-Learning App",
  description: "Create your e-learning account to access courses, track your progress, and start your learning journey.",
  robots: {
    index: false,
    follow: true,
  },
}

export default function Page() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-md">
        <RegisterForm />
      </div>
    </div>
  )
}
