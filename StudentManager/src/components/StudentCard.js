// src/components/StudentCard.js
import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { computeAll } from "../logic/derived";
import StatusBadge from "./StatusBadge";

export default function StudentCard({ student, onPress, onDelete, style }) {
  const { standing, load, hold, riskLevel } = computeAll(student);

  return (
    <TouchableOpacity
      style={[styles.card, style]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      {/* Header row */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.name}>{student.name}</Text>
          <Text style={styles.idText}>ID: {student.studentId}</Text>
        </View>
        <StatusBadge type={riskLevel} />
      </View>

      {/* Info row */}
      <View style={styles.infoRow}>
        <InfoItem label="GPA" value={student.gpa} />
        <InfoItem label="Units" value={student.units} />
        <InfoItem label="Major" value={student.major} />
        <InfoItem label="Grad" value={student.graduationYear} />
      </View>

      {/* Status row */}
      <View style={styles.statusRow}>
        <StatusBadge type={standing} />
        <StatusBadge type={load} style={{ marginLeft: 6 }} />
        {hold.hasHold && <StatusBadge type="Hold" style={{ marginLeft: 6 }} />}
      </View>

      {/* Hold reason if applicable */}
      {hold.hasHold && (
        <View style={styles.holdBox}>
          {hold.reasons.map((reason, i) => (
            <Text key={i} style={styles.holdReason}>
              {reason}
            </Text>
          ))}
        </View>
      )}

      {/* Delete button */}
      {onDelete && (
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => onDelete(student.id)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.deleteText}>Delete</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

function InfoItem({ label, value }) {
  return (
    <View style={styles.infoItem}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ebebeb",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  headerLeft: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1a1a1a",
  },
  idText: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
    backgroundColor: "#f9f9f9",
    borderRadius: 8,
    padding: 10,
  },
  infoItem: {
    alignItems: "center",
    flex: 1,
  },
  infoLabel: {
    fontSize: 10,
    color: "#aaa",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  statusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 4,
  },
  holdBox: {
    marginTop: 8,
    backgroundColor: "#fff5f5",
    borderRadius: 8,
    padding: 8,
    borderLeftWidth: 3,
    borderLeftColor: "#e53e3e",
  },
  holdReason: {
    fontSize: 12,
    color: "#c53030",
  },
  deleteBtn: {
    marginTop: 12,
    alignSelf: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#fca5a5",
    backgroundColor: "#fff5f5",
  },
  deleteText: {
    fontSize: 12,
    color: "#e53e3e",
    fontWeight: "600",
  },
});
