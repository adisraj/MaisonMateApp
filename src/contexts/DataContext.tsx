"use client"

import type React from "react"
import { createContext, useState, useContext, useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Alert } from "react-native"
import { useAuth } from "./AuthContext"

// Task status types
export type TaskStatus = "open" | "assigned" | "in-progress" | "completed"

// Task priority types
export type TaskPriority = "low" | "medium" | "high" | "urgent"

// Task category types
export type TaskCategory = "plumbing" | "electrical" | "hvac" | "internet" | "housekeeping" | "general"

// Task interface
export interface Task {
  id: string
  title: string
  description: string
  location: string
  sublocation: string
  date: string
  createdAt?: string
  reporter: {
    id: string
    name: string
    email: string
    phone: string
  }
  assignee?: {
    id: string
    name: string
  } | null;
  status: TaskStatus
  priority: TaskPriority
  category: TaskCategory
  images: string[]
  comments: {
    id: string
    userId: string
    userName: string
    text: string
    date: string
  }[]
  updates: {
    id: string
    text: string
    date: string
    images?: string[]
  }[]
  likes: string[]
}

// Building interface
export interface Building {
  id: string
  name: string
  units: string[] // Array of unit/room numbers
}

// Data context interface
interface DataContextType {
  tasks: Task[]
  buildings: Building[]
  isLoading: boolean
  createTask: (taskData: Partial<Task>) => Promise<boolean>
  updateTask: (taskId: string, taskData: Partial<Task>) => Promise<boolean>
  deleteTask: (taskId: string) => Promise<boolean>
  clearAllTasks: () => Promise<boolean>
  addComment: (taskId: string, text: string) => Promise<boolean>
  toggleLike: (taskId: string) => Promise<boolean>
  addTaskUpdate: (taskId: string, text: string, images?: string[]) => Promise<boolean>
  createBuilding: (name: string, units: string[]) => Promise<boolean>
  updateBuilding: (buildingId: string, name: string, units: string[]) => Promise<boolean>
  deleteBuilding: (buildingId: string) => Promise<boolean>
  addUnitToBuilding: (buildingId: string, unit: string) => Promise<boolean>
  removeUnitFromBuilding: (buildingId: string, unit: string) => Promise<boolean>
  refreshData: () => Promise<void>
}

// Create context
const DataContext = createContext<DataContextType | undefined>(undefined)

// Data provider component
export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [buildings, setBuildings] = useState<Building[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Load data from AsyncStorage
  const loadData = async () => {
    try {
      setIsLoading(true)

      // Load tasks
      const tasksJSON = await AsyncStorage.getItem("tasks")
      if (tasksJSON) {
        const parsedTasks = JSON.parse(tasksJSON)
        // Ensure all tasks have a createdAt field
        const updatedTasks = parsedTasks.map((task: Task) => ({
          ...task,
          createdAt: task.createdAt || task.date, // Use date as fallback
        }))
        setTasks(updatedTasks)
      }

      // Load buildings
      const buildingsJSON = await AsyncStorage.getItem("buildings")
      if (buildingsJSON) {
        setBuildings(JSON.parse(buildingsJSON))
      } else {
        // Initialize with default buildings if none exist
        const defaultBuildings: Building[] = [
          {
            id: "1",
            name: "Miller Hall",
            units: ["#101", "#102", "#201", "#202", "#301", "#302", "#401", "#402"],
          },
          {
            id: "2",
            name: "Johnson Hall",
            units: ["#101", "#102", "#201", "#202", "#301", "#302"],
          },
        ]

        await AsyncStorage.setItem("buildings", JSON.stringify(defaultBuildings))
        setBuildings(defaultBuildings)
      }

      setIsLoading(false)
    } catch (error) {
      console.error("Error loading data:", error)
      setIsLoading(false)
    }
  }

  // Load data on mount and when user changes
  useEffect(() => {
    loadData()
  }, [user])

  // Refresh data function
  const refreshData = async () => {
    await loadData()
  }

  // Create task function
  const createTask = async (taskData: Partial<Task>): Promise<boolean> => {
    try {
      if (!user) return false

      const now = new Date().toISOString()

      const newTask: Task = {
        id: Date.now().toString(),
        title: taskData.title || "",
        description: taskData.description || "",
        location: taskData.location || "",
        sublocation: taskData.sublocation || "",
        date: now,
        createdAt: now,
        reporter: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
        },
        status: "open",
        priority: taskData.priority || "medium",
        category: taskData.category || "general",
        images: taskData.images || [],
        comments: [],
        updates: [
          {
            id: Date.now().toString(),
            text: "Issue reported",
            date: now,
          },
        ],
        likes: [],
      }

      const updatedTasks = [...tasks, newTask]
      await AsyncStorage.setItem("tasks", JSON.stringify(updatedTasks))
      setTasks(updatedTasks)

      return true
    } catch (error) {
      console.error("Create task error:", error)
      Alert.alert("Task Creation Failed", "An error occurred while creating the task")
      return false
    }
  }

  const updateTask = async (taskId: string, updates: Partial<Task>): Promise<boolean> => {
    try {
      // Get fresh copy from storage
      const storedTasks = await AsyncStorage.getItem('tasks');
      if (!storedTasks) return false;
      
      const currentTasks: Task[] = JSON.parse(storedTasks);
      const taskIndex = currentTasks.findIndex(t => t.id === taskId);
      
      if (taskIndex === -1) return false;
  
      // Create updated task with proper merging
      const updatedTask = {
        ...currentTasks[taskIndex],
        ...updates,
        // Clear assignee if status is set to open
        assignee: updates.status === 'open' ? null : 
                 updates.assignee ?? currentTasks[taskIndex].assignee
      };
  
      // Update the tasks array immutably
      const updatedTasks = [...currentTasks];
      updatedTasks[taskIndex] = updatedTask;
  
      // Save to AsyncStorage
      await AsyncStorage.setItem('tasks', JSON.stringify(updatedTasks));
      
      // Update global state
      setTasks(updatedTasks);
      
      return true;
    } catch (error) {
      console.error('Update error:', error);
      return false;
    }
  };
  
  // Delete task function
  const deleteTask = async (taskId: string): Promise<boolean> => {
    try {
      const updatedTasks = tasks.filter((task) => task.id !== taskId)

      await AsyncStorage.setItem("tasks", JSON.stringify(updatedTasks))
      setTasks(updatedTasks)

      return true
    } catch (error) {
      console.error("Delete task error:", error)
      Alert.alert("Delete Failed", "An error occurred while deleting the task")
      return false
    }
  }

  // Clear all tasks function (admin only)
  const clearAllTasks = async (): Promise<boolean> => {
    try {
      if (!user || user.userType !== "admin") {
        Alert.alert("Permission Denied", "Only admins can clear all tasks")
        return false
      }

      await AsyncStorage.setItem("tasks", JSON.stringify([]))
      setTasks([])

      return true
    } catch (error) {
      console.error("Clear tasks error:", error)
      Alert.alert("Clear Failed", "An error occurred while clearing tasks")
      return false
    }
  }

  // Add comment function
  const addComment = async (taskId: string, text: string): Promise<boolean> => {
    try {
      if (!user) return false

      const taskIndex = tasks.findIndex((task) => task.id === taskId)

      if (taskIndex === -1) {
        Alert.alert("Comment Failed", "Task not found")
        return false
      }

      const newComment = {
        id: Date.now().toString(),
        userId: user.id,
        userName: user.name,
        text,
        date: new Date().toISOString(),
      }

      const updatedTask = {
        ...tasks[taskIndex],
        comments: [...tasks[taskIndex].comments, newComment],
      }

      const updatedTasks = [...tasks]
      updatedTasks[taskIndex] = updatedTask

      await AsyncStorage.setItem("tasks", JSON.stringify(updatedTasks))
      setTasks(updatedTasks)

      return true
    } catch (error) {
      console.error("Add comment error:", error)
      Alert.alert("Comment Failed", "An error occurred while adding comment")
      return false
    }
  }

  // Toggle like function
  const toggleLike = async (taskId: string): Promise<boolean> => {
    try {
      if (!user) return false

      const taskIndex = tasks.findIndex((task) => task.id === taskId)

      if (taskIndex === -1) {
        Alert.alert("Like Failed", "Task not found")
        return false
      }

      const task = tasks[taskIndex]
      let updatedLikes: string[]

      if (task.likes.includes(user.id)) {
        // Unlike
        updatedLikes = task.likes.filter((id) => id !== user.id)
      } else {
        // Like
        updatedLikes = [...task.likes, user.id]
      }

      const updatedTask = { ...task, likes: updatedLikes }
      const updatedTasks = [...tasks]
      updatedTasks[taskIndex] = updatedTask

      await AsyncStorage.setItem("tasks", JSON.stringify(updatedTasks))
      setTasks(updatedTasks)

      return true
    } catch (error) {
      console.error("Toggle like error:", error)
      Alert.alert("Like Failed", "An error occurred while updating like")
      return false
    }
  }

  // Add task update function
  const addTaskUpdate = async (taskId: string, text: string, images: string[] = []): Promise<boolean> => {
    try {
      if (!user) return false

      const taskIndex = tasks.findIndex((task) => task.id === taskId)

      if (taskIndex === -1) {
        Alert.alert("Update Failed", "Task not found")
        return false
      }

      const newUpdate = {
        id: Date.now().toString(),
        text,
        date: new Date().toISOString(),
        images,
      }

      const updatedTask = {
        ...tasks[taskIndex],
        updates: [...tasks[taskIndex].updates, newUpdate],
      }

      const updatedTasks = [...tasks]
      updatedTasks[taskIndex] = updatedTask

      await AsyncStorage.setItem("tasks", JSON.stringify(updatedTasks))
      setTasks(updatedTasks)

      return true
    } catch (error) {
      console.error("Add task update error:", error)
      Alert.alert("Update Failed", "An error occurred while adding update")
      return false
    }
  }

  // Create building function (admin only)
  const createBuilding = async (name: string, units: string[]): Promise<boolean> => {
    try {
      if (!user || user.userType !== "admin") {
        Alert.alert("Permission Denied", "Only admins can create buildings")
        return false
      }

      const newBuilding: Building = {
        id: Date.now().toString(),
        name,
        units,
      }

      const updatedBuildings = [...buildings, newBuilding]
      await AsyncStorage.setItem("buildings", JSON.stringify(updatedBuildings))
      setBuildings(updatedBuildings)

      return true
    } catch (error) {
      console.error("Create building error:", error)
      Alert.alert("Building Creation Failed", "An error occurred while creating building")
      return false
    }
  }

  // Update building function (admin only)
  const updateBuilding = async (buildingId: string, name: string, units: string[]): Promise<boolean> => {
    try {
      if (!user || user.userType !== "admin") {
        Alert.alert("Permission Denied", "Only admins can update buildings")
        return false
      }

      const buildingIndex = buildings.findIndex((building) => building.id === buildingId)

      if (buildingIndex === -1) {
        Alert.alert("Update Failed", "Building not found")
        return false
      }

      const updatedBuilding = { ...buildings[buildingIndex], name, units }
      const updatedBuildings = [...buildings]
      updatedBuildings[buildingIndex] = updatedBuilding

      await AsyncStorage.setItem("buildings", JSON.stringify(updatedBuildings))
      setBuildings(updatedBuildings)

      return true
    } catch (error) {
      console.error("Update building error:", error)
      Alert.alert("Update Failed", "An error occurred while updating building")
      return false
    }
  }

  // Delete building function (admin only)
  const deleteBuilding = async (buildingId: string): Promise<boolean> => {
    try {
      if (!user || user.userType !== "admin") {
        Alert.alert("Permission Denied", "Only admins can delete buildings")
        return false
      }

      const updatedBuildings = buildings.filter((building) => building.id !== buildingId)

      await AsyncStorage.setItem("buildings", JSON.stringify(updatedBuildings))
      setBuildings(updatedBuildings)

      return true
    } catch (error) {
      console.error("Delete building error:", error)
      Alert.alert("Delete Failed", "An error occurred while deleting building")
      return false
    }
  }

  // Add unit to building function (admin only)
  const addUnitToBuilding = async (buildingId: string, unit: string): Promise<boolean> => {
    try {
      if (!user || user.userType !== "admin") {
        Alert.alert("Permission Denied", "Only admins can add units")
        return false
      }

      const buildingIndex = buildings.findIndex((building) => building.id === buildingId)

      if (buildingIndex === -1) {
        Alert.alert("Update Failed", "Building not found")
        return false
      }

      const building = buildings[buildingIndex]

      if (building.units.includes(unit)) {
        Alert.alert("Update Failed", "Unit already exists")
        return false
      }

      const updatedUnits = [...building.units, unit]
      const updatedBuilding = { ...building, units: updatedUnits }
      const updatedBuildings = [...buildings]
      updatedBuildings[buildingIndex] = updatedBuilding

      await AsyncStorage.setItem("buildings", JSON.stringify(updatedBuildings))
      setBuildings(updatedBuildings)

      return true
    } catch (error) {
      console.error("Add unit error:", error)
      Alert.alert("Update Failed", "An error occurred while adding unit")
      return false
    }
  }

  // Remove unit from building function (admin only)
  const removeUnitFromBuilding = async (buildingId: string, unit: string): Promise<boolean> => {
    try {
      if (!user || user.userType !== "admin") {
        Alert.alert("Permission Denied", "Only admins can remove units")
        return false
      }

      const buildingIndex = buildings.findIndex((building) => building.id === buildingId)

      if (buildingIndex === -1) {
        Alert.alert("Update Failed", "Building not found")
        return false
      }

      const building = buildings[buildingIndex]
      const updatedUnits = building.units.filter((u) => u !== unit)
      const updatedBuilding = { ...building, units: updatedUnits }
      const updatedBuildings = [...buildings]
      updatedBuildings[buildingIndex] = updatedBuilding

      await AsyncStorage.setItem("buildings", JSON.stringify(updatedBuildings))
      setBuildings(updatedBuildings)

      return true
    } catch (error) {
      console.error("Remove unit error:", error)
      Alert.alert("Update Failed", "An error occurred while removing unit")
      return false
    }
  }

  return (
    <DataContext.Provider
      value={{
        tasks,
        buildings,
        isLoading,
        createTask,
        updateTask,
        deleteTask,
        clearAllTasks,
        addComment,
        toggleLike,
        addTaskUpdate,
        createBuilding,
        updateBuilding,
        deleteBuilding,
        addUnitToBuilding,
        removeUnitFromBuilding,
        refreshData,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

// Custom hook to use data context
export const useData = () => {
  const context = useContext(DataContext)
  if (context === undefined) {
    throw new Error("useData must be used within a DataProvider")
  }
  return context
}

