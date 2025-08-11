"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, TextInput, ScrollView, Alert, KeyboardAvoidingView, Platform, StatusBar } from "react-native"
import { useRoute, useNavigation } from "@react-navigation/native"
import { Picker } from "@react-native-picker/picker"
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import { useData } from "../../contexts/DataContext"
import Header from "../../components/Header"
import Button from "../../components/Button"

const AdminUserDetailScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { getUserById, updateUser, deleteUser } = useAuth()
  const { buildings } = useData()

  const { userId, userType } = route.params as { userId: string; userType: string }

  const [userData, setUserData] = useState<any>(null)
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [residence, setResidence] = useState("")
  const [unit, setUnit] = useState("")
  const [department, setDepartment] = useState("")
  const [employeeId, setEmployeeId] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  // Get units for selected residence
  const units = buildings.find((b) => b.id === residence)?.units || []

  // Load user data
  useEffect(() => {
    const loadUserData = async () => {
      try {
        const user = await getUserById(userId)
        if (user) {
          setUserData(user)
          setName(user.name || "")
          setEmail(user.email || "")
          setPhone(user.phone || "")

          if (user.userType === "user" && user.residence) {
            // Find building ID by name
            const building = buildings.find((b) => b.name === user.residence)
            if (building) {
              setResidence(building.id)
            }
            setUnit(user.unit || "")
          } else if (user.userType === "maintenance") {
            setDepartment(user.department || "")
            setEmployeeId(user.employeeId || "")
          }
        }
      } catch (error) {
        console.error("Error loading user data:", error)
        Alert.alert("Error", "Failed to load user data")
      }
    }

    loadUserData()
  }, [userId, getUserById, buildings])

  const handleUpdateUser = async () => {
    if (!name || !email || !phone) {
      Alert.alert("Error", "Please fill in all required fields")
      return
    }

    if (userType === "user" && (!residence || !unit)) {
      Alert.alert("Error", "Please select residence and unit for resident users")
      return
    }

    if (userType === "maintenance" && !department) {
      Alert.alert("Error", "Please select a department for maintenance staff")
      return
    }

    setIsLoading(true)

    try {
      // Prepare update data based on user type
      const updateData: any = {
        name,
        email,
        phone,
      }

      // Add type-specific fields
      if (userType === "user") {
        const buildingName = buildings.find((b) => b.id === residence)?.name || ""
        updateData.residence = buildingName
        updateData.unit = unit
      } else if (userType === "maintenance") {
        updateData.department = department
        updateData.employeeId = employeeId
      }

      // Update user
      const success = await updateUser({ ...userData, ...updateData })

      if (success) {
        Alert.alert("Success", "User updated successfully")
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update user")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteUser = () => {
    Alert.alert("Confirm Delete", "Are you sure you want to delete this user? This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsDeleting(true)
          try {
            const success = await deleteUser(userId)
            if (success) {
              Alert.alert("Success", "User deleted successfully", [{ text: "OK", onPress: () => navigation.goBack() }])
            }
          } catch (error) {
            Alert.alert("Error", "Failed to delete user")
          } finally {
            setIsDeleting(false)
          }
        },
      },
    ])
  }

  if (!userData) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.statusBarPadding} />
        <Header title="User Details" showBackButton onBackPress={() => navigation.goBack()} />
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.muted }}>Loading...</Text>
        </View>
      </View>
    )
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <StatusBar backgroundColor={colors.background} />
      <View style={styles.statusBarPadding} />
      <Header title="User Details" showBackButton onBackPress={() => navigation.goBack()} />

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>User Information</Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Name</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  color: colors.text,
                },
              ]}
              placeholder="User name"
              placeholderTextColor={colors.muted}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Email</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  color: colors.text,
                },
              ]}
              placeholder="User email"
              placeholderTextColor={colors.muted}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Phone</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  color: colors.text,
                },
              ]}
              placeholder="User phone number"
              placeholderTextColor={colors.muted}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>User Type</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  color: colors.text,
                },
              ]}
              value={
                userType === "user" ? "Resident" : userType === "maintenance" ? "Maintenance Staff" : "Administrator"
              }
              editable={false}
            />
          </View>

          {userType === "user" && (
            <>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Residence</Text>
                <View
                  style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.background }]}
                >
                  <Picker
                    selectedValue={residence}
                    onValueChange={(itemValue) => {
                      setResidence(itemValue)
                      setUnit("") // Reset unit when residence changes
                    }}
                    style={{ color: colors.text }}
                  >
                    <Picker.Item label="Select residence" value="" />
                    {buildings.map((building) => (
                      <Picker.Item key={building.id} label={building.name} value={building.id} />
                    ))}
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Unit</Text>
                <View
                  style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.background }]}
                >
                  <Picker
                    selectedValue={unit}
                    onValueChange={(itemValue) => setUnit(itemValue)}
                    style={{ color: colors.text }}
                    enabled={!!residence}
                  >
                    <Picker.Item label="Select unit" value="" />
                    {units.map((unitItem) => (
                      <Picker.Item key={unitItem} label={unitItem} value={unitItem} />
                    ))}
                  </Picker>
                </View>
              </View>
            </>
          )}

          {userType === "maintenance" && (
            <>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Department</Text>
                <View
                  style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.background }]}
                >
                  <Picker
                    selectedValue={department}
                    onValueChange={(itemValue) => setDepartment(itemValue)}
                    style={{ color: colors.text }}
                  >
                    <Picker.Item label="Select Department" value="" />
                    <Picker.Item label="Plumbing" value="Plumbing" />
                    <Picker.Item label="Electrical" value="Electrical" />
                    <Picker.Item label="HVAC" value="HVAC" />
                    <Picker.Item label="Internet" value="Internet" />
                    <Picker.Item label="Housekeeping" value="Housekeeping" />
                    <Picker.Item label="General" value="General" />
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Employee ID</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.background,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Employee ID"
                  placeholderTextColor={colors.muted}
                  value={employeeId}
                  onChangeText={setEmployeeId}
                />
              </View>
            </>
          )}

          <Button
            title="Update User"
            onPress={handleUpdateUser}
            loading={isLoading}
            disabled={isLoading}
            fullWidth
            style={styles.updateButton}
          />

          <Button
            title="Delete User"
            onPress={handleDeleteUser}
            variant="danger"
            loading={isDeleting}
            disabled={isDeleting}
            fullWidth
            style={styles.deleteButton}
          />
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
  contentContainer: {
    padding: 16,
  },
  section: {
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
  },
  updateButton: {
    marginBottom: 16,
  },
  deleteButton: {
    marginBottom: 8,
  },
})

export default AdminUserDetailScreen

