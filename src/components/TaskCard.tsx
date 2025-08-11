"use client"

import React, { useState } from "react"
import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { formatDistanceToNow } from "date-fns"
import { useTheme } from "../contexts/ThemeContext"
import { useAuth } from "../contexts/AuthContext"
import { Picker } from "@react-native-picker/picker"
import type { Task, TaskStatus, TaskPriority } from "../contexts/DataContext"
import { NativeStackNavigationProp } from "@react-navigation/native-stack"

// Define navigation types for each user type
type RootStackParamList = {
  UserTaskDetail: { taskId: string; initialTab?: string };
  MaintenanceTaskDetail: { taskId: string; initialTab?: string };
  AdminTaskDetail: { taskId: string; initialTab?: string };
};

type TaskCardNavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface TaskCardProps {
  task: Task
  onLike?: () => void
  onCall?: () => void
  onPress?: () => void
  onComment?: () => void
  onComplete?: () => void
  onStatusChange?: (newStatus: TaskStatus) => void
  showCompleteButton?: boolean
  showStatusPicker?: boolean
}

const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
  onLike, 
  onCall, 
  onComment, 
  onComplete,
  onStatusChange,
  onPress,
  showCompleteButton = false,
  showStatusPicker = false
}) => {
  const navigation = useNavigation<TaskCardNavigationProp>()
  const { colors } = useTheme()
  const { user } = useAuth()
  const [selectedStatus, setSelectedStatus] = useState<TaskStatus>(task.status)

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }
    
    if (user?.userType === "user") {
      navigation.navigate("UserTaskDetail", { taskId: task.id })
    } else if (user?.userType === "maintenance") {
      navigation.navigate("MaintenanceTaskDetail", { taskId: task.id })
    } else if (user?.userType === "admin") {
      navigation.navigate("AdminTaskDetail", { taskId: task.id })
    }
  }

  const handleCommentPress = () => {
    if (onComment) {
      onComment()
    } else {
      if (user?.userType === "user") {
        navigation.navigate("UserTaskDetail", { 
          taskId: task.id,
          initialTab: "comments"
        })
      } else if (user?.userType === "maintenance") {
        navigation.navigate("MaintenanceTaskDetail", { 
          taskId: task.id,
          initialTab: "comments"
        })
      } else if (user?.userType === "admin") {
        navigation.navigate("AdminTaskDetail", { 
          taskId: task.id,
          initialTab: "comments"
        })
      }
    }
  }

  const handleLike = () => {
    if (onLike) onLike()
  }

  const handleCall = () => {
    if (onCall) onCall()
  }

  const handleComplete = () => {
    if (onComplete) onComplete()
  }

  const handleStatusChange = (status: TaskStatus) => {
    setSelectedStatus(status)
    if (onStatusChange) onStatusChange(status)
  }

  const isLiked = user ? task.likes.includes(user.id) : false

  const statusColors = {
    open: { bg: "rgba(59, 130, 246, 0.1)", text: "#3b82f6" },
    assigned: { bg: "rgba(245, 158, 11, 0.1)", text: "#f59e0b" },
    "in-progress": { bg: "rgba(139, 92, 246, 0.1)", text: "#8b5cf6" },
    completed: { bg: "rgba(34, 197, 94, 0.1)", text: "#22c55e" }
  }

  const priorityColors = {
    low: { bg: "rgba(34, 197, 94, 0.1)", text: "#22c55e" },
    medium: { bg: "rgba(245, 158, 11, 0.1)", text: "#f59e0b" },
    high: { bg: "rgba(239, 68, 68, 0.1)", text: "#ef4444" },
    urgent: { bg: "rgba(220, 38, 38, 0.1)", text: "#dc2626" }
  }

  const getStatusColor = (status: TaskStatus) => {
    return statusColors[status] || statusColors.open
  }

  const getPriorityColor = (priority: TaskPriority) => {
    return priorityColors[priority] || priorityColors.medium
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.8}>
        {task.images.length > 0 ? (
          <Image source={{ uri: task.images[0] }} style={styles.image} />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: colors.secondary }]}>
            <Ionicons name="image-outline" size={40} color={colors.muted} />
          </View>
        )}

        <View style={styles.content}>
          <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>

          <Text style={[styles.location, { color: colors.muted }]}>
            {task.location} • {task.sublocation}
          </Text>

          <Text style={[styles.date, { color: colors.muted }]}>
            {formatDistanceToNow(new Date(task.date), { addSuffix: true })} • By {task.reporter.name}
          </Text>

          <Text numberOfLines={2} style={[styles.description, { color: colors.text }]}>
            {task.description}
          </Text>

          <View style={styles.badges}>
            <View style={[
              styles.badge,
              { backgroundColor: getStatusColor(task.status).bg }
            ]}>
              <Text style={[
                styles.badgeText,
                { color: getStatusColor(task.status).text }
              ]}>
                {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
              </Text>
            </View>

            <View style={[
              styles.badge,
              {
                backgroundColor: getPriorityColor(task.priority).bg,
                marginLeft: 8,
              }
            ]}>
              <Text style={[
                styles.badgeText,
                { color: getPriorityColor(task.priority).text }
              ]}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
              </Text>
            </View>
          </View>

          {showStatusPicker && (
            <View style={styles.statusPickerContainer}>
              <Picker
                selectedValue={selectedStatus}
                onValueChange={handleStatusChange}
                style={{ color: colors.text }}
                dropdownIconColor={colors.text}
              >
                <Picker.Item label="Open" value="open" />
                <Picker.Item label="Assigned" value="assigned" />
                <Picker.Item label="In Progress" value="in-progress" />
                <Picker.Item label="Completed" value="completed" />
              </Picker>
            </View>
          )}
        </View>
      </TouchableOpacity>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity style={styles.footerButton} onPress={handleLike}>
          <Ionicons
            name={isLiked ? "heart" : "heart-outline"}
            size={20}
            color={isLiked ? colors.error : colors.muted}
          />
          <Text style={[styles.footerButtonText, { color: colors.muted }]}>
            {task.likes.length}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.footerButton} onPress={handleCommentPress}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.muted} />
          <Text style={[styles.footerButtonText, { color: colors.muted }]}>
            {task.comments.length}
          </Text>
        </TouchableOpacity>

        {showCompleteButton && (
          <TouchableOpacity style={styles.footerButton} onPress={handleComplete}>
            <Ionicons name="checkmark-done-outline" size={20} color={colors.primary} />
            <Text style={[styles.footerButtonText, { color: colors.primary }]}>
              Complete
            </Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.footerButton} onPress={handleCall}>
          <Ionicons name="call-outline" size={20} color={colors.muted} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
    overflow: "hidden",
  },
  image: {
    height: 200,
    width: "100%",
  },
  imagePlaceholder: {
    height: 200,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 4,
  },
  location: {
    fontSize: 14,
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    marginBottom: 12,
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 12,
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
  statusPickerContainer: {
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
  },
  footer: {
    flexDirection: "row",
    borderTopWidth: 1,
    padding: 8,
  },
  footerButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 8,
  },
  footerButtonText: {
    marginLeft: 4,
    fontSize: 14,
  },
})

export default TaskCard