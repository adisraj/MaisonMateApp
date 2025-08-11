"use client"

import type React from "react"
import { createContext, useContext } from "react"
import { useColorScheme } from "react-native"

// Define theme colors
export const colors = {
  light: {
    primary: "#1a56db",
    primaryDark: "#1e429f",
    primaryLight: "#e1effe",
    secondary: "#f3f4f6",
    background: "#ffffff",
    card: "#ffffff",
    text: "#1f2937",
    border: "#e5e7eb",
    notification: "#ef4444",
    error: "#ef4444",
    success: "#10b981",
    warning: "#f59e0b",
    info: "#3b82f6",
    muted: "#6b7280",
  },
  dark: {
    primary: "#3b82f6",
    primaryDark: "#2563eb",
    primaryLight: "#1e3a8a",
    secondary: "#374151",
    background: "#111827",
    card: "#1f2937",
    text: "#f9fafb",
    border: "#374151",
    notification: "#ef4444",
    error: "#ef4444",
    success: "#10b981",
    warning: "#f59e0b",
    info: "#3b82f6",
    muted: "#9ca3af",
  },
}

// Status and priority colors
export const statusColors = {
  open: {
    bg: "#dbeafe",
    text: "#1e40af",
  },
  assigned: {
    bg: "#fef3c7",
    text: "#92400e",
  },
  "in-progress": {
    bg: "#ffedd5",
    text: "#9a3412",
  },
  completed: {
    bg: "#d1fae5",
    text: "#065f46",
  },
}

export const priorityColors = {
  low: {
    bg: "#f3f4f6",
    text: "#374151",
  },
  medium: {
    bg: "#dbeafe",
    text: "#1e40af",
  },
  high: {
    bg: "#fee2e2",
    text: "#b91c1c",
  },
  urgent: {
    bg: "#fee2e2",
    text: "#b91c1c",
  },
}

// Theme context type
type ThemeContextType = {
  isDark: boolean
  colors: typeof colors.light
  statusColors: typeof statusColors
  priorityColors: typeof priorityColors
}

// Create context
const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

// Theme provider component
export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === "dark"

  const value = {
    isDark,
    colors: isDark ? colors.dark : colors.light,
    statusColors,
    priorityColors,
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

// Custom hook to use theme context
export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

