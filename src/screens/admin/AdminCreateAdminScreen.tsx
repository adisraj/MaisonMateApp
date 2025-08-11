"use client"

import { useState } from "react"
import { View, Text, StyleSheet, TextInput, ScrollView, Alert, KeyboardAvoidingView, Platform } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { Picker } from "@react-native-picker/picker"
import { useTheme } from "../../contexts/ThemeContext"
import { useAuth } from "../../contexts/AuthContext"
import Header from "../../components/Header"
import Button from "../../components/Button"

type UserType = 'user' | 'maintenance' | 'admin';

const AdminCreateAdminScreen = () => {
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { createUser } = useAuth()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [userType, setUserType] = useState<UserType>('user');
  const [department, setDepartment] = useState("")
  const [residence, setResidence] = useState("")
  const [unit, setUnit] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleCreateUser = async () => {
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
      const userData = {
        name,
        email,
        phone,
        userType, // Now properly typed as UserType
        ...(userType === 'user' && { residence, unit }),
        ...(userType === 'maintenance' && { department }),
      };
  
      if (createUser) {
        const success = await createUser(userData, password);
        if (success) {
          Alert.alert("Success", "User created successfully", [
            { text: "OK", onPress: () => navigation.goBack() }
          ]);
        }
      }
    } catch (error) {
      console.error("Create user error:", error)
      Alert.alert("Error", "Failed to create user");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.statusBarPadding} />
      <Header title="Create New User" showBackButton onBackPress={() => navigation.goBack()} />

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
                selectedValue={userType}
                onValueChange={(itemValue: UserType) => setUserType(itemValue)}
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

          <View style={styles.inputGroup}>
            <Text style={[styles.label, { color: colors.text }]}>User Type</Text>
            <View style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.background }]}>
              <Picker
                selectedValue={userType}
                onValueChange={(itemValue) => setUserType(itemValue)}
                style={{ color: colors.text }}
              >
                <Picker.Item label="Resident" value="user" />
                <Picker.Item label="Maintenance Staff" value="maintenance" />
                <Picker.Item label="Administrator" value="admin" />
              </Picker>
            </View>
          </View>

          {userType === "maintenance" && (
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
                  <Picker.Item label="Plumbing" value="plumbing" />
                  <Picker.Item label="Electrical" value="electrical" />
                  <Picker.Item label="HVAC" value="hvac" />
                  <Picker.Item label="Internet" value="internet" />
                  <Picker.Item label="Housekeeping" value="housekeeping" />
                  <Picker.Item label="General" value="general" />
                </Picker>
              </View>
            </View>
          )}

          {userType === "user" && (
            <>
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Residence</Text>
                <View
                  style={[styles.pickerContainer, { borderColor: colors.border, backgroundColor: colors.background }]}
                >
                  <Picker
                    selectedValue={residence}
                    onValueChange={(itemValue) => setResidence(itemValue)}
                    style={{ color: colors.text }}
                  >
                    <Picker.Item label="Select Residence" value="" />
                    <Picker.Item label="Miller Hall" value="Miller Hall" />
                    <Picker.Item label="Johnson Hall" value="Johnson Hall" />
                    <Picker.Item label="Thompson Hall" value="Thompson Hall" />
                    <Picker.Item label="Wilson Hall" value="Wilson Hall" />
                  </Picker>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Unit</Text>
                <TextInput
                  style={[
                    styles.input,
                    {
                      borderColor: colors.border,
                      backgroundColor: colors.background,
                      color: colors.text,
                    },
                  ]}
                  placeholder="Enter unit number (e.g. #101)"
                  placeholderTextColor={colors.muted}
                  value={unit}
                  onChangeText={setUnit}
                />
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

export default AdminCreateAdminScreen

