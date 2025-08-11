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

const UserTasksScreen = () => {
  const navigation = useNavigation<any>()
  const { colors } = useTheme()
  const { user } = useAuth()
  const { tasks, toggleLike, refreshData } = useData()

  const [activeTab, setActiveTab] = useState("my-reports")
  const [sortBy, setSortBy] = useState("date")
  const [searchTerm, setSearchTerm] = useState("")
  const [refreshing, setRefreshing] = useState(false)

  const filteredTasks = tasks.filter((task) => {
    const matchesTab = activeTab === "my-reports" ? task.reporter.id === user?.id : true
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

  const handleLike = async (taskId: string) => {
    await toggleLike(taskId)
  }

  const handleCall = (task: any) => {
    Alert.alert("Contact Information", "Admin Contact:\nPhone: +91 9900091100\nEmail: aditsraj@gmail.com", [
      { text: "OK" },
    ])
  }

  const handleCommentPress = (taskId: string) => {
    navigation.navigate("UserTaskDetail", { 
      taskId,
      initialTab: "comments"
    });
  };

  const handleSettingsPress = () => {
    navigation.navigate("UserSettings")
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshData()
    setRefreshing(false)
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headerSpacer} />
      <Header title={user?.residence || "MaisonMate"} showSettingsButton onSettingsPress={handleSettingsPress} />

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

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "my-reports" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("my-reports")}
        >
          <Text style={[styles.tabText, { color: activeTab === "my-reports" ? colors.primary : colors.muted }]}>
            MY REPORTS
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === "public-reports" && [styles.activeTab, { borderColor: colors.primary }]]}
          onPress={() => setActiveTab("public-reports")}
        >
          <Text style={[styles.tabText, { color: activeTab === "public-reports" ? colors.primary : colors.muted }]}>
            PUBLIC REPORTS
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
            <Ionicons name="clipboard-outline" size={60} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.muted }]}>
              {activeTab === "my-reports" ? "You haven't reported any issues yet" : "No reports available"}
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
  picker: {
    width: '100%',
    height: '100%',
    marginLeft: Platform.OS === 'android' ? -10 : 0,
    marginRight: Platform.OS === 'android' ? -10 : 0,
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
    marginTop: 8,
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

export default UserTasksScreen