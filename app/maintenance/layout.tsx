import type React from "react"
import { MaintenanceNavBar } from "@/components/maintenance-nav-bar"

export default function MaintenanceLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 pb-16">{children}</div>
      <MaintenanceNavBar />
    </div>
  )
}

