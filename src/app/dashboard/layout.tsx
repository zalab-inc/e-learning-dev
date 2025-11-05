import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { getSession } from "@/lib/session"
import { DashboardSidebar } from "./sidebar"
import { CollapsibleSidebar } from "./collapsible-sidebar"
import { DashboardHeader } from "./header"
import { cn } from "@/lib/utils"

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

  // Get current pathname to detect lesson routes
  const headersList = await headers()
  const pathname = headersList.get("x-pathname") || ""
  const isLessonRoute = pathname.includes("/dashboard/course/lesson/")

  const user = {
    name: session.name || "User",
    email: session.email || "",
    role: session.role || "STUDENT",
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Show collapsible sidebar on lesson pages, full sidebar elsewhere */}
      {isLessonRoute ? <CollapsibleSidebar /> : <DashboardSidebar />}
      <div className={cn(
        "flex flex-col flex-1",
        isLessonRoute ? "md:pl-[60px]" : "md:pl-64"
      )}>
        <DashboardHeader user={user} />
        {children}
      </div>
    </div>
  )
}
