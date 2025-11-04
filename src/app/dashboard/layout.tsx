import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { DashboardSidebar } from "./sidebar"
import { DashboardHeader } from "./header"

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  // Redirect to login if not authenticated
  if (!session.isLoggedIn) {
    redirect("/auth/login")
  }

  const user = {
    name: session.name || "User",
    email: session.email || "",
    role: session.role || "STUDENT",
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <DashboardSidebar />
      <div className="flex flex-col flex-1 md:pl-64">
        <DashboardHeader user={user} />
        {children}
      </div>
    </div>
  )
}
