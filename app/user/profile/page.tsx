"use client"

import { useState } from "react"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { BarChart, CheckCircle, Clock, Settings, LogOut } from "lucide-react"

// Mock user data
const user = {
  name: "Daniel Griffiths",
  email: "daniel.griffiths@example.com",
  phone: "(555) 123-4567",
  residence: "Miller Hall",
  unit: "#401",
  avatar: "/placeholder.svg?height=100&width=100",
  stats: {
    totalReports: 12,
    openReports: 3,
    resolvedReports: 9,
    averageResolutionTime: "2 days",
  },
}

export default function UserProfilePage() {
  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState(user.name)
  const [email, setEmail] = useState(user.email)
  const [phone, setPhone] = useState(user.phone)

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = () => {
    // In a real app, you would save the changes to a backend
    setIsEditing(false)
  }

  const handleLogout = () => {
    // In a real app, you would log the user out
    window.location.href = "/"
  }

  return (
    <div className="pb-16">
      <Header title="Profile" />

      <div className="p-4">
        <div className="flex flex-col items-center mb-6">
          <Avatar className="w-24 h-24 mb-4">
            <AvatarImage src={user.avatar} alt={user.name} />
            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <h1 className="text-xl font-bold">{user.name}</h1>
          <p className="text-muted-foreground">
            {user.residence}, {user.unit}
          </p>
        </div>

        <Tabs defaultValue="profile" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="stats">Statistics</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>Manage your personal information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isEditing ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="residence">Residence</Label>
                      <Input id="residence" value={user.residence} disabled />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unit">Unit</Label>
                      <Input id="unit" value={user.unit} disabled />
                    </div>
                  </>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-muted-foreground">Name</Label>
                        <p>{user.name}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Email</Label>
                        <p>{user.email}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Phone</Label>
                        <p>{user.phone}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Residence</Label>
                        <p>{user.residence}</p>
                      </div>
                      <div>
                        <Label className="text-muted-foreground">Unit</Label>
                        <p>{user.unit}</p>
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
              <CardFooter className="flex justify-between">
                {isEditing ? (
                  <Button onClick={handleSave}>Save Changes</Button>
                ) : (
                  <Button onClick={handleEdit}>Edit Profile</Button>
                )}
                <Button variant="outline" onClick={handleLogout}>
                  <LogOut size={16} className="mr-2" />
                  Logout
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="stats" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Your Statistics</CardTitle>
                <CardDescription>Overview of your maintenance reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="border rounded-lg p-4 flex items-center">
                    <BarChart size={24} className="mr-3 text-blue-600" />
                    <div>
                      <p className="text-muted-foreground text-sm">Total Reports</p>
                      <p className="text-2xl font-bold">{user.stats.totalReports}</p>
                    </div>
                  </div>
                  <div className="border rounded-lg p-4 flex items-center">
                    <Clock size={24} className="mr-3 text-yellow-600" />
                    <div>
                      <p className="text-muted-foreground text-sm">Open Reports</p>
                      <p className="text-2xl font-bold">{user.stats.openReports}</p>
                    </div>
                  </div>
                  <div className="border rounded-lg p-4 flex items-center">
                    <CheckCircle size={24} className="mr-3 text-green-600" />
                    <div>
                      <p className="text-muted-foreground text-sm">Resolved</p>
                      <p className="text-2xl font-bold">{user.stats.resolvedReports}</p>
                    </div>
                  </div>
                  <div className="border rounded-lg p-4 flex items-center">
                    <Settings size={24} className="mr-3 text-purple-600" />
                    <div>
                      <p className="text-muted-foreground text-sm">Avg. Resolution</p>
                      <p className="text-2xl font-bold">{user.stats.averageResolutionTime}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

