"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ClipboardList, CheckSquare, UserCircle } from "lucide-react"

export function MaintenanceNavBar() {
  const pathname = usePathname()

  return (
    <div className="fixed bottom-0 left-0 right-0 border-t bg-background">
      <div className="flex justify-around items-center h-16">
        <Link
          href="/maintenance/tasks"
          className={`flex flex-col items-center justify-center w-full h-full ${
            pathname === "/maintenance/tasks" ? "text-blue-600" : "text-muted-foreground"
          }`}
        >
          <ClipboardList size={24} />
          <span className="text-xs mt-1">Available</span>
        </Link>
        <Link
          href="/maintenance/my-tasks"
          className={`flex flex-col items-center justify-center w-full h-full ${
            pathname === "/maintenance/my-tasks" ? "text-blue-600" : "text-muted-foreground"
          }`}
        >
          <CheckSquare size={24} />
          <span className="text-xs mt-1">My Tasks</span>
        </Link>
        <Link
          href="/maintenance/profile"
          className={`flex flex-col items-center justify-center w-full h-full ${
            pathname === "/maintenance/profile" ? "text-blue-600" : "text-muted-foreground"
          }`}
        >
          <UserCircle size={24} />
          <span className="text-xs mt-1">Profile</span>
        </Link>
      </div>
    </div>
  )
}

