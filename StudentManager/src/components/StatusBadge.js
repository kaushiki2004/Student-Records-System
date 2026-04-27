// src/components/StatusBadge.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";

const CONFIGS = {
  // Academic Standing
  Good: { bg: "#e6f4ea", text: "#2d6a3f", label: "Good" },
  Warning: { bg: "#fff8e1", text: "#b45309", label: "Warning" },
  Probation: { bg: "#fdecea", text: "#b91c1c", label: "Probation" },
  Unknown: { bg: "#f1f1f1", text: "#666", label: "Unknown" },

  // Risk Level
  High: { bg: "#fdecea", text: "#b91c1c", label: "High Risk" },
  Medium: { bg: "#fff8e1", text: "#b45309", label: "Medium Risk" },
  Low: { bg: "#e6f4ea", text: "#2d6a3f", label: "Low Risk" },

  // Enrollment Load
  "Full-time": { bg: "#e8f0fe", text: "#1a56a0", label: "Full-time" },
  "Part-time": { bg: "#f0f4ff", text: "#3730a3", label: "Part-time" },
  Overload: { bg: "#fff0f9", text: "#9d174d", label: "Overload" },
  "Not Enrolled": { bg: "#f1f1f1", text: "#555", label: "Not Enrolled" },

  // Hold
  Hold: { bg: "#fdecea", text: "#b91c1c", label: "Hold Active" },
  NoHold: { bg: "#e6f4ea", text: "#2d6a3f", label: "No Hold" },
};

export default function StatusBadge({ type, style }) {
  const config = CONFIGS[type] ?? { bg: "#f1f1f1", text: "#555", label: type };

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }, style]}>
      <Text style={[styles.label, { color: config.text }]}>{config.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});
