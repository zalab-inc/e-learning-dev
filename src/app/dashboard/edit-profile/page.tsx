import { getSession } from "@/lib/session"
import { DashboardContent } from "../content"
import { EditProfileForm } from "./edit-profile-form"
import { User2, Mail, Shield } from "lucide-react"

export default async function EditProfilePage() {
  const session = await getSession()

  const user = {
    name: session.name || "",
    email: session.email || "",
  }

  return (
    <DashboardContent>
      <div className="space-y-8 max-w-3xl mx-auto">
        {/* Header Section */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-background border-2 border-primary/20 p-8">
          <div className="absolute inset-0 bg-grid-white/10 [mask-image:radial-gradient(white,transparent_85%)]"></div>
          <div className="relative flex items-center gap-6">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
              <User2 className="h-10 w-10 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
                Edit Profile
              </h1>
              <p className="text-muted-foreground text-base">
                Manage your personal information and account settings
              </p>
            </div>
          </div>
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/30 dark:to-blue-900/20 rounded-xl p-4 border border-blue-200/50 dark:border-blue-800/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                <Mail className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground font-medium">Current Email</div>
                <div className="text-sm font-semibold truncate">{user.email}</div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/30 dark:to-purple-900/20 rounded-xl p-4 border border-purple-200/50 dark:border-purple-800/30">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center">
                <Shield className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <div className="text-xs text-muted-foreground font-medium">Account Security</div>
                <div className="text-sm font-semibold">Protected</div>
              </div>
            </div>
          </div>
        </div>

        {/* Form */}
        <EditProfileForm user={user} />
      </div>
    </DashboardContent>
  )
}
