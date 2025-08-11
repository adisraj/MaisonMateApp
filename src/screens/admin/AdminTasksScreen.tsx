"use client"

import { useState } from "react"
import { View, Text, StyleSheet, FlatList, TextInput, Alert, RefreshControl, TouchableOpacity, Modal } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { NativeStackNavigationProp } from '@react-navigation/native-stack'
import { Picker } from "@react-native-picker/picker"
import { useTheme } from "../../contexts/ThemeContext"
import { useData } from "../../contexts/DataContext"
import Header from "../../components/Header"
import TaskCard from "../../components/TaskCard"

type RootStackParamList = {
  AdminTaskDetail: { taskId: string };
};

type AdminTasksNavigationProp = NativeStackNavigationProp<RootStackParamList>;

type Reporter = {
  id: string
  name: string
  phone: string
  email: string
}

type Task = {
  id: string
  title: string
  description: string
  location: string
  status: 'open' | 'assigned' | 'in-progress' | 'completed'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  date: string
  reporter: Reporter
}

const AdminTasksScreen = () => {
  const navigation = useNavigation<AdminTasksNavigationProp>();
  const { colors } = useTheme()
  const { tasks, refreshData, toggleLike } = useData()

  const [statusFilter, setStatusFilter] = useState<'all' | 'open' | 'assigned' | 'in-progress' | 'completed'>('all')
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'low' | 'medium' | 'high' | 'urgent'>('all')
  const [sortBy, setSortBy] = useState<'date' | 'priority' | 'status'>('date')
  const [searchTerm, setSearchTerm] = useState("")
  const [refreshing, setRefreshing] = useState(false)
  const [showFiltersModal, setShowFiltersModal] = useState(false)

  const filteredTasks = tasks.filter((task) => {
    const matchesStatus = statusFilter === "all" || task.status === statusFilter
    const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter
    const matchesSearch =
      task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesStatus && matchesPriority && matchesSearch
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
    try {
      await toggleLike(taskId)
    } catch (error) {
      Alert.alert("Error", "Failed to update like")
    }
  }

  const handleCall = (task: Task) => {
    Alert.alert(
      "Contact Information",
      `Reporter: ${task.reporter.name}\nPhone: ${task.reporter.phone}\nEmail: ${task.reporter.email}`,
      [{ text: "OK" }],
    )
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    await refreshData()
    setRefreshing(false)
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.statusBarPadding} />
      <Header title="All Tasks" showBackButton onBackPress={() => navigation.goBack()} />

      {/* Combined search and filter bar */}
      <View style={styles.searchFilterContainer}>
        <View style={[styles.searchContainer, { backgroundColor: colors.card }]}>
          <Ionicons name="search" size={20} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            style={[
              styles.searchInput,
              {
                color: colors.text,
              },
            ]}
            placeholder="Search tasks..."
            placeholderTextColor={colors.muted}
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>

        <TouchableOpacity 
          style={[styles.filterButton, { backgroundColor: colors.primary }]}
          onPress={() => setShowFiltersModal(true)}
        >
          <Ionicons name="filter" size={20} color="white" />
        </TouchableOpacity>
      </View>

      {/* Tasks List */}
      <FlatList
        data={sortedTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onLike={() => handleLike(item.id)}
            onCall={() => handleCall(item)}
            onPress={() => navigation.navigate('AdminTaskDetail', { taskId: item.id })}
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
            <Text style={[styles.emptyText, { color: colors.muted }]}>No tasks found matching your filters</Text>
          </View>
        }
      />

      {/* Filters Modal */}
      <Modal
        visible={showFiltersModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFiltersModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Filter Tasks</Text>

            <View style={styles.filterSection}>
              <Text style={[styles.filterLabel, { color: colors.text }]}>Status</Text>
              <View style={[styles.pickerContainer, { borderColor: colors.border }]}>
                <Picker
                  selectedValue={statusFilter}
                  onValueChange={(itemValue) => setStatusFilter(itemValue)}
                  style={{ color: colors.text }}
                >
                  <Picker.Item label="All Statuses" value="all" />
                  <Picker.Item label="Open" value="open" />
                  <Picker.Item label="Assigned" value="assigned" />
                  <Picker.Item label="In Progress" value="in-progress" />
                  <Picker.Item label="Completed" value="completed" />
                </Picker>
              </View>
            </View>

            <View style={styles.filterSection}>
              <Text style={[styles.filterLabel, { color: colors.text }]}>Priority</Text>
              <View style={[styles.pickerContainer, { borderColor: colors.border }]}>
                <Picker
                  selectedValue={priorityFilter}
                  onValueChange={(itemValue) => setPriorityFilter(itemValue)}
                  style={{ color: colors.text }}
                >
                  <Picker.Item label="All Priorities" value="all" />
                  <Picker.Item label="Low" value="low" />
                  <Picker.Item label="Medium" value="medium" />
                  <Picker.Item label="High" value="high" />
                  <Picker.Item label="Urgent" value="urgent" />
                </Picker>
              </View>
            </View>

            <View style={styles.filterSection}>
              <Text style={[styles.filterLabel, { color: colors.text }]}>Sort By</Text>
              <View style={[styles.pickerContainer, { borderColor: colors.border }]}>
                <Picker
                  selectedValue={sortBy}
                  onValueChange={(itemValue) => setSortBy(itemValue)}
                  style={{ color: colors.text }}
                >
                  <Picker.Item label="Date" value="date" />
                  <Picker.Item label="Priority" value="priority" />
                  <Picker.Item label="Status" value="status" />
                </Picker>
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.background }]}
                onPress={() => setShowFiltersModal(false)}
              >
                <Text style={{ color: colors.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: colors.primary }]}
                onPress={() => setShowFiltersModal(false)}
              >
                <Text style={{ color: 'white' }}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  searchFilterContainer: {
    flexDirection: 'row',
    padding: 16,
    paddingBottom: 8,
    alignItems: 'center',
  },
  searchContainer: {
    flex: 1,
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
  },
  filterButton: {
    width: 40,
    height: 40,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 12,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  filterSection: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    overflow: 'hidden',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    height: 44,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
})

export default AdminTasksScreen