"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Home,
  BookOpen,
  GraduationCap,
  Settings,
  LayoutDashboard,
  Users,
  FileText,
  UserCircle,
  KeyRound,
  Award
} from "lucide-react"

const navigationItems = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    title: "Course Content",
    href: "/dashboard/course",
    icon: BookOpen,
  },
  {
    title: "My Progress",
    href: "/dashboard/progress",
    icon: GraduationCap,
  },
  {
    title: "Certificate",
    href: "/dashboard/certificate",
    icon: Award,
  },
  {
    title: "Assignments",
    href: "/dashboard/assignments",
    icon: FileText,
  },
  {
    title: "Community",
    href: "/dashboard/community",
    icon: Users,
  },
  {
    title: "Edit Profile",
    href: "/dashboard/edit-profile",
    icon: UserCircle,
  },
  {
    title: "Change Password",
    href: "/dashboard/change-password",
    icon: KeyRound,
  },
  {
    title: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
  },
]

export function DashboardSidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 z-50 bg-card border-r">
      <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
        <div className="flex items-center flex-shrink-0 px-4 mb-6">
          <Link href="/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Home className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-semibold">E-Learning</span>
          </Link>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group flex items-center px-3 py-2 text-sm font-medium rounded-md cursor-pointer transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                  )}
                />
                {item.title}
              </Link>
            )
          })}
        </nav>
      </div>
    </aside>
  )
}
