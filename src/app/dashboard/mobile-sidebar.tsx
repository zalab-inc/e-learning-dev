"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Home,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  UserCircle,
  KeyRound,
  Award,
  LogOut,
} from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { logoutAction } from "@/app/auth/login/login-actions"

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
    title: "Edit Profile",
    href: "/dashboard/edit-profile",
    icon: UserCircle,
  },
  {
    title: "Change Password",
    href: "/dashboard/change-password",
    icon: KeyRound,
  },
]

interface MobileSidebarProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function MobileSidebar({ open, onOpenChange }: MobileSidebarProps) {
  const pathname = usePathname()

  const handleLogout = async () => {
    await logoutAction()
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[280px] p-0 md:hidden">
        <div className="flex flex-col h-full">
          {/* Header */}
          <SheetHeader className="border-b px-6 py-4">
            <Link
              href="/dashboard"
              className="flex items-center gap-3"
              onClick={() => onOpenChange(false)}
            >
              <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
                <Home className="w-6 h-6 text-primary-foreground" />
              </div>
              <SheetTitle className="text-xl font-semibold">
                E-Learning
              </SheetTitle>
            </Link>
          </SheetHeader>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto py-4 px-4">
            <div className="space-y-1">
              {navigationItems.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => onOpenChange(false)}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer",
                      isActive
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-5 w-5 flex-shrink-0",
                        isActive
                          ? "text-primary"
                          : "text-muted-foreground"
                      )}
                    />
                    <span>{item.title}</span>
                  </Link>
                )
              })}
            </div>
          </nav>

          {/* Logout Button */}
          <div className="border-t px-4 py-4">
            <Button
              variant="ghost"
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer text-destructive hover:bg-destructive/10"
            >
              <LogOut className="h-5 w-5 flex-shrink-0" />
              <span>Logout</span>
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
