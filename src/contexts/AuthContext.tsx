"use client"

import type React from "react"
import { createContext, useState, useContext, useEffect } from "react"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { Alert } from "react-native"

// User types
export type UserType = "user" | "maintenance" | "admin"

// User interface
export interface User {
  id: string
  name: string
  email: string
  phone: string
  userType: UserType
  residence?: string
  unit?: string
  department?: string
  employeeId?: string
}

// Auth context interface
interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string, userType: UserType) => Promise<boolean>
  signup: (userData: Partial<User>, password: string) => Promise<boolean>
  logout: () => Promise<void>
  updateUser: (userData: Partial<User>) => Promise<boolean>
  changePassword: (oldPassword: string, newPassword: string) => Promise<boolean>
  createAdmin: (userData: Partial<User>, password: string) => Promise<boolean>
  getAllUsers: () => Promise<User[]>
  deleteUser: (userId: string) => Promise<boolean>
  getUserById: (userId: string) => Promise<User | null>
  createUser: (userData: Partial<User>, password: string) => Promise<boolean>
  forgotPassword: (email: string) => Promise<string | null>
}

// Create context
const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
  login: async () => false,
  signup: async () => false,
  logout: async () => {},
  updateUser: async () => false,
  changePassword: async () => false,
  createAdmin: async () => false,
  getAllUsers: async () => [],
  deleteUser: async () => false,
  getUserById: async () => null,
  createUser: async () => false,
  forgotPassword: async () => null,
})

// Initial admin credentials
const ADMIN_EMAIL = "aditsraj@gmail.com"
const ADMIN_PASSWORD = "adit1100"
const ADMIN_PHONE = "+91 9900091100"
const ADMIN_NAME = "Admin"
const ADMIN_ID = "admin-1"

// Auth provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load user session on initial render
  useEffect(() => {
    const loadUserSession = async () => {
      try {
        const session = await AsyncStorage.getItem("userSession")
        if (session) {
          setUser(JSON.parse(session))
        }
      } catch (error) {
        console.error("Failed to load user session:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadUserSession()
  }, [])

  // Login function
  const login = async (email: string, password: string, userType: UserType): Promise<boolean> => {
    try {
      // Get passwords from storage
      const passwordsJSON = await AsyncStorage.getItem("passwords")
      const passwords = passwordsJSON ? JSON.parse(passwordsJSON) : {}

      // Get users from storage
      const usersJSON = await AsyncStorage.getItem("users")
      const users = usersJSON ? JSON.parse(usersJSON) : {}

      // Find user by email
      const userIds = Object.keys(users)
      const userId = userIds.find((id) => users[id].email === email && users[id].userType === userType)

      if (!userId || passwords[email] !== password) {
        Alert.alert("Login Failed", "Invalid email or password")
        return false
      }

      const loggedInUser = users[userId]
      setUser(loggedInUser)

      // Save user session
      await AsyncStorage.setItem("userSession", JSON.stringify(loggedInUser))

      return true
    } catch (error) {
      console.error("Login error:", error)
      Alert.alert("Login Failed", "An error occurred during login")
      return false
    }
  }

  // Signup function
  const signup = async (userData: Partial<User>, password: string): Promise<boolean> => {
    try {
      // Get users from storage
      const usersJSON = await AsyncStorage.getItem("users")
      const users = usersJSON ? JSON.parse(usersJSON) : {}

      // Get passwords from storage
      const passwordsJSON = await AsyncStorage.getItem("passwords")
      const passwords = passwordsJSON ? JSON.parse(passwordsJSON) : {}

      // Check if email already exists
      const userExists = Object.values(users).some((user: any) => user.email === userData.email)

      if (userExists) {
        Alert.alert("Signup Failed", "Email already in use")
        return false
      }

      // Create new user
      const newUserId = Date.now().toString()
      const newUser: User = {
        id: newUserId,
        name: userData.name || "",
        email: userData.email || "",
        phone: userData.phone || "",
        userType: userData.userType || "user",
        residence: userData.residence,
        unit: userData.unit,
        department: userData.department,
        employeeId: userData.employeeId,
      }

      // Update users and passwords
      users[newUserId] = newUser
      passwords[userData.email || ""] = password

      await AsyncStorage.setItem("users", JSON.stringify(users))
      await AsyncStorage.setItem("passwords", JSON.stringify(passwords))

      return true
    } catch (error) {
      console.error("Signup error:", error)
      Alert.alert("Signup Failed", "An error occurred during signup")
      return false
    }
  }

  // Logout function
  const logout = async () => {
    try {
      setIsLoading(true);
      setUser(null);
      await AsyncStorage.removeItem('userSession');
      await AsyncStorage.removeItem('persist:navigation');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  }

  // Update user function
  const updateUser = async (userData: Partial<User>): Promise<boolean> => {
    try {
      if (!user) return false

      // Get users from storage
      const usersJSON = await AsyncStorage.getItem("users")
      const users = usersJSON ? JSON.parse(usersJSON) : {}

      // Prevent updating admin email if it's the main admin account
      if (user.email === ADMIN_EMAIL && userData.email && userData.email !== ADMIN_EMAIL) {
        Alert.alert("Update Failed", "Cannot change the email of the main admin account")
        return false
      }

      // Update user data
      const updatedUser = { ...user, ...userData }
      users[user.id] = updatedUser

      await AsyncStorage.setItem("users", JSON.stringify(users))

      // Update current user
      setUser(updatedUser)
      await AsyncStorage.setItem("userSession", JSON.stringify(updatedUser))

      return true
    } catch (error) {
      console.error("Update user error:", error)
      Alert.alert("Update Failed", "An error occurred while updating user information")
      return false
    }
  }

  // Change password function
  const changePassword = async (oldPassword: string, newPassword: string): Promise<boolean> => {
    try {
      if (!user) return false

      // Get passwords from storage
      const passwordsJSON = await AsyncStorage.getItem("passwords")
      const passwords = passwordsJSON ? JSON.parse(passwordsJSON) : {}

      // Verify old password
      if (passwords[user.email] !== oldPassword) {
        Alert.alert("Password Change Failed", "Current password is incorrect")
        return false
      }

      // Update password
      passwords[user.email] = newPassword
      await AsyncStorage.setItem("passwords", JSON.stringify(passwords))

      return true
    } catch (error) {
      console.error("Change password error:", error)
      Alert.alert("Password Change Failed", "An error occurred while changing password")
      return false
    }
  }

  // Create admin function (only existing admins can create new admins)
  const createAdmin = async (userData: Partial<User>, password: string): Promise<boolean> => {
    try {
      if (!user || user.userType !== "admin") {
        Alert.alert("Permission Denied", "Only admins can create new admin accounts")
        return false
      }

      return await signup({ ...userData, userType: "admin" }, password)
    } catch (error) {
      console.error("Create admin error:", error)
      Alert.alert("Admin Creation Failed", "An error occurred while creating admin")
      return false
    }
  }

  // Get all users function
  const getAllUsers = async (): Promise<User[]> => {
    try {
      const usersJSON = await AsyncStorage.getItem("users")
      const users = usersJSON ? JSON.parse(usersJSON) : {}
      return Object.values(users)
    } catch (error) {
      console.error("Get all users error:", error)
      return []
    }
  }

  // Delete user function
  const deleteUser = async (userId: string): Promise<boolean> => {
    try {
      if (!user || user.userType !== "admin") {
        Alert.alert("Permission Denied", "Only admins can delete user accounts")
        return false
      }

      // Get users from storage
      const usersJSON = await AsyncStorage.getItem("users")
      const users = usersJSON ? JSON.parse(usersJSON) : {}

      // Check if user exists
      if (!users[userId]) {
        Alert.alert("Delete Failed", "User not found")
        return false
      }

      // Prevent deleting the main admin account
      if (users[userId].email === ADMIN_EMAIL) {
        Alert.alert("Delete Failed", "Cannot delete the main admin account")
        return false
      }

      // Get user email to delete password
      const userEmail = users[userId].email

      // Delete user
      delete users[userId]
      await AsyncStorage.setItem("users", JSON.stringify(users))

      // Delete password
      const passwordsJSON = await AsyncStorage.getItem("passwords")
      const passwords = passwordsJSON ? JSON.parse(passwordsJSON) : {}
      delete passwords[userEmail]
      await AsyncStorage.setItem("passwords", JSON.stringify(passwords))

      return true
    } catch (error) {
      console.error("Delete user error:", error)
      Alert.alert("Delete Failed", "An error occurred while deleting user")
      return false
    }
  }

  // Get user by ID function
  const getUserById = async (userId: string): Promise<User | null> => {
    try {
      const usersJSON = await AsyncStorage.getItem("users")
      const users = usersJSON ? JSON.parse(usersJSON) : {}
      return users[userId] || null
    } catch (error) {
      console.error("Get user by ID error:", error)
      return null
    }
  }

  // Create user function (admin can create any type of user)
  const createUser = async (userData: Partial<User>, password: string): Promise<boolean> => {
    try {
      if (!user || user.userType !== "admin") {
        Alert.alert("Permission Denied", "Only admins can create user accounts")
        return false
      }

      return await signup(userData, password)
    } catch (error) {
      console.error("Create user error:", error)
      Alert.alert("User Creation Failed", "An error occurred while creating user")
      return false
    }
  }

  // Forgot password function
  const forgotPassword = async (email: string): Promise<string | null> => {
    try {
      // Get passwords from storage
      const passwordsJSON = await AsyncStorage.getItem("passwords")
      const passwords = passwordsJSON ? JSON.parse(passwordsJSON) : {}

      // Get users from storage
      const usersJSON = await AsyncStorage.getItem("users")
      const users = usersJSON ? JSON.parse(usersJSON) : {}

      // Check if email exists
      const userExists = Object.values(users).some((user: any) => user.email === email)

      if (!userExists || !passwords[email]) {
        Alert.alert("Password Recovery Failed", "Email not found")
        return null
      }

      // Log password to console
      console.log(`Password for ${email}: ${passwords[email]}`)

      Alert.alert("Password Recovery", "Check the console for your password")
      return passwords[email]
    } catch (error) {
      console.error("Forgot password error:", error)
      Alert.alert("Password Recovery Failed", "An error occurred")
      return null
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        signup,
        logout,
        updateUser,
        changePassword,
        createAdmin,
        getAllUsers,
        deleteUser,
        getUserById,
        createUser,
        forgotPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to use auth context
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

