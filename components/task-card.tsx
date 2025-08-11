import Image from "next/image"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { MessageSquare, ThumbsUp, Phone } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface TaskCardProps {
  id: string
  title: string
  location: string
  sublocation: string
  date: Date
  reporter: string
  description: string
  imageUrl: string
  status: "open" | "assigned" | "in-progress" | "completed"
  priority: "low" | "medium" | "high" | "urgent"
  comments: number
  likes: number
  userType: "user" | "maintenance" | "admin"
}

export function TaskCard({
  id,
  title,
  location,
  sublocation,
  date,
  reporter,
  description,
  imageUrl,
  status,
  priority,
  comments,
  likes,
  userType,
}: TaskCardProps) {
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

  const basePath =
    userType === "user" ? "/user/task/" : userType === "maintenance" ? "/maintenance/task/" : "/admin/task/"

  return (
    <div className="border rounded-lg overflow-hidden bg-white mb-4">
      <Link href={`${basePath}${id}`}>
        <div className="relative h-48 w-full">
          <Image src={imageUrl || "/placeholder.svg?height=200&width=400"} alt={title} fill className="object-cover" />
        </div>
        <div className="p-4">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg">{title}</h3>
          </div>
          <div className="text-sm text-muted-foreground mb-2">
            {location} • {sublocation}
          </div>
          <div className="text-sm text-muted-foreground mb-3">
            {formatDistanceToNow(date, { addSuffix: true })} • By {reporter}
          </div>
          <p className="text-sm line-clamp-2 mb-3">{description}</p>
          <div className="flex flex-wrap gap-2 mb-3">
            <Badge variant="secondary" className={statusColors[status]}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
            <Badge variant="secondary" className={priorityColors[priority]}>
              {priority.charAt(0).toUpperCase() + priority.slice(1)} Priority
            </Badge>
          </div>
        </div>
      </Link>
      <div className="flex border-t p-2">
        <Button variant="ghost" size="sm" className="flex-1">
          <ThumbsUp size={16} className="mr-1" />
          <span>{likes}</span>
        </Button>
        <Button variant="ghost" size="sm" className="flex-1">
          <MessageSquare size={16} className="mr-1" />
          <span>{comments}</span>
        </Button>
        <Button variant="ghost" size="sm" className="flex-1">
          <Phone size={16} />
        </Button>
      </div>
    </div>
  )
}

