// App.js — Phase 3 test
import "react-native-gesture-handler";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";
import { StudentProvider, useStudents } from "./src/context/StudentContext";

function TestScreen() {
  const {
    students,
    analytics,
    filteredStudents,
    loadSampleData,
    clearAllData,
    isLoaded,
  } = useStudents();

  if (!isLoaded) {
    return (
      <View style={styles.container}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Phase 3 — Context Test</Text>

      <TouchableOpacity style={styles.btn} onPress={loadSampleData}>
        <Text style={styles.btnText}>Load Sample Data</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.btn, { backgroundColor: "#e55" }]}
        onPress={clearAllData}
      >
        <Text style={styles.btnText}>Clear All</Text>
      </TouchableOpacity>

      <Text style={styles.section}>Analytics</Text>
      <Text style={styles.row}>Total students: {analytics.total}</Text>
      <Text style={styles.row}>Average GPA: {analytics.averageGpa}</Text>
      <Text style={styles.row}>
        Top student: {analytics.highestGpaStudent?.name ?? "N/A"}
      </Text>
      <Text style={styles.row}>Hold count: {analytics.holdCount}</Text>
      <Text style={styles.row}>
        Standing — Good: {analytics.standingDistribution.Good} | Warning:{" "}
        {analytics.standingDistribution.Warning} | Probation:{" "}
        {analytics.standingDistribution.Probation}
      </Text>

      <Text style={styles.section}>
        Filtered list ({filteredStudents.length} students)
      </Text>
      {filteredStudents.map((s) => (
        <Text key={s.id} style={styles.row}>
          {s.name} — GPA {s.gpa} — {s._derived.standing} — Risk:{" "}
          {s._derived.riskLevel}
        </Text>
      ))}
    </ScrollView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StudentProvider>
        <TestScreen />
      </StudentProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 60 },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 16 },
  section: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 20,
    marginBottom: 6,
    color: "#444",
  },
  row: { fontSize: 13, color: "#333", marginBottom: 3 },
  btn: {
    backgroundColor: "#4a90d9",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "600" },
});
