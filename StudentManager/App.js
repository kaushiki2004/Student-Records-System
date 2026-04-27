// App.js — Phase 4 test
import "react-native-gesture-handler";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ScrollView, View, Text, StyleSheet, Alert } from "react-native";
import { StudentProvider, useStudents } from "./src/context/StudentContext";
import StudentCard from "./src/components/StudentCard";
import StatusBadge from "./src/components/StatusBadge";
import MetricCard from "./src/components/MetricCard";
import ValidatedInput from "./src/components/ValidatedInput";

function TestScreen() {
  const { students, analytics, loadSampleData } = useStudents();

  React.useEffect(() => {
    loadSampleData();
  }, []);

  const testStudent = students[0];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Phase 4 — Components</Text>

      <Text style={styles.section}>StatusBadge</Text>
      <View style={styles.row}>
        <StatusBadge type="Good" style={{ marginRight: 6 }} />
        <StatusBadge type="Warning" style={{ marginRight: 6 }} />
        <StatusBadge type="Probation" style={{ marginRight: 6 }} />
        <StatusBadge type="High" />
      </View>

      <Text style={styles.section}>MetricCard</Text>
      <View style={styles.row}>
        <MetricCard
          label="Total"
          value={analytics.total}
          style={{ marginRight: 8 }}
        />
        <MetricCard
          label="Avg GPA"
          value={analytics.averageGpa}
          accentColor="#4a90d9"
        />
      </View>

      <Text style={styles.section}>ValidatedInput</Text>
      <ValidatedInput
        label="Name"
        value="Test"
        onChangeText={() => {}}
        error={null}
      />
      <ValidatedInput
        label="GPA"
        value="5.0"
        onChangeText={() => {}}
        error="GPA cannot exceed 4.0."
        keyboardType="decimal-pad"
      />

      <Text style={styles.section}>StudentCard</Text>
      {testStudent && (
        <StudentCard
          student={testStudent}
          onPress={() => Alert.alert("Tapped", testStudent.name)}
          onDelete={(id) => Alert.alert("Delete", id)}
        />
      )}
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
  container: { padding: 20, paddingTop: 60 },
  title: { fontSize: 20, fontWeight: "700", marginBottom: 16 },
  section: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
    marginTop: 20,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    marginBottom: 8,
  },
});
