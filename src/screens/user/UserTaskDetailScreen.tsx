"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, ScrollView, Image, TextInput, TouchableOpacity, Alert, Platform } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRoute, useNavigation } from "@react-navigation/native"
import { formatDistanceToNow } from "date-fns"
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import { useData } from "../../contexts/DataContext"
import Header from "../../components/Header"
import Button from "../../components/Button"

interface User {
  id: string;
  name: string;
}

interface Comment {
  userName: string;
  date: string | Date;
  text: string;
}

interface Update {
  date: string | Date;
  text: string;
  images?: string[];
}

interface Task {
  id: string;
  title: string;
  description: string;
  location: string;
  sublocation: string;
  date: string | Date;
  reporter: User;
  status: 'open' | 'assigned' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  images: string[];
  likes: string[];
  updates: Update[];
  comments: Comment[];
}

const UserTaskDetailScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { colors, statusColors, priorityColors } = useTheme()
  const { user } = useAuth()
  const { tasks, addComment, toggleLike } = useData()

  const { taskId } = route.params as { taskId: string }
  const [task, setTask] = useState<Task | null>(null)
  const [comment, setComment] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const taskData = tasks.find((t) => t.id === taskId)
    if (taskData) {
      setTask(taskData as Task)
    }
  }, [taskId, tasks])

  const handleSubmitComment = async () => {
    if (!comment.trim()) {
      return
    }

    setIsLoading(true)
    try {
      await addComment(taskId, comment)
      setComment("")
    } catch (error) {
      Alert.alert("Error", "Failed to add comment")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLike = async () => {
    try {
      await toggleLike(taskId)
    } catch (error) {
      Alert.alert("Error", "Failed to update like")
    }
  }

  const handleCall = () => {
    Alert.alert("Contact Information", "Admin Contact:\nPhone: +91 9900091100\nEmail: aditsraj@gmail.com", [
      { text: "OK" },
    ])
  }

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title="Task Details" showBackButton />
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.muted }}>Loading...</Text>
        </View>
      </View>
    )
  }

  const isLiked = user ? task.likes.includes(user.id) : false

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headerSpacer} />
      <Header title={task.title} showBackButton />

      <ScrollView contentContainerStyle={styles.contentContainer}>
        {task.images.length > 0 ? (
          <Image source={{ uri: task.images[0] }} style={styles.image} resizeMode="cover" />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: colors.secondary }]}>
            <Ionicons name="image-outline" size={60} color={colors.muted} />
          </View>
        )}

        <View style={styles.detailsContainer}>
          <Text style={[styles.title, { color: colors.text }]}>{task.title}</Text>

          <Text style={[styles.location, { color: colors.muted }]}>
            {task.location} • {task.sublocation}
          </Text>

          <Text style={[styles.date, { color: colors.muted }]}>
            {formatDistanceToNow(new Date(task.date), { addSuffix: true })} • By {task.reporter.name}
          </Text>

          <View style={styles.badges}>
            <View style={[styles.badge, { backgroundColor: statusColors[task.status as keyof typeof statusColors].bg }]}>
              <Text style={[styles.badgeText, { color: statusColors[task.status as keyof typeof statusColors].text }]}>
                {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
              </Text>
            </View>

            <View style={[styles.badge, { backgroundColor: priorityColors[task.priority as keyof typeof priorityColors].bg, marginLeft: 8 }]}>
              <Text style={[styles.badgeText, { color: priorityColors[task.priority as keyof typeof priorityColors].text }]}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
              </Text>
            </View>
          </View>

          <Text style={[styles.description, { color: colors.text }]}>{task.description}</Text>

          {task.updates.length > 0 && (
            <View style={[styles.updatesContainer, { borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Updates</Text>
              {task.updates.map((update: Update, index: number) => (
                <View key={index} style={styles.updateItem}>
                  <View style={[styles.updateDot, { backgroundColor: colors.primary }]} />
                  <View style={styles.updateContent}>
                    <Text style={[styles.updateDate, { color: colors.muted }]}>
                      {formatDistanceToNow(new Date(update.date), { addSuffix: true })}
                    </Text>
                    <Text style={[styles.updateText, { color: colors.text }]}>{update.text}</Text>
                    {update.images && update.images.length > 0 && (
                      <View style={styles.updateImages}>
                        {update.images.map((image: string, imgIndex: number) => (
                          <Image key={imgIndex} source={{ uri: image }} style={styles.updateImage} />
                        ))}
                      </View>
                    )}
                  </View>
                </View>
              ))}
            </View>
          )}

          <View style={styles.actionsContainer}>
            <TouchableOpacity 
              style={[styles.actionButton, { borderColor: colors.border }]} 
              onPress={handleLike}
              accessibilityLabel={isLiked ? "Unlike task" : "Like task"}
            >
              <Ionicons
                name={isLiked ? "heart" : "heart-outline"}
                size={20}
                color={isLiked ? colors.error : colors.muted}
              />
              <Text style={[styles.actionText, { color: colors.muted }]}>{task.likes.length}</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionButton, { borderColor: colors.border }]} 
              onPress={handleCall}
              accessibilityLabel="Contact admin"
            >
              <Ionicons name="call-outline" size={20} color={colors.muted} />
              <Text style={[styles.actionText, { color: colors.muted }]}>Contact</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.commentsContainer}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Comments</Text>

            {task.comments.length > 0 ? (
              task.comments.map((comment: Comment, index: number) => (
                <View key={index} style={[styles.commentItem, { borderColor: colors.border }]}>
                  <Text style={[styles.commentUser, { color: colors.text }]}>{comment.userName}</Text>
                  <Text style={[styles.commentDate, { color: colors.muted }]}>
                    {formatDistanceToNow(new Date(comment.date), { addSuffix: true })}
                  </Text>
                  <Text style={[styles.commentText, { color: colors.text }]}>{comment.text}</Text>
                </View>
              ))
            ) : (
              <Text style={[styles.noComments, { color: colors.muted }]}>No comments yet</Text>
            )}

            <View style={styles.addCommentContainer}>
              <TextInput
                style={[
                  styles.commentInput,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.card,
                    color: colors.text,
                  },
                ]}
                placeholder="Add a comment..."
                placeholderTextColor={colors.muted}
                value={comment}
                onChangeText={setComment}
                multiline
                accessibilityLabel="Comment input"
              />
              <Button
                title="Submit"
                onPress={handleSubmitComment}
                loading={isLoading}
                disabled={isLoading || !comment.trim()}
                fullWidth
              />
            </View>
          </View>
        </View>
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
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  contentContainer: {
    paddingBottom: 24,
  },
  image: {
    width: "100%",
    height: 250,
  },
  imagePlaceholder: {
    width: "100%",
    height: 250,
    alignItems: "center",
    justifyContent: "center",
  },
  detailsContainer: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
  },
  location: {
    fontSize: 14,
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    marginBottom: 12,
  },
  badges: {
    flexDirection: "row",
    marginBottom: 16,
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
  description: {
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 24,
  },
  updatesContainer: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  updateItem: {
    flexDirection: "row",
    marginBottom: 12,
  },
  updateDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 6,
    marginRight: 8,
  },
  updateContent: {
    flex: 1,
  },
  updateDate: {
    fontSize: 12,
    marginBottom: 2,
  },
  updateText: {
    fontSize: 14,
  },
  updateImages: {
    flexDirection: "row",
    marginTop: 8,
  },
  updateImage: {
    width: 80,
    height: 80,
    borderRadius: 4,
    marginRight: 8,
  },
  actionsContainer: {
    flexDirection: "row",
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 12,
  },
  actionText: {
    marginLeft: 4,
    fontSize: 14,
  },
  commentsContainer: {
    marginBottom: 16,
  },
  commentItem: {
    borderBottomWidth: 1,
    paddingVertical: 12,
    marginBottom: 12,
  },
  commentUser: {
    fontWeight: "600",
    marginBottom: 4,
  },
  commentDate: {
    fontSize: 12,
    marginBottom: 8,
  },
  commentText: {
    fontSize: 14,
  },
  noComments: {
    textAlign: "center",
    marginVertical: 16,
  },
  addCommentContainer: {
    marginTop: 16,
  },
  commentInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 80,
    marginBottom: 12,
    textAlignVertical: "top",
  },
})

export default UserTaskDetailScreen