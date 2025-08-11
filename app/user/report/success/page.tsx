"use client"

import { useRouter } from "next/navigation"
import { CheckCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ReportSuccessPage() {
  const router = useRouter()

  const handleBackToHome = () => {
    router.push("/user/tasks")
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-blue-600 text-white">
      <div className="text-center space-y-6">
        <CheckCircle size={80} className="mx-auto" />
        <h1 className="text-3xl font-bold">Your report has been submitted!</h1>
        <p className="text-xl">Help is on the way!</p>
        <Button
          onClick={handleBackToHome}
          variant="outline"
          className="mt-8 bg-transparent text-white border-white hover:bg-white hover:text-blue-600"
        >
          Back to Home
        </Button>
      </div>
    </div>
  )
}

