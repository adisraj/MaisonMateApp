"use client"

import { useState } from "react"
import Link from "next/link"
import { Header } from "@/components/header"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, ChevronLeft, ChevronRight, Pencil, Trash } from "lucide-react"

// Mock data for residents
const residents = [
  {
    id: "1",
    name: "Daniel Griffiths",
    email: "daniel.griffiths@example.com",
    phone: "(555) 123-4567",
    residence: "Miller Hall",
    unit: "#401",
    reports: 12,
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    phone: "(555) 234-5678",
    residence: "Miller Hall",
    unit: "#305",
    reports: 5,
  },
  {
    id: "3",
    name: "John Smith",
    email: "john.smith@example.com",
    phone: "(555) 345-6789",
    residence: "Johnson Hall",
    unit: "#201",
    reports: 8,
  },
  {
    id: "4",
    name: "Lucy Hwang",
    email: "lucy.hwang@example.com",
    phone: "(555) 456-7890",
    residence: "Thompson Hall",
    unit: "#102",
    reports: 3,
  },
  {
    id: "5",
    name: "Michael Chen",
    email: "michael.chen@example.com",
    phone: "(555) 567-8901",
    residence: "Wilson Hall",
    unit: "#504",
    reports: 7,
  },
]

// Mock data for maintenance staff
const staff = [
  {
    id: "1",
    name: "Robert Johnson",
    email: "robert.johnson@example.com",
    phone: "(555) 987-6543",
    department: "Plumbing",
    employeeId: "M-1234",
    activeTasks: 2,
    completedTasks: 43,
  },
  {
    id: "2",
    name: "Michael Lee",
    email: "michael.lee@example.com",
    phone: "(555) 876-5432",
    department: "Electrical",
    employeeId: "M-2345",
    activeTasks: 1,
    completedTasks: 38,
  },
  {
    id: "3",
    name: "David Kim",
    email: "david.kim@example.com",
    phone: "(555) 765-4321",
    department: "HVAC",
    employeeId: "M-3456",
    activeTasks: 0,
    completedTasks: 27,
  },
  {
    id: "4",
    name: "Jennifer Lopez",
    email: "jennifer.lopez@example.com",
    phone: "(555) 654-3210",
    department: "General",
    employeeId: "M-4567",
    activeTasks: 3,
    completedTasks: 31,
  },
]

export default function AdminUsersPage() {
  const [activeTab, setActiveTab] = useState("residents")
  const [searchTerm, setSearchTerm] = useState("")
  const [residenceFilter, setResidenceFilter] = useState("all")
  const [departmentFilter, setDepartmentFilter] = useState("all")
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 5

  const handleBack = () => {
    window.history.back()
  }

  // Filter residents based on search term and filters
  const filteredResidents = residents.filter((resident) => {
    const matchesSearch =
      resident.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resident.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      resident.unit.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesResidence = residenceFilter === "all" || resident.residence === residenceFilter

    return matchesSearch && matchesResidence
  })

  // Filter staff based on search term and filters
  const filteredStaff = staff.filter((member) => {
    const matchesSearch =
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.employeeId.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesDepartment = departmentFilter === "all" || member.department === departmentFilter

    return matchesSearch && matchesDepartment
  })

  // Determine which data to use based on active tab
  const activeData = activeTab === "residents" ? filteredResidents : filteredStaff

  // Paginate data
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = activeData.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(activeData.length / itemsPerPage)

  return (
    <div>
      <Header title="User Management" showBackButton onBack={handleBack} />

      <div className="p-4">
        <Tabs defaultValue="residents" onValueChange={setActiveTab} className="mb-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="residents">Residents</TabsTrigger>
            <TabsTrigger value="staff">Maintenance Staff</TabsTrigger>
          </TabsList>

          <div className="flex flex-col md:flex-row gap-4 mt-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={`Search ${activeTab}...`}
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              {activeTab === "residents" ? (
                <Select value={residenceFilter} onValueChange={setResidenceFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Residence" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Residences</SelectItem>
                    <SelectItem value="Miller Hall">Miller Hall</SelectItem>
                    <SelectItem value="Johnson Hall">Johnson Hall</SelectItem>
                    <SelectItem value="Thompson Hall">Thompson Hall</SelectItem>
                    <SelectItem value="Wilson Hall">Wilson Hall</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger className="w-[150px]">
                    <SelectValue placeholder="Department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    <SelectItem value="Plumbing">Plumbing</SelectItem>
                    <SelectItem value="Electrical">Electrical</SelectItem>
                    <SelectItem value="HVAC">HVAC</SelectItem>
                    <SelectItem value="General">General</SelectItem>
                  </SelectContent>
                </Select>
              )}

              <Button>
                <Link href={activeTab === "residents" ? "/admin/users/new" : "/admin/staff/new"}>Add New</Link>
              </Button>
            </div>
          </div>

          <TabsContent value="residents" className="mt-0">
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Residence</TableHead>
                    <TableHead>Unit</TableHead>
                    <TableHead>Reports</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentItems.map((resident) => (
                    <TableRow key={resident.id}>
                      <TableCell className="font-medium">{resident.name}</TableCell>
                      <TableCell>{resident.email}</TableCell>
                      <TableCell>{resident.phone}</TableCell>
                      <TableCell>{resident.residence}</TableCell>
                      <TableCell>{resident.unit}</TableCell>
                      <TableCell>{resident.reports}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="icon" asChild>
                            <Link href={`/admin/user/${resident.id}/edit`}>
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="outline" size="icon" className="text-red-500">
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>

          <TabsContent value="staff" className="mt-0">
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Employee ID</TableHead>
                    <TableHead>Active Tasks</TableHead>
                    <TableHead>Completed</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {currentItems.map((member) => (
                    <TableRow key={member.id}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell>{member.email}</TableCell>
                      <TableCell>{member.phone}</TableCell>
                      <TableCell>{member.department}</TableCell>
                      <TableCell>{member.employeeId}</TableCell>
                      <TableCell>{member.activeTasks}</TableCell>
                      <TableCell>{member.completedTasks}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="outline" size="icon" asChild>
                            <Link href={`/admin/staff/${member.id}/edit`}>
                              <Pencil className="h-4 w-4" />
                            </Link>
                          </Button>
                          <Button variant="outline" size="icon" className="text-red-500">
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>

        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-4">
            <div className="text-sm text-muted-foreground">
              Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, activeData.length)} of {activeData.length}{" "}
              {activeTab}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

