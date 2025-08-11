"use client"

import { useState } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, RefreshControl, Platform } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import { useData } from "../../contexts/DataContext"
import Header from "../../components/Header"
import TaskCard from "../../components/TaskCard"
import { Picker } from "@react-native-picker/picker"
import { TaskStatus } from "../../types" // Import your TaskStatus type

const MaintenanceMyTasksScreen = () => {
  const navigation = useNavigation<any>()
  const { colors } = useTheme()
  const { user } = useAuth()
  const { tasks, refreshData, toggleLike, updateTask } = useData()

  const [activeTab, setActiveTab] = useState<"active" | "completed">("active")
  const [sortBy, setSortBy] = useState("date")
  const [searchTerm, setSearchTerm] = useState("")
  const [refreshing, setRefreshing] = useState(false)

  const filteredTasks = tasks.filter((task) => {
    const isAssigned = task.assignee?.id === user?.id
    const matchesTab = activeTab === "active" 
      ? isAssigned && task.status !== "completed" 
      : isAssigned && task.status === "completed"
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesTab && matchesSearch
  })

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortBy) {
      case "date":
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      case "priority":
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      case "status":
        const statusOrder = { open: 0, assigned: 1, "in-progress": 2, completed: 3 }
        return statusOrder[a.status] - statusOrder[b.status]
      default:
        return new Date(b.date).getTime() - new Date(a.date).getTime()
    }
  })

  const handleStatusChange = async (taskId: string, newStatus: TaskStatus) => {
    try {
      const success = await updateTask(taskId, { status: newStatus });
      if (success) {
        await refreshData();
        if (newStatus === "completed" && activeTab === "active") {
          setActiveTab("completed");
        } else if (newStatus !== "completed" && activeTab === "completed") {
          setActiveTab("active");
        }
        Alert.alert("Success", "Task status updated successfully");
      } else {
        Alert.alert("Error", "Failed to update task status");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update task status");
    }
  };

  const handleLike = async (taskId: string) => {
    try {
      await toggleLike(taskId)
    } catch (error) {
      Alert.alert("Error", "Failed to update like")
    }
  }

  const handleCall = (task: any) => {
    Alert.alert(
      "Contact Information",
      `Reporter: ${task.reporter.name}\nPhone: ${task.reporter.phone}\nEmail: ${task.reporter.email}`,
      [{ text: "OK" }],
    )
  }

  const handleCommentPress = (taskId: string) => {
    navigation.navigate("MaintenanceTaskDetail", { 
      taskId,
      initialTab: "comments"
    })
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshData()
    setRefreshing(false)
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headerSpacer} />
      <Header title="My Tasks" />

      <View style={styles.searchFilterRow}>
        <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
          <Ionicons name="search" size={20} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search tasks..."
            placeholderTextColor={colors.muted}
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>

        <View style={[styles.pickerContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Picker
            selectedValue={sortBy}
            onValueChange={setSortBy}
            dropdownIconColor={colors.text}
            mode="dropdown"
            style={{ color: colors.text }}
          >
            <Picker.Item label={sortBy === "date" ? "Date ▼" : "Date"} value="date" />
            <Picker.Item label={sortBy === "priority" ? "Priority ▼" : "Priority"} value="priority" />
            <Picker.Item label={sortBy === "status" ? "Status ▼" : "Status"} value="status" />
          </Picker>
                  
          <View style={styles.selectedValueContainer}>
            <Text style={[styles.selectedValueText, { color: colors.text }]}>
              {sortBy === "date" ? "Date" : sortBy === "priority" ? "Priority" : "Status"}
            </Text>
          </View>
        </View>
      </View>

      {/* Status Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "active" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("active")}
        >
          <Text style={[styles.tabText, { color: activeTab === "active" ? colors.primary : colors.muted }]}>
            ACTIVE
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "completed" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("completed")}
        >
          <Text style={[styles.tabText, { color: activeTab === "completed" ? colors.primary : colors.muted }]}>
            COMPLETED
          </Text>
        </TouchableOpacity>
      </View>

      {/* Task List */}
      <FlatList
        data={sortedTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard 
            task={item} 
            onLike={() => handleLike(item.id)} 
            onCall={() => handleCall(item)} 
            onComment={() => handleCommentPress(item.id)}
          />
        )}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons
              name={activeTab === "active" ? "clipboard-outline" : "checkmark-circle-outline"}
              size={60}
              color={colors.muted}
            />
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              {activeTab === "active" ? "You have no active tasks" : "You have no completed tasks"}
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
  headerSpacer: {
    height: Platform.OS === 'ios' ? 44 : 24,
    width: '100%',
  },
  searchFilterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 12,
  },
  searchContainer: {
    flex: 2,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    paddingVertical: 0,
  },
  pickerContainer: {
    flex: 1,
    borderRadius: 8,
    overflow: 'hidden',
    height: 40,
    justifyContent: 'center',
  },
  selectedValueContainer: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  selectedValueText: {
    fontSize: 16,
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
  listContent: {
    padding: 16,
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

export default MaintenanceMyTasksScreen