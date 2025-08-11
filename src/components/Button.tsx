"use client"

import type React from "react"
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, type ViewStyle, type TextStyle } from "react-native"
import { useTheme } from "../contexts/ThemeContext"

interface ButtonProps {
  title: string
  onPress: () => void
  variant?: "primary" | "secondary" | "outline" | "danger"
  size?: "small" | "medium" | "large"
  disabled?: boolean
  loading?: boolean
  style?: ViewStyle
  textStyle?: TextStyle
  fullWidth?: boolean
}

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = "primary",
  size = "medium",
  disabled = false,
  loading = false,
  style,
  textStyle,
  fullWidth = false,
}) => {
  const { colors } = useTheme()

  // Determine button styles based on variant
  const getButtonStyle = () => {
    switch (variant) {
      case "primary":
        return {
          backgroundColor: disabled ? colors.muted : colors.primary,
          borderColor: disabled ? colors.muted : colors.primary,
        }
      case "secondary":
        return {
          backgroundColor: disabled ? colors.muted : colors.secondary,
          borderColor: disabled ? colors.muted : colors.border,
        }
      case "outline":
        return {
          backgroundColor: "transparent",
          borderColor: disabled ? colors.muted : colors.primary,
        }
      case "danger":
        return {
          backgroundColor: disabled ? colors.muted : colors.error,
          borderColor: disabled ? colors.muted : colors.error,
        }
      default:
        return {
          backgroundColor: disabled ? colors.muted : colors.primary,
          borderColor: disabled ? colors.muted : colors.primary,
        }
    }
  }

  // Determine text color based on variant
  const getTextColor = () => {
    switch (variant) {
      case "primary":
        return "white"
      case "secondary":
        return colors.text
      case "outline":
        return disabled ? colors.muted : colors.primary
      case "danger":
        return "white"
      default:
        return "white"
    }
  }

  // Determine button size
  const getButtonSize = () => {
    switch (size) {
      case "small":
        return {
          paddingVertical: 6,
          paddingHorizontal: 12,
        }
      case "medium":
        return {
          paddingVertical: 10,
          paddingHorizontal: 16,
        }
      case "large":
        return {
          paddingVertical: 14,
          paddingHorizontal: 20,
        }
      default:
        return {
          paddingVertical: 10,
          paddingHorizontal: 16,
        }
    }
  }

  // Determine text size
  const getTextSize = () => {
    switch (size) {
      case "small":
        return 14
      case "medium":
        return 16
      case "large":
        return 18
      default:
        return 16
    }
  }

  return (
    <TouchableOpacity
      style={[styles.button, getButtonStyle(), getButtonSize(), fullWidth && styles.fullWidth, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <Text style={[styles.text, { color: getTextColor(), fontSize: getTextSize() }, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontWeight: "600",
  },
  fullWidth: {
    width: "100%",
  },
})

export default Button

