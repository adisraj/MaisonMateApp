"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { BarChart, Users, Wrench, ClipboardList, LogOut, Settings } from "lucide-react"

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState("overview")

  return (
    <div>
      <div className="bg-blue-600 text-white p-4">
        <div className="flex justify-between items-center">
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <div className="flex items-center space-x-2">
            <Button variant="ghost" size="icon" className="text-white">
              <Settings size={20} />
            </Button>
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-white">
                <LogOut size={20} />
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 flex flex-col items-center justify-center">
              <ClipboardList className="h-8 w-8 text-blue-600 mb-2" />
              <p className="text-2xl font-bold">127</p>
              <p className="text-sm text-muted-foreground">Total Tasks</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex flex-col items-center justify-center">
              <Wrench className="h-8 w-8 text-orange-600 mb-2" />
              <p className="text-2xl font-bold">24</p>
              <p className="text-sm text-muted-foreground">Open Tasks</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex flex-col items-center justify-center">
              <Users className="h-8 w-8 text-green-600 mb-2" />
              <p className="text-2xl font-bold">342</p>
              <p className="text-sm text-muted-foreground">Users</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex flex-col items-center justify-center">
              <BarChart className="h-8 w-8 text-purple-600 mb-2" />
              <p className="text-2xl font-bold">1.8d</p>
              <p className="text-sm text-muted-foreground">Avg. Resolution</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="tasks">Tasks</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Campus Overview</CardTitle>
                <CardDescription>Summary of maintenance activities across all buildings</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-medium mb-2">Task Distribution by Building</h3>
                    <div className="space-y-2">
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm">Miller Hall</span>
                          <span className="text-sm">42 tasks</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: "42%" }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm">Johnson Hall</span>
                          <span className="text-sm">35 tasks</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: "35%" }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm">Thompson Hall</span>
                          <span className="text-sm">28 tasks</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: "28%" }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm">Wilson Hall</span>
                          <span className="text-sm">22 tasks</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2.5">
                          <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: "22%" }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-medium mb-2">Task Categories</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="border rounded-lg p-3">
                        <div className="text-sm text-muted-foreground">Plumbing</div>
                        <div className="text-2xl font-bold">43</div>
                      </div>
                      <div className="border rounded-lg p-3">
                        <div className="text-sm text-muted-foreground">Electrical</div>
                        <div className="text-2xl font-bold">38</div>
                      </div>
                      <div className="border rounded-lg p-3">
                        <div className="text-sm text-muted-foreground">HVAC</div>
                        <div className="text-2xl font-bold">24</div>
                      </div>
                      <div className="border rounded-lg p-3">
                        <div className="text-sm text-muted-foreground">General</div>
                        <div className="text-2xl font-bold">22</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tasks" className="mt-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>All Tasks</CardTitle>
                  <CardDescription>Manage and monitor all maintenance tasks</CardDescription>
                </div>
                <Button>
                  <Link href="/admin/tasks">View All</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">Leaking Pipe</h3>
                        <p className="text-sm text-muted-foreground">Miller Hall • #401</p>
                        <div className="flex items-center mt-2">
                          <span className="inline-block px-2 py-1 text-xs rounded-full bg-orange-100 text-orange-800">
                            In Progress
                          </span>
                          <span className="inline-block px-2 py-1 text-xs rounded-full bg-red-100 text-red-800 ml-2">
                            High Priority
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">Broken TV</h3>
                        <p className="text-sm text-muted-foreground">Miller Hall • Lounge</p>
                        <div className="flex items-center mt-2">
                          <span className="inline-block px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800">
                            Assigned
                          </span>
                          <span className="inline-block px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800 ml-2">
                            Low Priority
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-medium">Broken Water Fountain</h3>
                        <p className="text-sm text-muted-foreground">Miller Hall • Gym</p>
                        <div className="flex items-center mt-2">
                          <span className="inline-block px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                            Open
                          </span>
                          <span className="inline-block px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800 ml-2">
                            Medium Priority
                          </span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users" className="mt-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>Manage users and maintenance staff</CardDescription>
                </div>
                <Button>
                  <Link href="/admin/users">View All</Link>
                </Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">Residents</h3>
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                            <span className="font-medium">DG</span>
                          </div>
                          <div>
                            <p className="font-medium">Daniel Griffiths</p>
                            <p className="text-sm text-muted-foreground">Miller Hall, #401</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-medium mb-2">Maintenance Staff</h3>
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center mr-3">
                            <span className="font-medium">RJ</span>
                          </div>
                          <div>
                            <p className="font-medium">Robert Johnson</p>
                            <p className="text-sm text-muted-foreground">Plumbing Department</p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          View
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <Button variant="outline">
                      <Link href="/admin/users/new">Add New User</Link>
                    </Button>
                    <Button variant="outline">
                      <Link href="/admin/staff/new">Add Staff Member</Link>
                    </Button>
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

