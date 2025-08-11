import { useState, useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, Image, TextInput, TouchableOpacity, Alert, KeyboardAvoidingView, Platform, RefreshControl } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRoute, useNavigation } from "@react-navigation/native";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import { formatDistanceToNow } from "date-fns";
import { useTheme } from "../../contexts/ThemeContext";
import { useAuth } from "../../contexts/AuthContext";
import { useData } from "../../contexts/DataContext";
import Header from "../../components/Header";
import Button from "../../components/Button";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, TaskStatus } from '../../types';

interface RouteParams {
  taskId: string;
}

const statusOptions: { label: string; value: TaskStatus }[] = [
  { label: "Open", value: "open" },
  { label: "Assigned", value: "assigned" },
  { label: "In Progress", value: "in-progress" },
  { label: "Completed", value: "completed" },
];

const MaintenanceTaskDetailScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { colors, statusColors } = useTheme();
  const { user } = useAuth();
  const { tasks, updateTask, addTaskUpdate, refreshData } = useData();

  const { taskId } = route.params as RouteParams;
  const [task, setTask] = useState<Task | null>(null);
  const [status, setStatus] = useState<TaskStatus>("open");
  const [updateText, setUpdateText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refreshTaskData = async () => {
    setRefreshing(true);
    try {
      const currentTasks = [...tasks];
      const taskData = currentTasks.find((t) => t.id === taskId);
      
      if (taskData) {
        setTask(taskData);
        setStatus(taskData.status);
      } else {
        const storedTasks = await AsyncStorage.getItem('tasks');
        if (storedTasks) {
          const parsedTasks: Task[] = JSON.parse(storedTasks);
          const storedTask = parsedTasks.find(t => t.id === taskId);
          if (storedTask) {
            setTask(storedTask);
            setStatus(storedTask.status);
          }
        }
      }
    } catch (error) {
      console.error("Refresh error:", error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    refreshTaskData();
    const unsubscribeFocus = navigation.addListener('focus', refreshTaskData);
    return unsubscribeFocus;
  }, [taskId, tasks]);

  const handleBackPress = () => {
    navigation.goBack();
  };

  const handleAcceptTask = async () => {
    if (!user || !task) return;
  
    setIsLoading(true);
    try {
      const success = await updateTask(taskId, {
        status: "assigned",
        assignee: { id: user.id, name: user.name },
      });
  
      if (success) {
        await refreshTaskData();
        await addTaskUpdate(taskId, "Task assigned to maintenance staff");
        Alert.alert("Success", "Task accepted successfully");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to accept task");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!task || status === task.status) return;
  
    setIsLoading(true);
    try {
      const updatedTask = { ...task, status };
      setTask(updatedTask);
      setStatus(status);
  
      const success = await updateTask(task.id, { status });
      
      if (!success) {
        setTask(task);
        setStatus(task.status);
        Alert.alert("Error", "Failed to update status");
        return;
      }
  
      await Promise.all([
        refreshData(),
        refreshTaskData()
      ]);
  
      await addTaskUpdate(task.id, `Status updated to ${status}`);
      
      Alert.alert("Success", `Status updated to ${status}`);
    } catch (error) {
      console.error("Status update error:", error);
      setTask(task);
      setStatus(task.status);
      Alert.alert("Error", "Failed to update status");
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleSubmitUpdate = async () => {
    if (!updateText.trim()) {
      Alert.alert("Error", "Please enter an update");
      return;
    }

    setIsLoading(true);
    try {
      const success = await addTaskUpdate(taskId, updateText, images);

      if (success) {
        setUpdateText("");
        setImages([]);
        await refreshTaskData();
      }
    } catch (error) {
      Alert.alert("Error", "Failed to add update");
    } finally {
      setIsLoading(false);
    }
  };

  const handleImagePick = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "Please allow access to your photo library");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const handleCameraLaunch = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert("Permission Required", "Please allow access to your camera");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setImages([...images, result.assets[0].uri]);
    }
  };

  const handleRemoveImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleCall = () => {
    if (task?.reporter) {
      Alert.alert(
        "Contact Information",
        `Reporter: ${task.reporter.name}\nPhone: ${task.reporter.phone}\nEmail: ${task.reporter.email}`,
        [{ text: "OK" }],
      );
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    return statusColors[status] || { bg: "#e5e7eb", text: "#374151" };
  };

  if (!task) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.headerSpacer} />
        <Header title="Task Details" showBackButton />
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.muted }}>Loading...</Text>
        </View>
      </View>
    );
  }

  const isAssigned = task.assignee?.id === user?.id;
  const canAccept = task.status === "open" && !task.assignee;

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={[styles.headerSpacer, { backgroundColor: colors.background }]} />
      <Header 
        title={task?.title || "Task Details"}
        showBackButton 
        onBackPress={handleBackPress}
        backgroundColor={colors.background}
      />

      <ScrollView 
        style={[styles.container, { backgroundColor: colors.background }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshTaskData}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }>
        {task.images?.[0] ? (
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
          </View>

          <Text style={[styles.description, { color: colors.text }]}>{task.description}</Text>

          {canAccept ? (
            <Button
              title="Accept Task"
              onPress={handleAcceptTask}
              loading={isLoading}
              disabled={isLoading}
              fullWidth
              style={styles.acceptButton}
            />
          ) : isAssigned ? (
            <View style={styles.updateSection}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Update Status</Text>
              
              <View style={styles.statusContainer}>
                <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
                  <Picker
                    selectedValue={status}
                    onValueChange={setStatus}
                  >
                    {statusOptions.map((option) => (
                      <Picker.Item 
                        key={option.value} 
                        label={option.label} 
                        value={option.value} 
                      />
                    ))}
                  </Picker>
                </View>

                <Button 
                  title="Update" 
                  onPress={handleUpdateStatus} 
                  size="small" 
                  style={styles.updateButton} 
                  loading={isLoading}
                  disabled={isLoading || status === task.status}
                />
              </View>

              <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 16 }]}>Add Update</Text>
              <TextInput
                style={[
                  styles.updateInput,
                  { borderColor: colors.border, backgroundColor: colors.card, color: colors.text },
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

                <TouchableOpacity
                  style={[styles.imageButton, { borderColor: colors.border }]}
                  onPress={handleImagePick}
                >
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
          ) : null}

          {task.updates?.length > 0 && (
            <View style={[styles.updatesContainer, { borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Updates</Text>
              {task.updates.map((update, index) => (
                <View key={index} style={styles.updateItem}>
                  <View style={[styles.updateDot, { backgroundColor: colors.primary }]} />
                  <View style={styles.updateContent}>
                    <Text style={[styles.updateDate, { color: colors.muted }]}>
                      {formatDistanceToNow(new Date(update.date), { addSuffix: true })}
                    </Text>
                    <Text style={[styles.updateText, { color: colors.text }]}>{update.text}</Text>
                    {update.images && update.images.length > 0 && (
                      <View style={styles.updateImages}>
                        {update.images.map((image, imgIndex) => (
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
  );
};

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
  acceptButton: {
    marginBottom: 24,
  },
  updateSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  pickerContainer: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    height: 50,
    justifyContent: "center",
    marginRight: 12,
  },
  updateButton: {
    width: 100,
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
});

export default MaintenanceTaskDetailScreen;