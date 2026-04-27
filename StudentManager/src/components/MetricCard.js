// src/components/MetricCard.js
import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function MetricCard({
  label,
  value,
  subtitle,
  accentColor,
  style,
}) {
  return (
    <View style={[styles.card, style]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, accentColor ? { color: accentColor } : null]}>
        {value}
      </Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#f8f8f8",
    borderRadius: 12,
    padding: 16,
    flex: 1,
    minWidth: 140,
  },
  label: {
    fontSize: 12,
    color: "#888",
    fontWeight: "500",
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  value: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  subtitle: {
    fontSize: 12,
    color: "#999",
    marginTop: 4,
  },
});
