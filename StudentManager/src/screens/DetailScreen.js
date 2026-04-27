// src/screens/DetailScreen.js
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  SafeAreaView,
  Animated,
} from "react-native";
import { useStudents } from "../context/StudentContext";
import { computeAll } from "../logic/derived";
import StatusBadge from "../components/StatusBadge";

function AnimatedCard({ children, delay = 0, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View style={[{ opacity, transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
}

function InfoRow({ label, value, valueStyle }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, valueStyle]}>{value}</Text>
    </View>
  );
}

function HeroStat({ label, value }) {
  return (
    <View style={styles.heroStat}>
      <Text style={styles.heroStatLabel}>{label}</Text>
      <Text style={styles.heroStatValue}>{value}</Text>
    </View>
  );
}

export default function DetailScreen({ route, navigation }) {
  const { students, deleteStudent } = useStudents();
  const { studentId } = route.params;

  const student = students.find((s) => s.id === studentId);

  if (!student) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Student not found.</Text>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backLink}>Go back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const { standing, load, hold, riskLevel } = computeAll(student);

  const handleEdit = () => {
    navigation.push("AddEdit", {
      studentId: student.id,
      studentName: student.name,
    });
  };

  const handleDelete = () => {
    Alert.alert(
      "Delete Student",
      `Are you sure you want to delete ${student.name}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            deleteStudent(student.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <AnimatedCard delay={0} style={styles.heroCard}>
          <View style={styles.heroTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {student.name.trim().charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroName}>{student.name}</Text>
              <Text style={styles.heroId}>ID: {student.studentId}</Text>
              <Text style={styles.heroMajor}>{student.major}</Text>
            </View>
            <StatusBadge type={riskLevel} />
          </View>
          <View style={styles.heroStats}>
            <HeroStat label="GPA" value={student.gpa} />
            <HeroStat label="Units" value={student.units} />
            <HeroStat label="Age" value={student.age} />
            <HeroStat label="Grad" value={student.graduationYear} />
          </View>
        </AnimatedCard>

        <AnimatedCard delay={80} style={styles.card}>
          <Text style={styles.cardTitle}>Academic Standing</Text>
          <View style={styles.cardRow}>
            <StatusBadge type={standing} />
            <Text style={styles.cardDetail}>
              {standing === "Good" &&
                "GPA is 3.0 or above. No academic issues."}
              {standing === "Warning" &&
                "GPA is between 2.0 and 2.99. Improvement needed."}
              {standing === "Probation" &&
                "GPA is below 2.0. Academic probation active."}
            </Text>
          </View>
        </AnimatedCard>

        <AnimatedCard delay={160} style={styles.card}>
          <Text style={styles.cardTitle}>Enrollment Load</Text>
          <View style={styles.cardRow}>
            <StatusBadge type={load} />
            <Text style={styles.cardDetail}>
              {student.units} unit{student.units !== "1" ? "s" : ""} this
              semester
            </Text>
          </View>
        </AnimatedCard>

        <AnimatedCard delay={240} style={styles.card}>
          <Text style={styles.cardTitle}>Registration Hold</Text>
          <View style={styles.cardRow}>
            <StatusBadge type={hold.hasHold ? "Hold" : "NoHold"} />
          </View>
          {hold.hasHold ? (
            <View style={styles.holdBox}>
              <Text style={styles.holdBoxTitle}>Hold Reasons:</Text>
              {hold.reasons.map((reason, i) => (
                <Text key={i} style={styles.holdReason}>
                  • {reason}
                </Text>
              ))}
            </View>
          ) : (
            <Text style={styles.cardDetail}>
              No holds. Registration is clear.
            </Text>
          )}
        </AnimatedCard>

        <AnimatedCard delay={320} style={styles.card}>
          <Text style={styles.cardTitle}>Risk Level</Text>
          <View style={styles.cardRow}>
            <StatusBadge type={riskLevel} />
            <Text style={styles.cardDetail}>
              {riskLevel === "High" &&
                "Hold active and GPA below 2.0. Immediate attention needed."}
              {riskLevel === "Medium" &&
                "Hold active or GPA between 2.0–2.5. Monitor closely."}
              {riskLevel === "Low" &&
                "No active holds and GPA above 2.5. Good standing."}
            </Text>
          </View>
        </AnimatedCard>

        <AnimatedCard delay={400} style={styles.card}>
          <Text style={styles.cardTitle}>Financial</Text>
          <InfoRow
            label="Unpaid Dues"
            value={`$${parseFloat(student.unpaidDues).toFixed(2)}`}
            valueStyle={
              parseFloat(student.unpaidDues) > 0
                ? { color: "#e53e3e", fontWeight: "700" }
                : { color: "#2d6a3f", fontWeight: "700" }
            }
          />
        </AnimatedCard>

        <AnimatedCard delay={480} style={styles.actionRow}>
          <TouchableOpacity style={styles.editBtn} onPress={handleEdit}>
            <Text style={styles.editBtnText}>Edit Student</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteBtnText}>Delete</Text>
          </TouchableOpacity>
        </AnimatedCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f7f7" },
  scroll: { padding: 16, paddingBottom: 40 },
  heroCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ebebeb",
  },
  heroTop: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    marginBottom: 16,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#e8f0fe",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontSize: 22, fontWeight: "700", color: "#4a90d9" },
  heroName: { fontSize: 18, fontWeight: "700", color: "#1a1a1a" },
  heroId: { fontSize: 12, color: "#999", marginTop: 2 },
  heroMajor: { fontSize: 13, color: "#666", marginTop: 2 },
  heroStats: {
    flexDirection: "row",
    backgroundColor: "#f7f7f7",
    borderRadius: 10,
    padding: 12,
    justifyContent: "space-between",
  },
  heroStat: { alignItems: "center", flex: 1 },
  heroStatLabel: {
    fontSize: 10,
    color: "#aaa",
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.4,
    marginBottom: 4,
  },
  heroStatValue: { fontSize: 16, fontWeight: "700", color: "#1a1a1a" },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#ebebeb",
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#999",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  cardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
  },
  cardDetail: { fontSize: 13, color: "#666", flex: 1, lineHeight: 18 },
  holdBox: {
    marginTop: 10,
    backgroundColor: "#fff5f5",
    borderRadius: 8,
    padding: 10,
    borderLeftWidth: 3,
    borderLeftColor: "#e53e3e",
  },
  holdBoxTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#c53030",
    marginBottom: 4,
  },
  holdReason: { fontSize: 13, color: "#c53030", lineHeight: 20 },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 6,
  },
  infoLabel: { fontSize: 14, color: "#666" },
  infoValue: { fontSize: 14, color: "#1a1a1a" },
  actionRow: { flexDirection: "row", gap: 12, marginTop: 8 },
  editBtn: {
    flex: 2,
    backgroundColor: "#4a90d9",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  editBtnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  deleteBtn: {
    flex: 1,
    backgroundColor: "#fff5f5",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#fca5a5",
  },
  deleteBtnText: { color: "#e53e3e", fontWeight: "600", fontSize: 15 },
  notFound: { flex: 1, alignItems: "center", justifyContent: "center" },
  notFoundText: { fontSize: 16, color: "#999" },
  backLink: { fontSize: 15, color: "#4a90d9", marginTop: 12 },
});
