"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { TaskCard } from "@/components/task-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, SlidersHorizontal } from "lucide-react"

// Mock data
const tasks = [
  {
    id: "1",
    title: "Broken Water Fountain",
    location: "Miller Hall",
    sublocation: "Gym",
    date: new Date("2023-03-21"),
    reporter: "John Smith",
    description: "Greyhound divisively hello coldly wonderfully marginally far...",
    imageUrl: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-kUikWwMD4nR4tHKJRgbNFkcBq60ynH.png",
    status: "open",
    priority: "medium",
    comments: 3,
    likes: 7,
  },
  {
    id: "2",
    title: "Leaking Pipe",
    location: "Miller Hall",
    sublocation: "#401",
    date: new Date("2023-03-31"),
    reporter: "Daniel Griffiths",
    description: "Greyhound divisively hello coldly wonderfully marginally far...",
    imageUrl: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-kUikWwMD4nR4tHKJRgbNFkcBq60ynH.png",
    status: "open",
    priority: "high",
    comments: 1,
    likes: 5,
  },
  {
    id: "3",
    title: "Broken TV",
    location: "Miller Hall",
    sublocation: "Lounge",
    date: new Date("2023-01-14"),
    reporter: "Sarah Johnson",
    description: "Greyhound divisively hello coldly wonderfully marginally far...",
    imageUrl: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-kUikWwMD4nR4tHKJRgbNFkcBq60ynH.png",
    status: "open",
    priority: "low",
    comments: 10,
    likes: 3,
  },
  {
    id: "4",
    title: "Overflowing Trash Can",
    location: "Miller Hall",
    sublocation: "Lobby",
    date: new Date("2023-03-31"),
    reporter: "Lucy Hwang",
    description: "Sed ut perspiciatis unde omnis iste natus error sit voluptatem...",
    imageUrl: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-kUikWwMD4nR4tHKJRgbNFkcBq60ynH.png",
    status: "open",
    priority: "medium",
    comments: 0,
    likes: 10,
  },
  {
    id: "5",
    title: "Washer Not Working",
    location: "Miller Hall",
    sublocation: "Floor 3",
    date: new Date("2023-03-28"),
    reporter: "Michael Chen",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit...",
    imageUrl: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-kUikWwMD4nR4tHKJRgbNFkcBq60ynH.png",
    status: "open",
    priority: "high",
    comments: 20,
    likes: 8,
  },
] as const

export default function MaintenanceTasksPage() {
  const [activeTab, setActiveTab] = useState("plumbing")
  const [sortBy, setSortBy] = useState("priority")

  return (
    <>
      <Header title="Available Tasks" showPhoneButton />

      <div className="p-4">
        <Tabs defaultValue="plumbing" onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="plumbing">Plumbing</TabsTrigger>
            <TabsTrigger value="electrical">Electrical</TabsTrigger>
            <TabsTrigger value="general">General</TabsTrigger>
          </TabsList>

          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm">SORT BY:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[120px] h-8">
                  <SelectValue placeholder="Sort by" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="priority">Priority</SelectItem>
                  <SelectItem value="location">Location</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center space-x-2">
              <Search size={20} />
              <SlidersHorizontal size={20} />
            </div>
          </div>

          <TabsContent value="plumbing" className="mt-0">
            <div className="space-y-4">
              {tasks.slice(0, 3).map((task) => (
                <TaskCard key={task.id} {...task} userType="maintenance" />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="electrical" className="mt-0">
            <div className="space-y-4">
              {tasks.slice(2, 4).map((task) => (
                <TaskCard key={task.id} {...task} userType="maintenance" />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="general" className="mt-0">
            <div className="space-y-4">
              {tasks.slice(3, 5).map((task) => (
                <TaskCard key={task.id} {...task} userType="maintenance" />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

