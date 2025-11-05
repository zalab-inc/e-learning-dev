import { redirect } from "next/navigation"
import { getSession } from "@/lib/session"
import { CollapsibleSidebar } from "./collapsible-sidebar"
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
      {/* Use collapsible sidebar everywhere for consistent behavior */}
      <CollapsibleSidebar />
      <div className="flex flex-col flex-1 md:pl-[60px]">
        <DashboardHeader user={user} />
        {children}
      </div>
    </div>
  )
}
