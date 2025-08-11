"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { TaskCard } from "@/components/task-card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, SlidersHorizontal, CheckCircle } from "lucide-react"

// Mock data
const tasks = [
  {
    id: "2",
    title: "Leaking Pipe",
    location: "Miller Hall",
    sublocation: "#401",
    date: new Date("2023-03-31"),
    reporter: "Daniel Griffiths",
    description: "Greyhound divisively hello coldly wonderfully marginally far...",
    imageUrl: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/image-kUikWwMD4nR4tHKJRgbNFkcBq60ynH.png",
    status: "in-progress",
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
    status: "assigned",
    priority: "low",
    comments: 10,
    likes: 3,
  },
] as const

export default function MaintenanceMyTasksPage() {
  const [activeTab, setActiveTab] = useState("active")
  const [sortBy, setSortBy] = useState("priority")

  return (
    <>
      <Header title="My Tasks" showPhoneButton />

      <div className="p-4">
        <Tabs defaultValue="active" onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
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

          <TabsContent value="active" className="mt-0">
            <div className="space-y-4">
              {tasks.map((task) => (
                <TaskCard key={task.id} {...task} userType="maintenance" />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="completed" className="mt-0">
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle size={32} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-medium mb-2">No completed tasks</h3>
              <p className="text-muted-foreground">You haven't completed any tasks yet</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  )
}

