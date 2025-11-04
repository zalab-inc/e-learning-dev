import { getSession } from "@/lib/session"
import { DashboardContent } from "../content"
import { EditProfileForm } from "./edit-profile-form"

export default async function EditProfilePage() {
  const session = await getSession()

  const user = {
    name: session.name || "",
    email: session.email || "",
  }

  return (
    <DashboardContent>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit Profile</h1>
          <p className="text-muted-foreground mt-1">
            Manage your account settings and preferences
          </p>
        </div>

        <EditProfileForm user={user} />
      </div>
    </DashboardContent>
  )
}
