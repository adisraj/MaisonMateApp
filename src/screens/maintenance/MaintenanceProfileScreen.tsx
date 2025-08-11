"use client"

import { useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import { useData } from "../../contexts/DataContext"
import Header from "../../components/Header"

const MaintenanceProfileScreen = () => {
  const navigation = useNavigation<any>()
  const { colors } = useTheme()
  const { user } = useAuth()
  const { tasks } = useData()

  const [activeTab, setActiveTab] = useState("profile")

  // Calculate statistics
  const userTasks = tasks.filter((task) => task.assignee && task.assignee.id === user?.id)
  const activeTasks = userTasks.filter((task) => task.status !== "completed").length
  const completedTasks = userTasks.filter((task) => task.status === "completed").length
  const totalTasks = userTasks.length

  const averageCompletionTime = totalTasks > 0 ? "1.5 days" : "N/A"

  const satisfactionRate = "4.8/5"

  const handleSettingsPress = () => {
    navigation.navigate("MaintenanceSettings")
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headerSpacer} />
      <Header title="Profile" showSettingsButton onSettingsPress={handleSettingsPress} />

      <ScrollView contentContainerStyle={styles.contentContainer}>
        <View style={styles.profileHeader}>
          <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0) || "U"}</Text>
          </View>
          <Text style={[styles.userName, { color: colors.text }]}>{user?.name}</Text>
          <Text style={[styles.userInfo, { color: colors.muted }]}>
            {user?.department} • {user?.employeeId}
          </Text>
        </View>

        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tab, activeTab === "profile" && [styles.activeTab, { borderColor: colors.primary }]]}
            onPress={() => setActiveTab("profile")}
          >
            <Text style={[styles.tabText, { color: activeTab === "profile" ? colors.primary : colors.muted }]}>
              Profile
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeTab === "stats" && [styles.activeTab, { borderColor: colors.primary }]]}
            onPress={() => setActiveTab("stats")}
          >
            <Text style={[styles.tabText, { color: activeTab === "stats" ? colors.primary : colors.muted }]}>
              Statistics
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === "profile" ? (
          <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Information</Text>

            <View style={styles.infoGrid}>
              <View style={styles.infoItem}>
                <Text style={[styles.infoLabel, { color: colors.muted }]}>Name</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.name}</Text>
              </View>

              <View style={styles.infoItem}>
                <Text style={[styles.infoLabel, { color: colors.muted }]}>Email</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.email}</Text>
              </View>

              <View style={styles.infoItem}>
                <Text style={[styles.infoLabel, { color: colors.muted }]}>Phone</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.phone}</Text>
              </View>

              <View style={styles.infoItem}>
                <Text style={[styles.infoLabel, { color: colors.muted }]}>Department</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.department}</Text>
              </View>

              <View style={styles.infoItem}>
                <Text style={[styles.infoLabel, { color: colors.muted }]}>Employee ID</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user?.employeeId}</Text>
              </View>
            </View>
          </View>
        ) : (
          <View>
            <View style={styles.statsGrid}>
              <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="clipboard-outline" size={24} color={colors.primary} />
                <Text style={[styles.statValue, { color: colors.text }]}>{totalTasks}</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Total Tasks</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="time-outline" size={24} color={colors.warning} />
                <Text style={[styles.statValue, { color: colors.text }]}>{activeTasks}</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Active Tasks</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="checkmark-circle-outline" size={24} color={colors.success} />
                <Text style={[styles.statValue, { color: colors.text }]}>{completedTasks}</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Completed</Text>
              </View>

              <View style={[styles.statCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
                <Ionicons name="hourglass-outline" size={24} color={colors.info} />
                <Text style={[styles.statValue, { color: colors.text }]}>{averageCompletionTime}</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Avg. Completion</Text>
              </View>
            </View>

            <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Satisfaction Rating</Text>
              <View style={styles.ratingContainer}>
                <View style={styles.ratingBar}>
                  <View style={[styles.ratingFill, { backgroundColor: colors.success, width: "96%" }]} />
                </View>
                <Text style={[styles.ratingText, { color: colors.text }]}>{satisfactionRate}</Text>
              </View>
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
  headerSpacer: {
      height: Platform.OS === 'ios' ? 44 : 24,
      width: '100%',
  },
  contentContainer: {
    padding: 16,
  },
  profileHeader: {
    alignItems: "center",
    marginBottom: 24,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: "bold",
    color: "white",
  },
  userName: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 4,
  },
  userInfo: {
    fontSize: 14,
  },
  tabContainer: {
    flexDirection: "row",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontWeight: "600",
  },
  card: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  infoItem: {
    width: "50%",
    marginBottom: 16,
  },
  infoLabel: {
    fontSize: 14,
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 16,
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
    fontSize: 20,
    fontWeight: "bold",
    marginVertical: 8,
  },
  statLabel: {
    fontSize: 14,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  ratingBar: {
    flex: 1,
    height: 8,
    backgroundColor: "#e5e7eb",
    borderRadius: 4,
    marginRight: 12,
    overflow: "hidden",
  },
  ratingFill: {
    height: "100%",
    borderRadius: 4,
  },
  ratingText: {
    fontSize: 16,
    fontWeight: "600",
  },
})

export default MaintenanceProfileScreen

