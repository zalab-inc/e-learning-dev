import { cn } from "@/lib/utils"

interface DashboardContentProps {
  children: React.ReactNode
  className?: string
}

export function DashboardContent({ children, className }: DashboardContentProps) {
  return (
    <main className={cn("flex-1 overflow-y-auto", className)}>
      <div className="container mx-auto px-6 py-8">
        {children}
      </div>
    </main>
  )
}
