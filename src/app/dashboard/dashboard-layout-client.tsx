"use client"

import { useState } from "react"
import { CollapsibleSidebar } from "./collapsible-sidebar"
import { MobileSidebar } from "./mobile-sidebar"
import { DashboardHeader } from "./header"

interface DashboardLayoutClientProps {
  user: {
    name: string
    email: string
    role: string
  }
  children: React.ReactNode
}

export function DashboardLayoutClient({ user, children }: DashboardLayoutClientProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <CollapsibleSidebar />

      {/* Mobile Sidebar */}
      <MobileSidebar
        open={mobileMenuOpen}
        onOpenChange={setMobileMenuOpen}
      />

      <div className="flex flex-col flex-1 md:pl-[60px]">
        <DashboardHeader
          user={user}
          onMenuClick={() => setMobileMenuOpen(true)}
        />
        {children}
      </div>
    </div>
  )
}
