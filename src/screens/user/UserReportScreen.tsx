"use client"

import { useState, useEffect } from "react"
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import { useNavigation } from "@react-navigation/native"
import { type RootStackParamList } from "../../navigation/AppNavigator"
import { type NativeStackNavigationProp } from "@react-navigation/native-stack"
import { Picker } from "@react-native-picker/picker"
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import { useData, type TaskPriority, type TaskCategory } from "../../contexts/DataContext"
import Header from "../../components/Header"
import Button from "../../components/Button"

type UserReportNavigationProp = NativeStackNavigationProp<RootStackParamList, "UserReportTab">

const UserReportScreen = () => {
  const navigation = useNavigation<UserReportNavigationProp>()
  const { colors } = useTheme()
  const { user } = useAuth()
  const { buildings, createTask } = useData()
  const [issueType, setIssueType] = useState("public")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [location, setLocation] = useState("")
  const [sublocation, setSublocation] = useState("")
  const [priority, setPriority] = useState<TaskPriority>("medium")
  const [category, setCategory] = useState<TaskCategory>("general")
  const [images, setImages] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (user?.residence) {
      const userBuilding = buildings.find((b) => b.name === user.residence)
      if (userBuilding) {
        setLocation(userBuilding.id)
        if (user.unit) {
          setSublocation(user.unit)
        }
      }
    }
  }, [user, buildings])

  const units = buildings.find((b) => b.id === location)?.units || []

  const handleImagePick = async () => {
    try {
      // Request permissions (modern approach)
      const permissionResult = await ImagePicker.getMediaLibraryPermissionsAsync();
      if (!permissionResult.granted) {
        const requestResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!requestResult.granted) {
          Alert.alert("Permission Required", "Please allow access to your photo library");
          return;
        }
      }
  
      // Type-safe mediaTypes configuration
      const mediaTypes = {
        Images: "Images", // This avoids using the deprecated enum
      } as const;
  
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaType: "photo", // 'photo' | 'video' | 'all'
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });
  
      if (!result.canceled && result.assets?.length) {
        setImages(prev => [...prev, result.assets[0].uri]);
      }
    } catch (error) {
      console.error("Image picker error:", error);
      Alert.alert("Error", "Failed to select image. Please try again.");
    }
  };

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

  const handleSubmit = async () => {
    if (!title || !description || !location || !sublocation || !priority || !category) {
      Alert.alert("Error", "Please fill in all required fields")
      return
    }

    setIsLoading(true)

    try {
      const buildingName = buildings.find((b) => b.id === location)?.name || ""

      const success = await createTask({
        title,
        description,
        location: buildingName,
        sublocation,
        priority,
        category,
        images,
      })

      if (success) {
        Alert.alert("Success", "Your report has been submitted successfully", [
          { text: "OK", onPress: () => navigation.navigate("UserTasksTab") },
        ])

        setTitle("")
        setDescription("")
        setPriority("medium")
        setCategory("general")
        setImages([])
      }
    } catch (error) {
      Alert.alert("Error", "Failed to submit report. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
    <StatusBar backgroundColor={colors.background} />
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <View style={[styles.headerSpacer, { backgroundColor: colors.background }]} />
      
      <Header title="Create New Report" />
      
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Type of Issue</Text>
          <Text style={[styles.sectionDescription, { color: colors.muted }]}>
            Choose the category that most closely fits the issue you are reporting.
          </Text>

          <View style={styles.issueTypeContainer}>
            <TouchableOpacity
              style={[
                styles.issueTypeButton,
                issueType === "personal" && [
                  styles.selectedIssueType,
                  { borderColor: colors.primary, backgroundColor: colors.primaryLight },
                ],
                { borderColor: colors.border },
              ]}
              onPress={() => setIssueType("personal")}
            >
              <Text style={[styles.issueTypeText, { color: issueType === "personal" ? colors.primary : colors.text }]}>
                PERSONAL
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.issueTypeButton,
                issueType === "public" && [
                  styles.selectedIssueType,
                  { borderColor: colors.primary, backgroundColor: colors.primaryLight },
                ],
                { borderColor: colors.border },
              ]}
              onPress={() => setIssueType("public")}
            >
              <Text style={[styles.issueTypeText, { color: issueType === "public" ? colors.primary : colors.text }]}>
                PUBLIC
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.issueTypeButton,
                issueType === "urgent" && [
                  styles.selectedIssueType,
                  { borderColor: colors.primary, backgroundColor: colors.primaryLight },
                ],
                { borderColor: colors.border },
              ]}
              onPress={() => setIssueType("urgent")}
            >
              <Text style={[styles.issueTypeText, { color: issueType === "urgent" ? colors.primary : colors.text }]}>
                URGENT
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Contact Details</Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Name</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  color: colors.text,
                },
              ]}
              placeholder="Your name"
              placeholderTextColor={colors.muted}
              value={user?.name || ""}
              editable={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Email</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  color: colors.text,
                },
              ]}
              placeholder="Your email"
              placeholderTextColor={colors.muted}
              value={user?.email || ""}
              editable={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Phone</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  color: colors.text,
                },
              ]}
              placeholder="Your phone number"
              placeholderTextColor={colors.muted}
              value={user?.phone || ""}
              editable={false}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Issue Details</Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Title</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  color: colors.text,
                },
              ]}
              placeholder="Brief title of the issue"
              placeholderTextColor={colors.muted}
              value={title}
              onChangeText={setTitle}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Location</Text>
            <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <Picker
                selectedValue={location}
                onValueChange={(itemValue) => {
                  setLocation(itemValue)
                  setSublocation("") // Reset sublocation when location changes
                }}
                style={{ color: colors.text }}
              >
                <Picker.Item label="Select location" value="" />
                {buildings.map((building) => (
                  <Picker.Item key={building.id} label={building.name} value={building.id} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Unit/Area</Text>
            <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <Picker
                selectedValue={sublocation}
                onValueChange={(itemValue) => setSublocation(itemValue)}
                style={{ color: colors.text }}
                enabled={!!location}
              >
                <Picker.Item label="Select unit/area" value="" />
                {units.map((unit) => (
                  <Picker.Item key={unit} label={unit} value={unit} />
                ))}
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Category</Text>
            <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.card }]}>
              <Picker
                selectedValue={category}
                onValueChange={(itemValue) => setCategory(itemValue as TaskCategory)}
                style={{ color: colors.text }}
              >
                <Picker.Item label="Plumbing" value="plumbing" />
                <Picker.Item label="Electrical" value="electrical" />
                <Picker.Item label="HVAC" value="hvac" />
                <Picker.Item label="Internet" value="internet" />
                <Picker.Item label="Housekeeping" value="housekeeping" />
                <Picker.Item label="General" value="general" />
              </Picker>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Priority</Text>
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

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Description</Text>
            <TextInput
              style={[
                styles.textArea,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.card,
                  color: colors.text,
                },
              ]}
              placeholder="Describe the issue in detail"
              placeholderTextColor={colors.muted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Photos</Text>
            <View style={styles.imageButtonsContainer}>
              <TouchableOpacity
                style={[styles.imageButton, { borderColor: colors.border }]}
                onPress={handleCameraLaunch}
              >
                <Ionicons name="camera-outline" size={24} color={colors.primary} />
                <Text style={[styles.imageButtonText, { color: colors.text }]}>Take Photo</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.imageButton, { borderColor: colors.border }]} onPress={handleImagePick}>
                <Ionicons name="image-outline" size={24} color={colors.primary} />
                <Text style={[styles.imageButtonText, { color: colors.text }]}>Upload</Text>
              </TouchableOpacity>
            </View>

            {images.length > 0 && (
              <View style={styles.imagesContainer}>
                {images.map((image, index) => (
                  <View key={index} style={styles.imageContainer}>
                    <Image source={{ uri: image }} style={styles.image} />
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
          </View>
        </View>

        <Button
          title="Submit Report"
          onPress={handleSubmit}
          loading={isLoading}
          disabled={isLoading}
          fullWidth
          style={styles.submitButton}
        />
      </ScrollView>
    </KeyboardAvoidingView>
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
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    marginBottom: 16,
  },
  issueTypeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  issueTypeButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
    marginHorizontal: 4,
  },
  selectedIssueType: {
    borderWidth: 2,
  },
  issueTypeText: {
    fontSize: 14,
    fontWeight: "600",
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "500",
    marginBottom: 8,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderRadius: 8,
    height: 50,
    justifyContent: "center",
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingTop: 12,
    fontSize: 16,
    minHeight: 120,
  },
  imageButtonsContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  imageButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    marginHorizontal: 4,
  },
  imageButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: "500",
  },
  imagesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  imageContainer: {
    width: "33.33%",
    padding: 4,
    position: "relative",
  },
  image: {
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
    marginTop: 16,
    marginBottom: 32,
  },
})

export default UserReportScreen

