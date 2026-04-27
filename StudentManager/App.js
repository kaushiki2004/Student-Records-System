// App.js — temporary Phase 2 test (we'll replace this in Phase 3)
import "react-native-gesture-handler";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { computeAll } from "./src/logic/derived";
import { validateStudent } from "./src/logic/validation";
import { SAMPLE_STUDENTS } from "./src/logic/sampleData";

export default function App() {
  const testStudent = SAMPLE_STUDENTS[2]; // Carla — should be Probation, High risk, has hold
  const derived = computeAll(testStudent);
  const validation = validateStudent(
    testStudent,
    SAMPLE_STUDENTS,
    testStudent.id,
  );

  return (
    <SafeAreaProvider>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Phase 2 — Logic Test</Text>

        <Text style={styles.section}>Student: {testStudent.name}</Text>
        <Text style={styles.row}>GPA: {testStudent.gpa}</Text>
        <Text style={styles.row}>Units: {testStudent.units}</Text>
        <Text style={styles.row}>Unpaid Dues: ${testStudent.unpaidDues}</Text>

        <Text style={styles.section}>Derived Values</Text>
        <Text style={styles.row}>Standing: {derived.standing}</Text>
        <Text style={styles.row}>Load: {derived.load}</Text>
        <Text style={styles.row}>Risk: {derived.riskLevel}</Text>
        <Text style={styles.row}>Has Hold: {String(derived.hold.hasHold)}</Text>
        <Text style={styles.row}>
          Hold Reasons: {derived.hold.reasons.join(", ")}
        </Text>

        <Text style={styles.section}>Validation (should pass)</Text>
        <Text style={styles.row}>isValid: {String(validation.isValid)}</Text>
      </ScrollView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 60 },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 16 },
  section: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 6,
    color: "#444",
  },
  row: { fontSize: 14, color: "#333", marginBottom: 4 },
});
