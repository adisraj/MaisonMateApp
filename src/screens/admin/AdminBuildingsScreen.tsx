"use client"

import { useState } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Alert, Modal } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useNavigation } from "@react-navigation/native"
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from "../../contexts/ThemeContext"
import { useData } from "../../contexts/DataContext"
import Header from "../../components/Header"
import Button from "../../components/Button"

type RootStackParamList = {
  AdminBuildingDetail: { buildingId: string };
};

type AdminBuildingsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'AdminBuildingDetail'>;

const AdminBuildingsScreen = () => {
  const navigation = useNavigation<AdminBuildingsScreenNavigationProp>()
  const { colors } = useTheme()
  const { buildings, createBuilding, deleteBuilding } = useData()

  const [searchTerm, setSearchTerm] = useState("")
  const [isAddModalVisible, setIsAddModalVisible] = useState(false)
  const [newBuildingName, setNewBuildingName] = useState("")
  const [newBuildingUnits, setNewBuildingUnits] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const filteredBuildings = buildings.filter((building) =>
    building.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const parseUnitRange = (input: string): string[] => {
    if (input.includes("-")) {
      const [start, end] = input.split("-").map(part => part.trim())
      const prefix = start.match(/^[^0-9]*/)?.[0] || ""
      const startNum = parseInt(start.replace(prefix, ""))
      const endNum = parseInt(end.replace(prefix, ""))
      
      if (!isNaN(startNum) && !isNaN(endNum) && startNum <= endNum) {
        const units = []
        for (let i = startNum; i <= endNum; i++) {
          units.push(`${prefix}${i}`)
        }
        return units
      }
    }
    
    return input.split(",")
      .map(unit => unit.trim())
      .filter(unit => unit)
  }

  const handleAddBuilding = async () => {
    if (!newBuildingName) {
      Alert.alert("Error", "Please enter a building name")
      return
    }

    setIsLoading(true)

    try {
      const units = parseUnitRange(newBuildingUnits)
      const success = await createBuilding(newBuildingName, units)

      if (success) {
        setIsAddModalVisible(false)
        setNewBuildingName("")
        setNewBuildingUnits("")
      }
    } catch (error) {
      Alert.alert("Error", "Failed to create building")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteBuilding = (buildingId: string, buildingName: string) => {
    Alert.alert("Confirm Delete", `Are you sure you want to delete ${buildingName}?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await deleteBuilding(buildingId)
          } catch (error) {
            Alert.alert("Error", "Failed to delete building")
          }
        },
      },
    ])
  }

  const handleBuildingPress = (buildingId: string) => {
    navigation.navigate('AdminBuildingDetail', { buildingId });
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.statusBarPadding} />
      <Header title="Buildings" showBackButton onBackPress={() => navigation.goBack()} />

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color={colors.muted} style={styles.searchIcon} />
          <TextInput
            style={[
              styles.searchInput,
              {
                backgroundColor: colors.card,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
            placeholder="Search buildings..."
            placeholderTextColor={colors.muted}
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>

        <TouchableOpacity
          style={[styles.addButton, { backgroundColor: colors.primary }]}
          onPress={() => setIsAddModalVisible(true)}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredBuildings}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.buildingCard, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => handleBuildingPress(item.id)}
          >
            <View style={styles.buildingInfo}>
              <Ionicons name="business-outline" size={24} color={colors.primary} style={styles.buildingIcon} />
              <View>
                <Text style={[styles.buildingName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.buildingUnits, { color: colors.muted }]}>{item.units.length} units</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteBuilding(item.id, item.name)}>
              <Ionicons name="trash-outline" size={20} color={colors.error} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="business-outline" size={60} color={colors.muted} />
            <Text style={[styles.emptyText, { color: colors.muted }]}>No buildings found</Text>
          </View>
        }
      />

      {/* Add Building Modal */}
      <Modal
        visible={isAddModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsAddModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Add New Building</Text>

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

            <View style={styles.inputGroup}>
              <Text style={[styles.label, { color: colors.text }]}>Units</Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    borderColor: colors.border,
                    backgroundColor: colors.background,
                    color: colors.text,
                  },
                ]}
                placeholder="e.g. #101, #102 or #101-110"
                placeholderTextColor={colors.muted}
                value={newBuildingUnits}
                onChangeText={setNewBuildingUnits}
              />
              <Text style={[styles.helperText, { color: colors.muted }]}>
                Enter comma-separated units or a range (e.g. #101-110)
              </Text>
            </View>

            <View style={styles.modalButtons}>
              <Button
                title="Cancel"
                onPress={() => setIsAddModalVisible(false)}
                variant="outline"
                style={{ flex: 1, marginRight: 8 }}
              />
              <Button
                title="Add Building"
                onPress={handleAddBuilding}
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
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    position: "relative",
  },
  searchIcon: {
    position: "absolute",
    left: 12,
    zIndex: 1,
  },
  searchInput: {
    flex: 1,
    height: 50,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 40,
    fontSize: 16,
  },
  addButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 16,
  },
  listContent: {
    padding: 16,
  },
  buildingCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  buildingInfo: {
    flexDirection: "row",
    alignItems: "center",
  },
  buildingIcon: {
    marginRight: 16,
  },
  buildingName: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 4,
  },
  buildingUnits: {
    fontSize: 14,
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

export default AdminBuildingsScreen