// src/screens/RiskScreen.js — temporary placeholder
import React from "react";
import { View, Text, StyleSheet } from "react-native";

export default function RiskScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>Risk & Holds Screen</Text>
      <Text style={styles.sub}>Coming in Phase 8</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f7f7f7",
  },
  text: { fontSize: 20, fontWeight: "700", color: "#333" },
  sub: { fontSize: 14, color: "#999", marginTop: 6 },
});
