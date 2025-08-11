"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ClipboardList, UserCircle, Plus } from "lucide-react"

export function UserNavBar() {
  const pathname = usePathname()

  return (
    <div className="fixed bottom-0 left-0 right-0 border-t bg-background">
      <div className="flex justify-around items-center h-16">
        <Link
          href="/user/tasks"
          className={`flex flex-col items-center justify-center w-full h-full ${
            pathname === "/user/tasks" ? "text-blue-600" : "text-muted-foreground"
          }`}
        >
          <ClipboardList size={24} />
          <span className="text-xs mt-1">Tasks</span>
        </Link>
        <Link
          href="/user/report"
          className={`flex flex-col items-center justify-center w-full h-full ${
            pathname === "/user/report" ? "text-blue-600" : "text-muted-foreground"
          }`}
        >
          <Plus size={24} />
          <span className="text-xs mt-1">Report</span>
        </Link>
        <Link
          href="/user/profile"
          className={`flex flex-col items-center justify-center w-full h-full ${
            pathname === "/user/profile" ? "text-blue-600" : "text-muted-foreground"
          }`}
        >
          <UserCircle size={24} />
          <span className="text-xs mt-1">Profile</span>
        </Link>
      </div>
    </div>
  )
}

