"use client"

import { useState } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, RefreshControl, Platform, ScrollView } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { useTheme } from "../../contexts/ThemeContext"
import { useData } from "../../contexts/DataContext"
import Header from "../../components/Header"
import TaskCard from "../../components/TaskCard"
import { Picker } from "@react-native-picker/picker"

const MaintenanceTasksScreen = () => {
  const navigation = useNavigation<any>()
  const { colors } = useTheme()
  const { tasks, refreshData, toggleLike } = useData()

  const [activeCategory, setActiveCategory] = useState("all")
  const [sortBy, setSortBy] = useState("priority")
  const [searchTerm, setSearchTerm] = useState("")
  const [refreshing, setRefreshing] = useState(false)

  const filteredTasks = tasks.filter((task) => {
    const matchesCategory = activeCategory === "all" || task.category === activeCategory
    const isAvailable = task.status === "open"
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesCategory && isAvailable && matchesSearch
  })

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    switch (sortBy) {
      case "date":
        return new Date(b.date).getTime() - new Date(a.date).getTime()
      case "priority":
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
        return priorityOrder[a.priority] - priorityOrder[b.priority]
      case "location":
        return a.location.localeCompare(b.location)
      default:
        return new Date(b.date).getTime() - new Date(a.date).getTime()
    }
  })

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
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshData()
    setRefreshing(false)
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headerSpacer} />
      <Header title="Available Tasks" />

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
            <Picker.Item label={sortBy === "priority" ? "Priority ▼" : "Priority"} value="priority" />
            <Picker.Item label={sortBy === "date" ? "Date ▼" : "Date"} value="date" />
            <Picker.Item label={sortBy === "location" ? "Location ▼" : "Location"} value="location" />
          </Picker>
          
          <View style={styles.selectedValueContainer}>
            <Text style={[styles.selectedValueText, { color: colors.text }]}>
              {sortBy === "priority" ? "Priority" : sortBy === "date" ? "Date" : "Location"}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.tabContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabScrollContent}
        >
          <TouchableOpacity
            style={[styles.tab, activeCategory === "all" && [styles.activeTab, { borderColor: colors.primary }]]}
            onPress={() => setActiveCategory("all")}
          >
            <Text style={[styles.tabText, { color: activeCategory === "all" ? colors.primary : colors.muted }]}>
              All
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeCategory === "plumbing" && [styles.activeTab, { borderColor: colors.primary }]]}
            onPress={() => setActiveCategory("plumbing")}
          >
            <Text style={[styles.tabText, { color: activeCategory === "plumbing" ? colors.primary : colors.muted }]}>
              Plumbing
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeCategory === "electrical" && [styles.activeTab, { borderColor: colors.primary }]]}
            onPress={() => setActiveCategory("electrical")}
          >
            <Text style={[styles.tabText, { color: activeCategory === "electrical" ? colors.primary : colors.muted }]}>
              Electrical
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeCategory === "hvac" && [styles.activeTab, { borderColor: colors.primary }]]}
            onPress={() => setActiveCategory("hvac")}
          >
            <Text style={[styles.tabText, { color: activeCategory === "hvac" ? colors.primary : colors.muted }]}>
              HVAC
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.tab, activeCategory === "general" && [styles.activeTab, { borderColor: colors.primary }]]}
            onPress={() => setActiveCategory("general")}
          >
            <Text style={[styles.tabText, { color: activeCategory === "general" ? colors.primary : colors.muted }]}>
              General
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </View>

      // Replace the existing FlatList with this:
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
              No available tasks found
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
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  tabScrollContent: {
    paddingHorizontal: 8,
  },
  tab: {
    paddingVertical: 16,
    paddingHorizontal: 16,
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

export default MaintenanceTasksScreen 