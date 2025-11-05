import { DashboardContent } from "../content"
import { ChangePasswordForm } from "./change-password-form"

export default function ChangePasswordPage() {
  return (
    <DashboardContent>
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight">Change Password</h1>
          <p className="text-muted-foreground mt-1">
            Keep your account secure by updating your password regularly
          </p>
        </div>

        <ChangePasswordForm />
      </div>
    </DashboardContent>
  )
}
