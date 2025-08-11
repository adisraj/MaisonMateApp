"use client"

import { useState } from "react"
import { View, Text, StyleSheet, TextInput, ScrollView, Alert, KeyboardAvoidingView, Platform } from "react-native"
import { useNavigation, useRoute } from "@react-navigation/native"
import { Picker } from "@react-native-picker/picker"
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import { useData } from "../../contexts/DataContext"
import Header from "../../components/Header"
import Button from "../../components/Button"

const AdminCreateUserScreen = () => {
  const navigation = useNavigation()
  const route = useRoute()
  const { colors } = useTheme()
  const { createUser } = useAuth()
  const { buildings } = useData()

  // Get the userType from route params or default to "user"
  const { userType = "user" } = (route.params as { userType?: string }) || {};

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [selectedUserType, setSelectedUserType] = useState(userType)
  const [department, setDepartment] = useState("")
  const [employeeId, setEmployeeId] = useState("")
  const [residence, setResidence] = useState("")
  const [unit, setUnit] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // Get units for selected residence
  const units = buildings.find((b) => b.id === residence)?.units || []

  // Set title based on user type
  const getTitle = () => {
    switch (selectedUserType) {
      case "admin":
        return "Create Admin"
      case "maintenance":
        return "Create Staff Member"
      default:
        return "Create Resident"
    }
  }

  const handleCreateUser = async () => {
    // Validate inputs
    if (!name || !email || !phone || !password || !confirmPassword) {
      Alert.alert("Error", "Please fill in all required fields")
      return
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match")
      return
    }

    if (password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters")
      return
    }

    if (selectedUserType === "user" && (!residence || !unit)) {
      Alert.alert("Error", "Please select residence and unit for resident users")
      return
    }

    if (selectedUserType === "maintenance" && !department) {
      Alert.alert("Error", "Please select a department for maintenance staff")
      return
    }

    setIsLoading(true)

    try {
      // Prepare user data based on user type
      const userData: any = {
        name,
        email,
        phone,
        userType: selectedUserType,
      }

      // Add type-specific fields
      if (selectedUserType === "user") {
        const buildingName = buildings.find((b) => b.id === residence)?.name || ""
        userData.residence = buildingName
        userData.unit = unit
      } else if (selectedUserType === "maintenance") {
        userData.department = department
        userData.employeeId = employeeId || `M-${Date.now().toString().slice(-4)}`
      }

      const success = await createUser(userData, password)

      if (success) {
        Alert.alert("Success", "User created successfully", [{ text: "OK", onPress: () => navigation.goBack() }])
      }
    } catch (error) {
      Alert.alert("Error", "Failed to create user")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.statusBarPadding} />
      <Header title={getTitle()} showBackButton onBackPress={() => navigation.goBack()} />

      <ScrollView
        style={[styles.container, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>User Information</Text>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>User Type</Text>
            <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.background }]}>
              <Picker
                selectedValue={selectedUserType}
                onValueChange={(itemValue) => setSelectedUserType(itemValue)}
                style={{ color: colors.text }}
              >
                <Picker.Item label="Resident" value="user" />
                <Picker.Item label="Maintenance Staff" value="maintenance" />
                <Picker.Item label="Administrator" value="admin" />
              </Picker>
            </View>
          </View>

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
              placeholder="Enter full name"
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
              placeholder="Enter email address"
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
              placeholder="Enter phone number"
              placeholderTextColor={colors.muted}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Password</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  color: colors.text,
                },
              ]}
              placeholder="Enter password"
              placeholderTextColor={colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>Confirm Password</Text>
            <TextInput
              style={[
                styles.input,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.background,
                  color: colors.text,
                },
              ]}
              placeholder="Confirm password"
              placeholderTextColor={colors.muted}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
            />
          </View>

          {selectedUserType === "maintenance" && (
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
                <Text style={[styles.label, { color: colors.text }]}>Employee ID (Optional)</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.background,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Enter employee ID (optional)"
                  placeholderTextColor={colors.muted}
                  value={employeeId}
                  onChangeText={setEmployeeId}
                />
              </View>
            </>
          )}

          {selectedUserType === "user" && (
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
                    <Picker.Item label="Select Residence" value="" />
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
                    <Picker.Item label="Select Unit" value="" />
                    {units.map((unitItem) => (
                      <Picker.Item key={unitItem} label={unitItem} value={unitItem} />
                    ))}
                  </Picker>
                </View>
              </View>
            </>
          )}

          <Button
            title="Create User"
            onPress={handleCreateUser}
            loading={isLoading}
            disabled={isLoading}
            fullWidth
            style={styles.createButton}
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
  createButton: {
    marginTop: 8,
  },
})

export default AdminCreateUserScreen

