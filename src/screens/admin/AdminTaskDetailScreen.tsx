"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  RefreshControl
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRoute, useNavigation} from "@react-navigation/native"
import { Picker } from "@react-native-picker/picker"
import * as ImagePicker from "expo-image-picker"
import { formatDistanceToNow } from "date-fns"
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import { useData, type TaskStatus, type TaskPriority } from "../../contexts/DataContext"
import Header from "../../components/Header"
import Button from "../../components/Button"
import { Task } from "../../types";

interface RouteParams {
  taskId: string
}

interface TaskUpdate {
  id: string
  text: string
  date: string
  images?: string[]
}

const AdminTaskDetailScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { user } = useAuth()
  const { tasks, updateTask, refreshData, addTaskUpdate, deleteTask } = useData()

  const { taskId } = route.params as RouteParams
  const [task, setTask] = useState<any>(null)
  const [status, setStatus] = useState<TaskStatus>("open")
  const [priority, setPriority] = useState<TaskPriority>("medium")
  const [updateText, setUpdateText] = useState("")
  const [images, setImages] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const taskData = tasks.find((t) => t.id === taskId)
    if (taskData) {
      setTask(taskData)
      setStatus(taskData.status)
      setPriority(taskData.priority)
    }
  }, [taskId, tasks])

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  const handleUpdateTask = async () => {
    if (status === task.status && priority === task.priority) {
      Alert.alert("No Change", "Please make changes before updating");
      return;
    }
  
    setIsUpdating(true);
    try {
      // First update the database
      const success = await updateTask(taskId, {
        status,
        priority,
      });
  
      if (success) {
        // Only update local state after successful database update
        const updatedTask = {
          ...task,
          status,
          priority,
        };
        
        setTask(updatedTask);
        
        // Add an update log
        await addTaskUpdate(
          taskId,
          `Admin updated task: ${status !== task.status ? `Status changed to ${status}` : ""}${
            status !== task.status && priority !== task.priority ? ", " : ""
          }${priority !== task.priority ? `Priority changed to ${priority}` : ""}`,
        );
        
        // Refresh data from the server
        await refreshData();
        
        Alert.alert("Success", "Task updated successfully");
      } else {
        // If update failed, revert the status and priority
        setStatus(task.status);
        setPriority(task.priority);
        Alert.alert("Error", "Failed to update task");
      }
    } catch (error) {
      console.error("Update error:", error);
      setStatus(task.status);
      setPriority(task.priority);
      Alert.alert("Error", "Failed to update task");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleSubmitUpdate = async () => {
    if (!updateText.trim()) {
      Alert.alert("Error", "Please enter an update")
      return
    }

    setIsLoading(true)
    try {
      const success = await addTaskUpdate(taskId, updateText, images)

      if (success) {
        setUpdateText("")
        setImages([])
      }
    } catch (error) {
      Alert.alert("Error", "Failed to add update")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteTask = () => {
    Alert.alert("Confirm Delete", "Are you sure you want to delete this task? This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsDeleting(true)
          try {
            const success = await deleteTask(taskId)
            if (success) {
              navigation.goBack()
            }
          } catch (error) {
            Alert.alert("Error", "Failed to delete task")
          } finally {
            setIsDeleting(false)
          }
        },
      },
    ])
  }

  const handleImagePick = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync()

    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "Please allow access to your photo library to upload images")
      return
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    })

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImages([...images, result.assets[0].uri])
    }
  }

  const handleCameraLaunch = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync()

    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "Please allow access to your camera to take photos")
      return
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    })

    if (!result.canceled && result.assets && result.assets.length > 0) {
      setImages([...images, result.assets[0].uri])
    }
  }

  const handleRemoveImage = (index: number) => {
    const newImages = [...images]
    newImages.splice(index, 1)
    setImages(newImages)
  }

  const handleCall = () => {
    if (task && task.reporter) {
      Alert.alert(
        "Contact Information",
        `Reporter: ${task.reporter.name}
          Phone: ${task.reporter.phone}
          Email: ${task.reporter.email}`,
        [{ text: "OK" }],
      )
    }
  }

  const statusColors = {
    open: {
      bg: "rgba(59, 130, 246, 0.1)",
      text: "#3b82f6",
    },
    assigned: {
      bg: "rgba(245, 158, 11, 0.1)",
      text: "#f59e0b",
    },
    "in-progress": {
      bg: "rgba(139, 92, 246, 0.1)",
      text: "#8b5cf6",
    },
    completed: {
      bg: "rgba(34, 197, 94, 0.1)",
      text: "#22c55e",
    },
  }

  const priorityColors = {
    low: {
      bg: "rgba(34, 197, 94, 0.1)",
      text: "#22c55e",
    },
    medium: {
      bg: "rgba(245, 158, 11, 0.1)",
      text: "#f59e0b",
    },
    high: {
      bg: "rgba(239, 68, 68, 0.1)",
      text: "#ef4444",
    },
    urgent: {
      bg: "rgba(220, 38, 38, 0.1)",
      text: "#dc2626",
    },
  }

  const getStatusColor = (status: TaskStatus) => {
    return statusColors[status] || statusColors.open
  }

  const getPriorityColor = (priority: TaskPriority) => {
    return priorityColors[priority] || priorityColors.medium
  }

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <StatusBar backgroundColor={colors.background} />
        <View style={styles.statusBarPadding} />
        <Header title="Task Details" showBackButton onBackPress={() => navigation.goBack()} />
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.muted }}>Loading...</Text>
        </View>
      </View>
    )
  }
  
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.statusBarPadding} />
      <StatusBar backgroundColor={colors.background} />
      <Header title={task.title} showBackButton onBackPress={() => navigation.goBack()} />

      <ScrollView 
        style={[styles.container, { backgroundColor: colors.background }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
      >
        {task.images && task.images.length > 0 ? (
          <Image source={{ uri: task.images[0] }} style={styles.image} />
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
            <View style={[styles.badge, { backgroundColor: getStatusColor(task.status).bg }]}>
              <Text style={[styles.badgeText, { color: getStatusColor(task.status).text }]}>
                {task.status.charAt(0).toUpperCase() + task.status.slice(1)}
              </Text>
            </View>

            <View style={[styles.badge, { backgroundColor: getPriorityColor(task.priority).bg, marginLeft: 8 }]}>
              <Text style={[styles.badgeText, { color: getPriorityColor(task.priority).text }]}>
                {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority
              </Text>
            </View>
          </View>

          <Text style={[styles.description, { color: colors.text }]}>{task.description}</Text>

          <View style={styles.adminSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Admin Controls</Text>

            <View style={styles.controlRow}>
              <View style={styles.controlItem}>
                <Text style={[styles.controlLabel, { color: colors.text }]}>Status:</Text>
                <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
                  <Picker
                    selectedValue={status}
                    onValueChange={(itemValue) => setStatus(itemValue as TaskStatus)}
                    style={{ color: colors.text }}
                  >
                    <Picker.Item label="Open" value="open" />
                    <Picker.Item label="Assigned" value="assigned" />
                    <Picker.Item label="In Progress" value="in-progress" />
                    <Picker.Item label="Completed" value="completed" />
                  </Picker>
                </View>
              </View>

              <View style={styles.controlItem}>
                <Text style={[styles.controlLabel, { color: colors.text }]}>Priority:</Text>
                <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
                  <Picker
                    selectedValue={priority}
                    onValueChange={(itemValue) => setPriority(itemValue as TaskPriority)}
                    style={{ color: colors.text }}
                  >
                    <Picker.Item label="Low" value="low" />
                    <Picker.Item label="Medium" value="medium" />
                    <Picker.Item label="High" value="high" />
                    <Picker.Item label="Urgent" value="urgent" />
                  </Picker>
                </View>
              </View>
            </View>

            <View style={styles.buttonRow}>
              <Button
                title="Update Task"
                onPress={handleUpdateTask}
                loading={isUpdating}
                disabled={isUpdating}
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Delete Task"
                onPress={handleDeleteTask}
                variant="danger"
                loading={isDeleting}
                disabled={isDeleting}
                style={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          </View>

          <View style={styles.updateSection}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Add Update</Text>

            <TextInput
              style={[
                styles.updateInput,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  color: colors.text,
                },
              ]}
              placeholder="Add a status update..."
              placeholderTextColor={colors.muted}
              value={updateText}
              onChangeText={setUpdateText}
              multiline
              textAlignVertical="top"
            />

            <View style={styles.imageButtonsContainer}>
              <TouchableOpacity
                style={[styles.imageButton, { borderColor: colors.border }]}
                onPress={handleCameraLaunch}
              >
                <Ionicons name="camera-outline" size={20} color={colors.primary} />
                <Text style={[styles.imageButtonText, { color: colors.text }]}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.imageButton, { borderColor: colors.border }]} onPress={handleImagePick}>
                <Ionicons name="image-outline" size={20} color={colors.primary} />
                <Text style={[styles.imageButtonText, { color: colors.text }]}>Upload</Text>
              </TouchableOpacity>
            </View>

            {images.length > 0 && (
              <View style={styles.imagesContainer}>
                {images.map((image, index) => (
                  <View key={index} style={styles.imageContainer}>
                    <Image source={{ uri: image }} style={styles.thumbnailImage} />
                    <TouchableOpacity
                      style={[styles.removeImageButton, { backgroundColor: colors.error }]}
                      onPress={() => handleRemoveImage(index)}
                    >
                      <Ionicons name="close" size={16} color="white" />
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
            )}

            <Button
              title="Submit Update"
              onPress={handleSubmitUpdate}
              loading={isLoading}
              disabled={isLoading || !updateText.trim()}
              fullWidth
              style={styles.submitButton}
            />
          </View>

          {task.updates && task.updates.length > 0 && (
            <View style={[styles.updatesContainer, { borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Updates</Text>
              {task.updates.map((update: TaskUpdate, index: number) => (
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

          <View style={styles.contactContainer}>
            <Button title="Contact Reporter" onPress={handleCall} variant="outline" fullWidth />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    statusBarPadding: {
      paddingTop: 30,
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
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
    adminSection: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "600",
      marginBottom: 12,
    },
    controlRow: {
      flexDirection: "row",
      marginBottom: 16,
    },
    controlItem: {
      flex: 1,
      marginHorizontal: 4,
    },
    controlLabel: {
      fontSize: 14,
      fontWeight: "500",
      marginBottom: 8,
    },
    pickerContainer: {
      borderWidth: 1,
      borderRadius: 8,
      height: 50,
    },
    buttonRow: {
      flexDirection: "row",
    },
    updateSection: {
      marginBottom: 24,
    },
    updateInput: {
      borderWidth: 1,
      borderRadius: 8,
      padding: 12,
      minHeight: 100,
      marginBottom: 12,
    },
    imageButtonsContainer: {
      flexDirection: "row",
      marginBottom: 12,
    },
    imageButton: {
      flex: 1,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderRadius: 8,
      paddingVertical: 10,
      marginHorizontal: 4,
    },
    imageButtonText: {
      marginLeft: 8,
      fontSize: 14,
    },
    imagesContainer: {
      flexDirection: "row",
      flexWrap: "wrap",
      marginBottom: 12,
    },
    imageContainer: {
      width: "33.33%",
      padding: 4,
      position: "relative",
    },
    thumbnailImage: {
      width: "100%",
      height: 100,
      borderRadius: 8,
    },
    removeImageButton: {
      position: "absolute",
      top: 8,
      right: 8,
      width: 24,
      height: 24,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
    },
    submitButton: {
      marginTop: 8,
    },
    updatesContainer: {
      borderWidth: 1,
      borderRadius: 8,
      padding: 16,
      marginBottom: 24,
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
    contactContainer: {
      marginBottom: 24,
    },
  })

  export default AdminTaskDetailScreen

