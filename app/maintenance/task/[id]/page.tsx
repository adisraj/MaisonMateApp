"use client"

import type React from "react"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { formatDistanceToNow } from "date-fns"
import { Phone, Camera, Upload } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
  status: "open",
  priority: "high",
  comments: 1,
  likes: 5,
  updates: [],
}

export default function MaintenanceTaskDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const [status, setStatus] = useState(task.status)
  const [comment, setComment] = useState("")
  const [images, setImages] = useState<string[]>([])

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

  const handleSubmitUpdate = (e: React.FormEvent) => {
    e.preventDefault()
    // In a real app, you would submit the update to a backend
    setComment("")
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    // In a real app, you would upload the image to a backend
    // For now, we'll just simulate adding an image URL
    if (e.target.files && e.target.files[0]) {
      const newImages = [...images]
      newImages.push(URL.createObjectURL(e.target.files[0]))
      setImages(newImages)
    }
  }

  const handleAcceptTask = () => {
    setStatus("assigned")
    // In a real app, you would update the task status in a backend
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
          <Badge variant="secondary" className={statusColors[status as keyof typeof statusColors]}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
          <Badge variant="secondary" className={priorityColors[task.priority as keyof typeof priorityColors]}>
            {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
          </Badge>
        </div>

        <p className="mb-6">{task.description}</p>

        {status === "open" ? (
          <Button onClick={handleAcceptTask} className="w-full mb-6">
            Accept Task
          </Button>
        ) : (
          <div className="mb-6">
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Update Status</label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="assigned">Assigned</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <form onSubmit={handleSubmitUpdate} className="space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium">Add Update</label>
                <Textarea
                  placeholder="Add a status update..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="min-h-[80px]"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">Add Photos</label>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => document.getElementById("image-upload")?.click()}
                  >
                    <Camera size={16} className="mr-2" />
                    Take Photo
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => document.getElementById("image-upload")?.click()}
                  >
                    <Upload size={16} className="mr-2" />
                    Upload
                  </Button>
                  <input
                    id="image-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </div>

                {images.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {images.map((image, index) => (
                      <div key={index} className="relative h-24 rounded-md overflow-hidden">
                        <img src={image || "/placeholder.svg"} alt="Uploaded" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full">
                Submit Update
              </Button>
            </form>
          </div>
        )}

        <div className="flex justify-between mb-4">
          <Button variant="outline" size="sm" className="flex items-center">
            <Phone size={16} className="mr-1" />
            <span>Contact User</span>
          </Button>
          <Button variant="outline" size="sm" className="flex items-center">
            <Phone size={16} className="mr-1" />
            <span>Contact Admin</span>
          </Button>
        </div>
      </div>
    </div>
  )
}

