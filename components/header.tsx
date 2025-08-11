"use client"
import { Phone } from "lucide-react"
import { Button } from "@/components/ui/button"

interface HeaderProps {
  title: string
  showBackButton?: boolean
  showPhoneButton?: boolean
  onBack?: () => void
}

export function Header({ title, showBackButton = false, showPhoneButton = false, onBack }: HeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-blue-600 text-white p-4 flex items-center justify-between">
      <div className="flex items-center">
        {showBackButton && (
          <button onClick={onBack} className="mr-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
        )}
        <h1 className="text-lg font-semibold">{title}</h1>
      </div>
      {showPhoneButton && (
        <Button variant="ghost" size="icon" className="text-white">
          <Phone size={20} />
        </Button>
      )}
    </header>
  )
}

