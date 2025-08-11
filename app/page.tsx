import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-gradient-to-b from-blue-50 to-blue-100">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="flex flex-col items-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                <polyline points="9 22 9 12 15 12 15 22"></polyline>
              </svg>
            </div>
            <h1 className="text-2xl font-bold text-center">Welcome to MaisonMate</h1>
            <p className="text-center text-muted-foreground">Your campus maintenance management solution</p>
            <div className="w-full space-y-3 pt-4">
              <Button asChild className="w-full" size="lg">
                <Link href="/login">Login</Link>
              </Button>
              <Button asChild variant="outline" className="w-full" size="lg">
                <Link href="/signup">Create Account</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}

