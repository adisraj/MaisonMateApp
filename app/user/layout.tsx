import type React from "react"
import { UserNavBar } from "@/components/user-nav-bar"

export default function UserLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1 pb-16">{children}</div>
      <UserNavBar />
    </div>
  )
}

