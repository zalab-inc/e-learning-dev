"use client"

import { useState, useEffect } from "react"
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
  ChevronRight,
  ChevronLeft,
  Award,
  LogOut,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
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
  {
    title: "Logout",
    href: "#",
    icon: LogOut,
    isLogout: true,
  },
]

export function CollapsibleSidebar() {
  const pathname = usePathname()

  // Initialize with true, will be updated from localStorage after mount
  const [isCollapsed, setIsCollapsed] = useState(true)
  const [isHydrated, setIsHydrated] = useState(false)

  // Load saved state from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed')
    if (saved !== null) {
      setIsCollapsed(JSON.parse(saved))
    }
    setIsHydrated(true)
  }, [])

  // Save state to localStorage whenever it changes
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem('sidebar-collapsed', JSON.stringify(isCollapsed))
    }
  }, [isCollapsed, isHydrated])

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed)
  }

  const handleLogout = async () => {
    await logoutAction()
  }

  return (
    <aside
      className={cn(
        "hidden md:flex md:flex-col md:fixed md:inset-y-0 z-50 bg-card border-r transition-all duration-300 relative",
        isCollapsed ? "md:w-[60px]" : "md:w-64"
      )}
    >
      {/* Floating Toggle Button on Edge - Always Visible */}
      <Button
        variant="outline"
        size="icon"
        onClick={toggleSidebar}
        className={cn(
          "absolute top-1/2 -translate-y-1/2 -right-3 z-50 h-8 w-8 rounded-full border-2 shadow-lg bg-background hover:bg-primary hover:text-primary-foreground transition-all duration-300",
          "flex items-center justify-center opacity-100 visible",
          "hover:scale-110 hover:shadow-xl"
        )}
      >
        {isCollapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronLeft className="h-4 w-4" />
        )}
      </Button>

      <div className="flex flex-col flex-grow pt-5 pb-4 overflow-y-auto">
        {/* Logo/Brand */}
        <div className={cn(
          "flex items-center flex-shrink-0 mb-6 transition-all duration-300",
          isCollapsed ? "px-2 justify-center" : "px-4"
        )}>
          <Link href="/dashboard" className={cn(
            "flex items-center gap-2",
            isCollapsed && "flex-col gap-0"
          )}>
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
              <Home className="w-5 h-5 text-primary-foreground" />
            </div>
            {!isCollapsed && (
              <span className="text-xl font-semibold whitespace-nowrap">E-Learning</span>
            )}
          </Link>
        </div>

        {/* Navigation */}
        <nav className={cn(
          "flex-1 space-y-1 transition-all duration-300",
          isCollapsed ? "px-2" : "px-3"
        )}>
          <TooltipProvider delayDuration={0}>
            {navigationItems.map((item) => {
              const isActive = pathname === item.href && !item.isLogout

              // Logout button
              if (item.isLogout) {
                const LogoutButton = (
                  <Button
                    key="logout"
                    variant="ghost"
                    onClick={handleLogout}
                    className={cn(
                      "w-full flex items-center text-sm font-medium rounded-md cursor-pointer transition-colors text-destructive hover:bg-destructive/10",
                      isCollapsed ? "px-2 py-2 justify-center" : "px-3 py-2"
                    )}
                  >
                    <item.icon
                      className={cn(
                        "h-5 w-5 flex-shrink-0",
                        !isCollapsed && "mr-3"
                      )}
                    />
                    {!isCollapsed && <span>{item.title}</span>}
                  </Button>
                )

                if (isCollapsed) {
                  return (
                    <Tooltip key="logout">
                      <TooltipTrigger asChild>
                        {LogoutButton}
                      </TooltipTrigger>
                      <TooltipContent side="right" className="font-normal">
                        {item.title}
                      </TooltipContent>
                    </Tooltip>
                  )
                }

                return LogoutButton
              }

              // Regular navigation link
              const NavLink = (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "group flex items-center text-sm font-medium rounded-md cursor-pointer transition-colors",
                    isCollapsed ? "px-2 py-2 justify-center" : "px-3 py-2",
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <item.icon
                    className={cn(
                      "h-5 w-5 flex-shrink-0",
                      !isCollapsed && "mr-3",
                      isActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground"
                    )}
                  />
                  {!isCollapsed && <span>{item.title}</span>}
                </Link>
              )

              if (isCollapsed) {
                return (
                  <Tooltip key={item.href}>
                    <TooltipTrigger asChild>
                      {NavLink}
                    </TooltipTrigger>
                    <TooltipContent side="right" className="font-normal">
                      {item.title}
                    </TooltipContent>
                  </Tooltip>
                )
              }

              return NavLink
            })}
          </TooltipProvider>
        </nav>
      </div>
    </aside>
  )
}
