"use client"

import { useState } from "react"
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import { useData } from "../../contexts/DataContext"
import Button from "../../components/Button"

type RootStackParamList = {
  AdminTabs: undefined;
  AdminDashboard: undefined;
  AdminTasks: undefined;
  AdminTaskDetail: { taskId: string };
  AdminUsers: undefined;
  AdminUserDetail: { userId: string; userType: string };
  AdminSettings: undefined;
  AdminCreateAdmin: undefined;
};

type AdminDashboardNavigationProp = NativeStackNavigationProp<RootStackParamList>

const AdminDashboardScreen = () => {
  const navigation = useNavigation<AdminDashboardNavigationProp>()
  const { colors } = useTheme()
  const { user, logout } = useAuth()
  const { tasks, refreshData, buildings, clearAllTasks } = useData()

  const [activeTab, setActiveTab] = useState("overview")

  const totalTasks = tasks.length
  const openTasks = tasks.filter((task) => task.status === "open").length
  const inProgressTasks = tasks.filter((task) => task.status === "in-progress").length
  const completedTasks = tasks.filter((task) => task.status === "completed").length
  const [refreshing, setRefreshing] = useState(false);

  const tasksByBuilding = buildings
    .map((building) => {
      const count = tasks.filter((task) => task.location === building.name).length
      return {
        id: building.id,
        name: building.name,
        count,
        percentage: totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0,
      }
    })
    .sort((a, b) => b.count - a.count)

  const categories = ["plumbing", "electrical", "hvac", "internet", "housekeeping", "general"]
  const tasksByCategory = categories
    .map((category) => {
      const count = tasks.filter((task) => task.category === category).length
      return {
        category,
        count,
        percentage: totalTasks > 0 ? Math.round((count / totalTasks) * 100) : 0,
      }
    })
    .sort((a, b) => b.count - a.count)

  const statusColors = {
    open: { bg: "#FEF3C7", text: "#92400E" },
    assigned: { bg: "#DBEAFE", text: "#1E40AF" },
    "in-progress": { bg: "#E0F2FE", text: "#0369A1" },
    completed: { bg: "#DCFCE7", text: "#166534" },
  }

  const priorityColors = {
    low: { bg: "#F3F4F6", text: "#374151" },
    medium: { bg: "#FEF3C7", text: "#92400E" },
    high: { bg: "#FEE2E2", text: "#B91C1C" },
    urgent: { bg: "#FEE2E2", text: "#7F1D1D" },
  }

  const handleSettingsPress = () => {
    navigation.navigate("AdminSettings");
  };
  
  const handleCreateAdmin = () => {
    navigation.navigate("AdminCreateAdmin");
  };

  const handleClearAllTasks = () => {
    Alert.alert("Confirm Clear All Tasks", "Are you sure you want to clear all tasks? This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear All",
        style: "destructive",
        onPress: async () => {
          try {
            const success = await clearAllTasks()
            if (success) {
              Alert.alert("Success", "All tasks have been cleared")
            }
          } catch (error) {
            Alert.alert("Error", "Failed to clear tasks")
          }
        },
      },
    ])
  }

  const handleLogout = () => {
    logout()
  }

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View>
          <Text style={styles.headerTitle}>Admin Dashboard</Text>
          <Text style={styles.headerSubtitle}>{user?.name}</Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.headerButton} onPress={handleSettingsPress}>
            <Ionicons name="settings-outline" size={24} color="white" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="clipboard-outline" size={24} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.text }]}>{totalTasks}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Total Tasks</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="time-outline" size={24} color={colors.warning} />
          <Text style={[styles.statValue, { color: colors.text }]}>{openTasks}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Open Tasks</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="construct-outline" size={24} color={colors.info} />
          <Text style={[styles.statValue, { color: colors.text }]}>{inProgressTasks}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>In Progress</Text>
        </View>

        <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="checkmark-circle-outline" size={24} color={colors.success} />
          <Text style={[styles.statValue, { color: colors.text }]}>{completedTasks}</Text>
          <Text style={[styles.statLabel, { color: colors.muted }]}>Completed</Text>
        </View>
      </View>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "overview" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("overview")}
        >
          <Text style={[styles.tabText, { color: activeTab === "overview" ? colors.primary : colors.muted }]}>
            Overview
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "tasks" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("tasks")}
        >
          <Text style={[styles.tabText, { color: activeTab === "tasks" ? colors.primary : colors.muted }]}>Tasks</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "users" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("users")}
        >
          <Text style={[styles.tabText, { color: activeTab === "users" ? colors.primary : colors.muted }]}>Users</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {activeTab === "overview" && (
          <View style={styles.overviewContent}>
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Task Distribution by Building</Text>

              {tasksByBuilding.map((building) => (
                <View key={building.id} style={styles.distributionItem}>
                  <View style={styles.distributionHeader}>
                    <Text style={[styles.distributionLabel, { color: colors.text }]}>{building.name}</Text>
                    <Text style={[styles.distributionCount, { color: colors.muted }]}>{building.count} tasks</Text>
                  </View>
                  <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.progressFill,
                        { backgroundColor: colors.primary, width: `${building.percentage}%` },
                      ]}
                    />
                  </View>
                </View>
              ))}
            </View>

            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Task Categories</Text>

              <View style={styles.categoriesContainer}>
                {tasksByCategory.map((category) => (
                  <View
                    key={category.category}
                    style={[styles.categoryCard, { backgroundColor: colors.background, borderColor: colors.border }]}
                  >
                    <Text style={[styles.categoryLabel, { color: colors.muted }]}>
                      {category.category.charAt(0).toUpperCase() + category.category.slice(1)}
                    </Text>
                    <Text style={[styles.categoryCount, { color: colors.text }]}>{category.count}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {activeTab === "tasks" && (
          <View style={styles.tasksContent}>
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent Tasks</Text>
                <TouchableOpacity onPress={() => navigation.navigate("AdminTasks")}>
                  <Text style={[styles.viewAllLink, { color: colors.primary }]}>View All</Text>
                </TouchableOpacity>
              </View>

              {tasks.slice(0, 3).map((task) => (
                <TouchableOpacity
                  key={task.id}
                  style={[styles.taskItem, { borderColor: colors.border }]}
                  onPress={() => navigation.navigate("AdminTaskDetail", { taskId: task.id })}
                >
                  <View>
                    <Text style={[styles.taskTitle, { color: colors.text }]}>{task.title}</Text>
                    <Text style={[styles.taskLocation, { color: colors.muted }]}>
                      {task.location} • {task.sublocation}
                    </Text>
                    <View style={styles.taskBadges}>
                      <View style={[styles.badge, { backgroundColor: statusColors[task.status].bg }]}>
                        <Text style={[styles.badgeText, { color: statusColors[task.status].text }]}>
                          {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.badge,
                          {
                            backgroundColor: priorityColors[task.priority].bg,
                            marginLeft: 8,
                          },
                        ]}
                      >
                        <Text style={[styles.badgeText, { color: priorityColors[task.priority].text }]}>
                          {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color={colors.muted} />
                </TouchableOpacity>
              ))}

              <Button
                title="Clear All Tasks"
                onPress={handleClearAllTasks}
                variant="danger"
                style={styles.clearButton}
              />
            </View>
          </View>
        )}

        {activeTab === "users" && (
          <View style={styles.usersContent}>
            <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>User Management</Text>
                <TouchableOpacity onPress={() => navigation.navigate("AdminUsers")}>
                  <Text style={[styles.viewAllLink, { color: colors.primary }]}>View All</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.primary }]}
                onPress={handleCreateAdmin}
              >
                <Ionicons name="person-add" size={20} color="white" />
                <Text style={styles.actionButtonText}>Create New User</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    paddingTop: 48,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "white",
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.8)",
  },
  headerButtons: {
    flexDirection: "row",
  },
  headerButton: {
    padding: 8,
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
  },
  statCard: {
    width: "48%",
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    alignItems: "center",
    margin: "1%",
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 14,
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
  content: {
    flex: 1,
  },
  overviewContent: {
    padding: 16,
  },
  tasksContent: {
    padding: 16,
  },
  usersContent: {
    padding: 16,
  },
  sectionCard: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  viewAllLink: {
    fontSize: 14,
    fontWeight: "500",
  },
  distributionItem: {
    marginBottom: 12,
  },
  distributionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  distributionLabel: {
    fontSize: 14,
  },
  distributionCount: {
    fontSize: 14,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
  },
  categoriesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  categoryCard: {
    width: "48%",
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    margin: "1%",
  },
  categoryLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  categoryCount: {
    fontSize: 20,
    fontWeight: "bold",
  },
  taskItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  taskTitle: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 4,
  },
  taskLocation: {
    fontSize: 14,
    marginBottom: 8,
  },
  taskBadges: {
    flexDirection: "row",
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 12,
    borderRadius: 8,
  },
  actionButtonText: {
    color: "white",
    fontWeight: "500",
    marginLeft: 8,
  },
  clearButton: {
    marginTop: 16,
  },
})

export default AdminDashboardScreen