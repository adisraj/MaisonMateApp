"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Camera, Upload } from "lucide-react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function ReportPage() {
  const router = useRouter()
  const [issueType, setIssueType] = useState("public")
  const [category, setCategory] = useState("")
  const [priority, setPriority] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")
  const [images, setImages] = useState<string[]>([])
  const [step, setStep] = useState(1)

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    } else {
      router.back()
    }
  }

  const handleNext = () => {
    setStep(step + 1)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // In a real app, you would submit the report to a backend
    router.push("/user/report/success")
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

  return (
    <div className="pb-16">
      <Header title="Create New Report" showBackButton showPhoneButton onBack={handleBack} />

      <div className="p-4">
        {step === 1 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Type of Issue</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Choose the category that most closely fits the issue you are reporting. This ensures that we can best
              properly respond to your needs.
            </p>

            <RadioGroup value={issueType} onValueChange={setIssueType} className="flex gap-2 mb-6">
              <div
                className={`border rounded-md px-4 py-2 flex-1 text-center ${issueType === "personal" ? "bg-blue-50 border-blue-200" : ""}`}
              >
                <RadioGroupItem value="personal" id="personal" className="sr-only" />
                <Label htmlFor="personal" className="cursor-pointer w-full">
                  PERSONAL
                </Label>
              </div>
              <div
                className={`border rounded-md px-4 py-2 flex-1 text-center ${issueType === "public" ? "bg-blue-50 border-blue-200" : ""}`}
              >
                <RadioGroupItem value="public" id="public" className="sr-only" />
                <Label htmlFor="public" className="cursor-pointer w-full">
                  PUBLIC
                </Label>
              </div>
              <div
                className={`border rounded-md px-4 py-2 flex-1 text-center ${issueType === "urgent" ? "bg-blue-50 border-blue-200" : ""}`}
              >
                <RadioGroupItem value="urgent" id="urgent" className="sr-only" />
                <Label htmlFor="urgent" className="cursor-pointer w-full">
                  URGENT
                </Label>
              </div>
            </RadioGroup>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" type="text" placeholder="Your name" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" placeholder="Your email" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" type="tel" placeholder="Your phone number" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Select value={location} onValueChange={setLocation}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="miller">Miller Hall</SelectItem>
                    <SelectItem value="johnson">Johnson Hall</SelectItem>
                    <SelectItem value="thompson">Thompson Hall</SelectItem>
                    <SelectItem value="wilson">Wilson Hall</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="unit">Unit Number</Label>
                <Input id="unit" type="text" placeholder="Your unit number" />
              </div>

              <Button onClick={handleNext} className="w-full">
                Next
              </Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Issue Details</h2>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="plumbing">Plumbing</SelectItem>
                    <SelectItem value="electrical">Electrical</SelectItem>
                    <SelectItem value="hvac">HVAC</SelectItem>
                    <SelectItem value="appliance">Appliance</SelectItem>
                    <SelectItem value="structural">Structural</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  placeholder="Describe the issue in detail"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>

              <div className="space-y-2">
                <Label>Media</Label>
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

              <div className="space-y-2">
                <Label>Contact Details</Label>
                <div className="flex items-center space-x-2">
                  <input type="checkbox" id="anonymous" />
                  <Label htmlFor="anonymous" className="text-sm">
                    Remain anonymous
                  </Label>
                </div>
              </div>

              <Button onClick={handleSubmit} className="w-full">
                Submit Report
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

