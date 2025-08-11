"use client"

import { useState, useEffect } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Modal } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRoute, useNavigation } from "@react-navigation/native"
import { useTheme } from "../../contexts/ThemeContext"
import { useData } from "../../contexts/DataContext"
import Header from "../../components/Header"
import Button from "../../components/Button"

const AdminBuildingDetailScreen = () => {
  const route = useRoute()
  const navigation = useNavigation()
  const { colors } = useTheme()
  const { buildings, updateBuilding, addUnitToBuilding, removeUnitFromBuilding } = useData()

  const { buildingId } = route.params as { buildingId: string }

  const [building, setBuilding] = useState<any>(null)
  const [isEditNameModalVisible, setIsEditNameModalVisible] = useState(false)
  const [isAddUnitModalVisible, setIsAddUnitModalVisible] = useState(false)
  const [newBuildingName, setNewBuildingName] = useState("")
  const [newUnit, setNewUnit] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  // Load building data
  useEffect(() => {
    const buildingData = buildings.find((b) => b.id === buildingId)
    if (buildingData) {
      setBuilding(buildingData)
      setNewBuildingName(buildingData.name)
    }
  }, [buildingId, buildings])

  const handleUpdateName = async () => {
    if (!newBuildingName) {
      Alert.alert("Error", "Please enter a building name")
      return
    }

    setIsLoading(true)

    try {
      const success = await updateBuilding(buildingId, newBuildingName, building.units)

      if (success) {
        setIsEditNameModalVisible(false)
      }
    } catch (error) {
      Alert.alert("Error", "Failed to update building name")
    } finally {
      setIsLoading(false)
    }
  }

  // Parse unit range notation (e.g., "101-110")
  const parseUnitRange = (input: string): string[] => {
    // Check if input contains a range (e.g., "101-110")
    if (input.includes("-")) {
      const [start, end] = input.split("-").map((part) => part.trim())

      // Try to parse as numbers
      const startNum = Number.parseInt(start, 10)
      const endNum = Number.parseInt(end, 10)

      // If both are valid numbers, generate the range
      if (!isNaN(startNum) && !isNaN(endNum) && startNum <= endNum) {
        const prefix = (start as string).match(/^[^0-9]*/)![0];
        const units = []

        for (let i = startNum; i <= endNum; i++) {
          units.push(`${prefix}${i}`)
        }

        return units
      }
    }

    // If not a range or invalid range, return as a single unit
    return [input.trim()]
  }

  const handleAddUnit = async () => {
    if (!newUnit) {
      Alert.alert("Error", "Please enter a unit number")
      return
    }

    setIsLoading(true)

    try {
      const units = parseUnitRange(newUnit)
      let allSuccess = true

      for (const unit of units) {
        // Check if unit already exists
        if (building.units.includes(unit)) {
          continue // Skip existing units
        }

        const success = await addUnitToBuilding(buildingId, unit)
        if (!success) {
          allSuccess = false
        }
      }

      if (allSuccess) {
        setIsAddUnitModalVisible(false)
        setNewUnit("")
        Alert.alert("Success", "Units added successfully")
      } else {
        Alert.alert("Warning", "Some units could not be added")
      }
    } catch (error) {
      Alert.alert("Error", "Failed to add units")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteUnit = (unit: string) => {
    Alert.alert("Confirm Delete", `Are you sure you want to delete unit ${unit}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await removeUnitFromBuilding(buildingId, unit)
          } catch (error) {
            Alert.alert("Error", "Failed to delete unit")
          }
        },
      },
    ])
  }

  if (!building) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.statusBarPadding} />
        <Header title="Building Details" showBackButton onBackPress={() => navigation.goBack()} />
        <View style={styles.loadingContainer}>
          <Text style={{ color: colors.muted }}>Loading...</Text>
        </View>
      </View>
    )
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.statusBarPadding} />
      <Header title="Building Details" showBackButton onBackPress={() => navigation.goBack()} />

      <View style={styles.buildingHeader}>
        <View>
          <Text style={[styles.buildingName, { color: colors.text }]}>{building.name}</Text>
          <Text style={[styles.buildingUnits, { color: colors.muted }]}>{building.units.length} units</Text>
        </View>

        <TouchableOpacity
          style={[styles.editButton, { backgroundColor: colors.primary }]}
          onPress={() => setIsEditNameModalVisible(true)}
        >
          <Ionicons name="pencil" size={20} color="white" />
        </TouchableOpacity>
      </View>

      <View style={styles.unitsHeader}>
        <Text style={[styles.unitsTitle, { color: colors.text }]}>Units</Text>
        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => setIsAddUnitModalVisible(true)}
        >
          <Ionicons name="add" size={20} color="white" />
          <Text style={styles.addButtonText}>Add Unit</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={building.units}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <View style={[styles.unitCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.unitText, { color: colors.text }]}>{item}</Text>
            <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteUnit(item)}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="home-outline" size={60} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.muted }]}>No units added yet</Text>
          </View>
        }
      />

      {/* Edit Name Modal */}
      <Modal
        visible={isEditNameModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsEditNameModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Edit Building Name</Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Building Name</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.background,
                    color: colors.text,
                  },
                ]}
                placeholder="Enter building name"
                placeholderTextColor={colors.muted}
                value={newBuildingName}
                onChangeText={setNewBuildingName}
              />
            </View>

            <View style={styles.modalButtons}>
              <Button
                title="Cancel"
                onPress={() => setIsEditNameModalVisible(false)}
                variant="outline"
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Update"
                onPress={handleUpdateName}
                loading={isLoading}
                disabled={isLoading}
                style={{ flex: 1, marginLeft: 8 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Unit Modal */}
      <Modal
        visible={isAddUnitModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsAddUnitModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add New Unit</Text>

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Unit Number</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.background,
                    color: colors.text,
                  },
                ]}
                placeholder="e.g. #101 or #101-110"
                placeholderTextColor={colors.muted}
                value={newUnit}
                onChangeText={setNewUnit}
              />
              <Text style={[styles.helperText, { color: colors.muted }]}>
                You can enter a range like "101-110" to add multiple units at once
              </Text>
            </View>

            <View style={styles.modalButtons}>
              <Button
                title="Cancel"
                onPress={() => setIsAddUnitModalVisible(false)}
                variant="outline"
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Add Unit"
                onPress={handleAddUnit}
                loading={isLoading}
                disabled={isLoading}
                style={{ flex: 1, marginLeft: 8 }}
              />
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
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  buildingHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },
  buildingName: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
  },
  buildingUnits: {
    fontSize: 16,
  },
  editButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  unitsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
  },
  unitsTitle: {
    fontSize: 18,
    fontWeight: "600",
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addButtonText: {
    color: "white",
    marginLeft: 4,
    fontWeight: "500",
  },
  listContent: {
    padding: 16,
    paddingTop: 0,
  },
  unitCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  unitText: {
    fontSize: 16,
    fontWeight: "500",
  },
  deleteButton: {
    padding: 8,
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
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  modalContent: {
    width: "100%",
    borderRadius: 8,
    padding: 24,
  },
  modalTitle: {
    fontSize: 20,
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
  helperText: {
    fontSize: 12,
    marginTop: 4,
  },
  modalButtons: {
    flexDirection: "row",
    marginTop: 16,
  },
})

export default AdminBuildingDetailScreen

