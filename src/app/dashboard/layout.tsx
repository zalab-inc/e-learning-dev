import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { DashboardLayoutClient } from "./dashboard-layout-client"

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

  return <DashboardLayoutClient user={user}>{children}</DashboardLayoutClient>
}
