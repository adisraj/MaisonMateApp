"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { Picker } from "@react-native-picker/picker"
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import Header from "../../components/Header"
import { NativeStackNavigationProp } from "@react-navigation/native-stack"

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  userType: 'user' | 'maintenance' | 'admin';
  residence?: string;
  unit?: string;
  department?: string;
  employeeId?: string;
}

type AdminUsersStackParamList = {
  AdminUserDetail: {
    userId: string;
    userType: 'user' | 'maintenance' | 'admin';
  };
  AdminCreateUser: {
    userType: 'user' | 'maintenance' | 'admin';
  };
};

const AdminUsersScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<AdminUsersStackParamList>>()
  const { colors } = useTheme()
  const { user, getAllUsers, deleteUser } = useAuth()
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  const [activeTab, setActiveTab] = useState("residents")
  const [searchTerm, setSearchTerm] = useState("")
  const [residenceFilter, setResidenceFilter] = useState("all")
  const [departmentFilter, setDepartmentFilter] = useState("all")

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    setLoading(true)
    try {
      const allUsers = await getAllUsers()
      setUsers(allUsers || [])
    } catch (error) {
      console.error("Error loading users:", error)
      Alert.alert("Error", "Failed to load users")
    } finally {
      setLoading(false)
    }
  }

  // Filter users based on active tab, search term, and filters
  const filteredUsers = users.filter((u) => {
    // Filter by user type
    const matchesType =
      (activeTab === "residents" && u.userType === "user") ||
      (activeTab === "staff" && u.userType === "maintenance") ||
      (activeTab === "admins" && u.userType === "admin")

    // Filter by search term
    const matchesSearch =
      u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.phone && u.phone.includes(searchTerm))

    // Filter by residence (for residents)
    const matchesResidence = activeTab !== "residents" || residenceFilter === "all" || u.residence === residenceFilter

    // Filter by department (for staff)
    const matchesDepartment = activeTab !== "staff" || departmentFilter === "all" || u.department === departmentFilter

    return matchesType && matchesSearch && matchesResidence && matchesDepartment
  })

  const handleUserPress = (selectedUser: User) => {
    if (activeTab === "residents") {
      navigation.navigate("AdminUserDetail", { userId: selectedUser.id, userType: "user" })
    } else if (activeTab === "staff") {
      navigation.navigate("AdminUserDetail", { userId: selectedUser.id, userType: "maintenance" })
    } else if (activeTab === "admins") {
      navigation.navigate("AdminUserDetail", { userId: selectedUser.id, userType: "admin" })
    }
  }

  const handleAddUser = () => {
    if (activeTab === "residents") {
      navigation.navigate("AdminCreateUser", { userType: "user" })
    } else if (activeTab === "staff") {
      navigation.navigate("AdminCreateUser", { userType: "maintenance" })
    } else if (activeTab === "admins") {
      navigation.navigate("AdminCreateUser", { userType: "admin" })
    }
  }

  const handleDeleteUser = async (userId: string) => {
    Alert.alert("Confirm Delete", "Are you sure you want to delete this user?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            // Don't allow deleting yourself
            if (userId === user?.id) {
              Alert.alert("Error", "You cannot delete your own account")
              return
            }

            const success = await deleteUser(userId)
            if (success) {
              Alert.alert("Success", "User has been deleted successfully")
              // Refresh the user list
              loadUsers()
            } else {
              Alert.alert("Error", "Failed to delete user")
            }
          } catch (error) {
            console.error("Error deleting user:", error)
            Alert.alert("Error", "Failed to delete user")
          }
        },
      },
    ])
  }

  const renderUserItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={[styles.userCard, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={() => handleUserPress(item)}
    >
      <View style={styles.userInfo}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{item.name?.charAt(0) || "U"}</Text>
        </View>
        <View style={styles.userDetails}>
          <Text style={[styles.userName, { color: colors.text }]}>{item.name}</Text>
          <Text style={[styles.userEmail, { color: colors.muted }]}>{item.email}</Text>
          {item.userType === "user" && item.residence && (
            <Text style={[styles.userMeta, { color: colors.muted }]}>
              {item.residence}
              {item.unit ? `, ${item.unit}` : ""}
            </Text>
          )}
          {item.userType === "maintenance" && item.department && (
            <Text style={[styles.userMeta, { color: colors.muted }]}>
              {item.department}
              {item.employeeId ? `, ${item.employeeId}` : ""}
            </Text>
          )}
        </View>
      </View>

      <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteUser(item.id)}>
        <Ionicons name="trash-outline" size={20} color={colors.error} />
      </TouchableOpacity>
    </TouchableOpacity>
  )

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.statusBarPadding} />
      <Header title="User Management" showBackButton onBackPress={() => navigation.goBack()} />

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "residents" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("residents")}
        >
          <Text style={[styles.tabText, { color: activeTab === "residents" ? colors.primary : colors.muted }]}>
            Residents
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "staff" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("staff")}
        >
          <Text style={[styles.tabText, { color: activeTab === "staff" ? colors.primary : colors.muted }]}>Staff</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "admins" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("admins")}
        >
          <Text style={[styles.tabText, { color: activeTab === "admins" ? colors.primary : colors.muted }]}>
            Admins
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            style={[
              styles.searchInput,
              {
                backgroundColor: colors.card,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="Search users..."
            placeholderTextColor={colors.muted}
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>

        <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={handleAddUser}>
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {activeTab === "residents" && (
        <View style={styles.filterContainer}>
          <Text style={[styles.filterLabel, { color: colors.muted }]}>Residence:</Text>
          <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Picker
              selectedValue={residenceFilter}
              onValueChange={(itemValue) => setResidenceFilter(itemValue)}
              style={{ color: colors.text }}
            >
              <Picker.Item label="All Residences" value="all" />
              <Picker.Item label="Miller Hall" value="Miller Hall" />
              <Picker.Item label="Johnson Hall" value="Johnson Hall" />
              <Picker.Item label="Thompson Hall" value="Thompson Hall" />
            </Picker>
          </View>
        </View>
      )}

      {activeTab === "staff" && (
        <View style={styles.filterContainer}>
          <Text style={[styles.filterLabel, { color: colors.muted }]}>Department:</Text>
          <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
            <Picker
              selectedValue={departmentFilter}
              onValueChange={(itemValue) => setDepartmentFilter(itemValue)}
              style={{ color: colors.text }}
            >
              <Picker.Item label="All Departments" value="all" />
              <Picker.Item label="Plumbing" value="Plumbing" />
              <Picker.Item label="Electrical" value="Electrical" />
              <Picker.Item label="HVAC" value="HVAC" />
              <Picker.Item label="General" value="General" />
            </Picker>
          </View>
        </View>
      )}

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        renderItem={renderUserItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={60} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              {loading ? "Loading users..." : "No users found"}
            </Text>
          </View>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  statusBarPadding: {
    paddingTop: 30,
  },
  tabContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontWeight: "600",
    fontSize: 14,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  searchInputContainer: {
    flex: 1,
    position: "relative",
  },
  searchIcon: {
    position: "absolute",
    left: 12,
    top: 12,
    zIndex: 1,
  },
  searchInput: {
    height: 40,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 40,
    fontSize: 16,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 16,
  },
  filterContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  filterLabel: {
    width: 80,
    fontSize: 14,
    fontWeight: "500",
  },
  pickerContainer: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    height: 40,
  },
  listContent: {
    padding: 16,
  },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  userInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },
  userDetails: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    marginBottom: 2,
  },
  userMeta: {
    fontSize: 12,
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    textAlign: "center",
  },
})

export default AdminUsersScreen