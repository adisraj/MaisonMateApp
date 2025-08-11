"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { formatDistanceToNow } from "date-fns"
import { ThumbsUp, Phone } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Header } from "@/components/header"

// Mock data for a single task
const task = {
  id: "2",
  title: "Leaking Pipe",
  location: "Miller Hall",
  sublocation: "#401",
  date: new Date("2023-03-31"),
  reporter: "Daniel Griffiths",
  description:
    "From flush valves to toilets to urinals to commercial pressure seal. Aenean malesuada lorem ipsum, et interdum turpis dictum blandit. Integer et diam at purus consequat tempus convallis. Aenean sed tellus molestie, aliquet est. In tellus neque. In nec massa at purus lacinia tempor.",
  imageUrl: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-kUikWwMD4nR4tHKJRgbNFkcBq60ynH.png",
  status: "in-progress",
  priority: "high",
  comments: 1,
  likes: 5,
  updates: [
    { date: new Date("2023-03-31T10:00:00"), text: "Issue reported" },
    { date: new Date("2023-03-31T14:30:00"), text: "Issue assigned to Maintenance team" },
    { date: new Date("2023-04-01T09:15:00"), text: "Repair started" },
  ],
}

export default function TaskDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [comment, setComment] = useState("")

  const statusColors = {
    open: "bg-blue-100 text-blue-800",
    assigned: "bg-yellow-100 text-yellow-800",
    "in-progress": "bg-orange-100 text-orange-800",
    completed: "bg-green-100 text-green-800",
  }

  const priorityColors = {
    low: "bg-gray-100 text-gray-800",
    medium: "bg-blue-100 text-blue-800",
    high: "bg-orange-100 text-orange-800",
    urgent: "bg-red-100 text-red-800",
  }

  const handleBack = () => {
    router.back()
  }

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault()
    // In a real app, you would submit the comment to a backend
    setComment("")
  }

  return (
    <div className="pb-16">
      <Header title={task.title} showBackButton showPhoneButton onBack={handleBack} />

      <div className="relative h-64 w-full">
        <Image
          src={task.imageUrl || "/placeholder.svg?height=300&width=600"}
          alt={task.title}
          fill
          className="object-cover"
        />
      </div>

      <div className="p-4">
        <h1 className="text-xl font-bold mb-2">{task.title}</h1>
        <div className="text-sm text-muted-foreground mb-2">
          {task.location} • {task.sublocation}
        </div>
        <div className="text-sm text-muted-foreground mb-3">
          {formatDistanceToNow(task.date, { addSuffix: true })} • By {task.reporter}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="secondary" className={statusColors[task.status as keyof typeof statusColors]}>
            {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
          </Badge>
          <Badge variant="secondary" className={priorityColors[task.priority as keyof typeof priorityColors]}>
            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
          </Badge>
        </div>

        <p className="mb-6">{task.description}</p>

        <div className="border rounded-lg p-4 mb-6">
          <h2 className="font-semibold mb-3">Updates</h2>
          <div className="space-y-3">
            {task.updates.map((update, index) => (
              <div key={index} className="flex items-start">
                <div className="w-2 h-2 rounded-full bg-blue-600 mt-2 mr-2"></div>
                <div className="flex-1">
                  <div className="text-xs text-muted-foreground">
                    {formatDistanceToNow(update.date, { addSuffix: true })}
                  </div>
                  <div className="text-sm">{update.text}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-between mb-4">
          <Button variant="outline" size="sm" className="flex items-center">
            <ThumbsUp size={16} className="mr-1" />
            <span>{task.likes}</span>
          </Button>
          <Button variant="outline" size="sm" className="flex items-center">
            <Phone size={16} className="mr-1" />
            <span>Contact</span>
          </Button>
        </div>

        <form onSubmit={handleSubmitComment}>
          <div className="space-y-2">
            <Textarea
              placeholder="Add a comment..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="min-h-[80px]"
            />
            <Button type="submit" className="w-full">
              Submit Comment
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

