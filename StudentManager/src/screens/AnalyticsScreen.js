// src/screens/AnalyticsScreen.js
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Animated,
  Dimensions,
} from "react-native";
import { useStudents } from "../context/StudentContext";
import MetricCard from "../components/MetricCard";

const SCREEN_WIDTH = Dimensions.get("window").width;
const BAR_CHART_WIDTH = SCREEN_WIDTH - 64;

function AnimatedSection({ children, delay = 0, style }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 400,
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

function StandingBar({ label, count, total, color, bgColor }) {
  const animWidth = useRef(new Animated.Value(0)).current;
  const pct = total > 0 ? count / total : 0;

  useEffect(() => {
    Animated.timing(animWidth, {
      toValue: pct,
      duration: 600,
      delay: 300,
      useNativeDriver: false,
    }).start();
  }, [pct]);

  const barWidth = animWidth.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.standingRow}>
      <Text style={styles.standingLabel}>{label}</Text>
      <View style={[styles.standingTrack, { backgroundColor: bgColor }]}>
        <Animated.View
          style={[
            styles.standingFill,
            { backgroundColor: color, width: barWidth },
          ]}
        />
      </View>
      <Text style={styles.standingCount}>{count}</Text>
    </View>
  );
}

function SingleBar({ gpa, major, color, barWidth, index }) {
  const animHeight = useRef(new Animated.Value(0)).current;
  const heightPct = (gpa / 4.0) * 100;

  useEffect(() => {
    Animated.timing(animHeight, {
      toValue: heightPct,
      duration: 500,
      delay: 200 + index * 80,
      useNativeDriver: false,
    }).start();
  }, [heightPct]);

  const barHeightStyle = animHeight.interpolate({
    inputRange: [0, 100],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={[styles.barColumn, { width: barWidth }]}>
      <Text style={styles.barGpaLabel}>{gpa.toFixed(2)}</Text>
      <View style={styles.barTrack}>
        <Animated.View
          style={[
            styles.barFill,
            {
              backgroundColor: color,
              width: barWidth - 4,
              height: barHeightStyle,
            },
          ]}
        />
      </View>
      <Text
        style={[styles.barMajorLabel, { width: barWidth + 10 }]}
        numberOfLines={2}
      >
        {major}
      </Text>
    </View>
  );
}

function MajorBarChart({ gpaByMajor }) {
  const majors = Object.keys(gpaByMajor).sort();
  if (majors.length === 0) return null;

  const barWidth = Math.min(
    52,
    (BAR_CHART_WIDTH - (majors.length - 1) * 10) / majors.length,
  );

  const BAR_COLORS = [
    "#4a90d9",
    "#5cb85c",
    "#f0ad4e",
    "#d9534f",
    "#9b59b6",
    "#1abc9c",
  ];

  return (
    <View style={styles.barChart}>
      <View style={styles.yAxis}>
        {[4.0, 3.0, 2.0, 1.0, 0.0].map((v) => (
          <Text key={v} style={styles.yLabel}>
            {v.toFixed(1)}
          </Text>
        ))}
      </View>
      <View style={styles.barsArea}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={[styles.gridLine, { bottom: `${(i / 4) * 100}%` }]}
          />
        ))}
        <View style={styles.barsRow}>
          {majors.map((major, idx) => (
            <SingleBar
              key={major}
              gpa={gpaByMajor[major]}
              major={major}
              color={BAR_COLORS[idx % BAR_COLORS.length]}
              barWidth={barWidth}
              index={idx}
            />
          ))}
        </View>
      </View>
    </View>
  );
}

export default function AnalyticsScreen() {
  const { analytics, students, loadSampleData } = useStudents();

  if (students.length === 0) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No data yet</Text>
          <Text style={styles.emptySub}>
            Add students or load sample data to see analytics.
          </Text>
          <TouchableOpacity style={styles.sampleBtn} onPress={loadSampleData}>
            <Text style={styles.sampleBtnText}>Load Sample Data</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const {
    total,
    averageGpa,
    highestGpaStudent,
    standingDistribution,
    holdCount,
    gpaByMajor,
  } = analytics;

  const holdPct = total > 0 ? ((holdCount / total) * 100).toFixed(0) : 0;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <AnimatedSection delay={0}>
          <View style={styles.metricRow}>
            <MetricCard
              label="Total Students"
              value={total}
              style={styles.metricCard}
            />
            <MetricCard
              label="Average GPA"
              value={averageGpa.toFixed(2)}
              accentColor="#4a90d9"
              style={styles.metricCard}
            />
          </View>
        </AnimatedSection>

        <AnimatedSection delay={80}>
          <View style={styles.metricRow}>
            <MetricCard
              label="Students with Holds"
              value={holdCount}
              subtitle={`${holdPct}% of all students`}
              accentColor={holdCount > 0 ? "#e53e3e" : "#2d6a3f"}
              style={styles.metricCard}
            />
            <MetricCard
              label="Top Student"
              value={highestGpaStudent?.gpa ?? "—"}
              subtitle={highestGpaStudent?.name ?? ""}
              accentColor="#5cb85c"
              style={styles.metricCard}
            />
          </View>
        </AnimatedSection>

        <AnimatedSection delay={160} style={styles.card}>
          <Text style={styles.cardTitle}>Standing Distribution</Text>
          <StandingBar
            label="Good"
            count={standingDistribution.Good}
            total={total}
            color="#2d6a3f"
            bgColor="#e6f4ea"
          />
          <StandingBar
            label="Warning"
            count={standingDistribution.Warning}
            total={total}
            color="#b45309"
            bgColor="#fff8e1"
          />
          <StandingBar
            label="Probation"
            count={standingDistribution.Probation}
            total={total}
            color="#b91c1c"
            bgColor="#fdecea"
          />
          <View style={styles.standingSummary}>
            {["Good", "Warning", "Probation"].map((s) => (
              <View key={s} style={styles.standingSummaryItem}>
                <Text style={styles.standingSummaryValue}>
                  {total > 0
                    ? ((standingDistribution[s] / total) * 100).toFixed(0)
                    : 0}
                  %
                </Text>
                <Text style={styles.standingSummaryLabel}>{s}</Text>
              </View>
            ))}
          </View>
        </AnimatedSection>

        <AnimatedSection delay={240} style={styles.card}>
          <Text style={styles.cardTitle}>Average GPA by Major</Text>
          <MajorBarChart gpaByMajor={gpaByMajor} />
          <View style={styles.majorTable}>
            {Object.entries(gpaByMajor)
              .sort((a, b) => b[1] - a[1])
              .map(([major, gpa]) => (
                <View key={major} style={styles.majorTableRow}>
                  <Text style={styles.majorTableName}>{major}</Text>
                  <Text
                    style={[
                      styles.majorTableGpa,
                      gpa >= 3.0
                        ? { color: "#2d6a3f" }
                        : gpa >= 2.0
                          ? { color: "#b45309" }
                          : { color: "#b91c1c" },
                    ]}
                  >
                    {gpa.toFixed(2)}
                  </Text>
                </View>
              ))}
          </View>
        </AnimatedSection>

        <AnimatedSection delay={320} style={styles.card}>
          <Text style={styles.cardTitle}>Registration Holds</Text>
          <View style={styles.holdSummaryRow}>
            <View style={styles.holdSummaryBox}>
              <Text style={[styles.holdSummaryNumber, { color: "#e53e3e" }]}>
                {holdCount}
              </Text>
              <Text style={styles.holdSummaryLabel}>With Hold</Text>
            </View>
            <View style={styles.holdDivider} />
            <View style={styles.holdSummaryBox}>
              <Text style={[styles.holdSummaryNumber, { color: "#2d6a3f" }]}>
                {total - holdCount}
              </Text>
              <Text style={styles.holdSummaryLabel}>Clear</Text>
            </View>
            <View style={styles.holdDivider} />
            <View style={styles.holdSummaryBox}>
              <Text style={styles.holdSummaryNumber}>{holdPct}%</Text>
              <Text style={styles.holdSummaryLabel}>Hold Rate</Text>
            </View>
          </View>
        </AnimatedSection>

        <AnimatedSection
          delay={400}
          style={[styles.card, { marginBottom: 32 }]}
        >
          <Text style={styles.cardTitle}>GPA Breakdown</Text>
          {[
            { label: "GPA 3.5 – 4.0 (Excellent)", min: 3.5, max: 4.01 },
            { label: "GPA 3.0 – 3.49 (Good)", min: 3.0, max: 3.5 },
            { label: "GPA 2.0 – 2.99 (Warning)", min: 2.0, max: 3.0 },
            { label: "GPA below 2.0 (Probation)", min: 0, max: 2.0 },
          ].map(({ label, min, max }) => {
            const count = students.filter((s) => {
              const g = parseFloat(s.gpa);
              return g >= min && g < max;
            }).length;
            return (
              <View key={label} style={styles.gpaBreakdownRow}>
                <Text style={styles.gpaBreakdownLabel}>{label}</Text>
                <Text style={styles.gpaBreakdownCount}>
                  {count} student{count !== 1 ? "s" : ""}
                </Text>
              </View>
            );
          })}
        </AnimatedSection>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f7f7" },
  scroll: { padding: 16 },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    color: "#999",
    textAlign: "center",
    lineHeight: 20,
  },
  sampleBtn: {
    marginTop: 20,
    backgroundColor: "#4a90d9",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 10,
  },
  sampleBtnText: { color: "#fff", fontWeight: "600", fontSize: 15 },
  metricRow: { flexDirection: "row", gap: 12, marginBottom: 12 },
  metricCard: { flex: 1 },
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
    marginBottom: 14,
  },
  standingRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    gap: 10,
  },
  standingLabel: { fontSize: 13, color: "#555", fontWeight: "500", width: 72 },
  standingTrack: { flex: 1, height: 10, borderRadius: 5, overflow: "hidden" },
  standingFill: { height: "100%", borderRadius: 5 },
  standingCount: {
    fontSize: 13,
    fontWeight: "700",
    color: "#333",
    width: 24,
    textAlign: "right",
  },
  standingSummary: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  standingSummaryItem: { alignItems: "center" },
  standingSummaryValue: { fontSize: 20, fontWeight: "700", color: "#1a1a1a" },
  standingSummaryLabel: { fontSize: 11, color: "#999", marginTop: 2 },
  barChart: { flexDirection: "row", height: 180, marginBottom: 12 },
  yAxis: {
    width: 32,
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingRight: 6,
    paddingBottom: 24,
  },
  yLabel: { fontSize: 10, color: "#bbb" },
  barsArea: { flex: 1, position: "relative" },
  gridLine: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: "#f0f0f0",
  },
  barsRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    paddingBottom: 24,
  },
  barColumn: { alignItems: "center" },
  barGpaLabel: {
    fontSize: 10,
    color: "#888",
    marginBottom: 2,
    fontWeight: "600",
  },
  barTrack: {
    flex: 1,
    justifyContent: "flex-end",
    width: "100%",
    maxHeight: 130,
  },
  barFill: { borderRadius: 4, minHeight: 4 },
  barMajorLabel: {
    fontSize: 9,
    color: "#999",
    textAlign: "center",
    marginTop: 4,
    lineHeight: 12,
  },
  majorTable: {
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
    paddingTop: 8,
  },
  majorTableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#fafafa",
  },
  majorTableName: { fontSize: 13, color: "#555" },
  majorTableGpa: { fontSize: 13, fontWeight: "700" },
  holdSummaryRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  holdSummaryBox: { alignItems: "center", flex: 1 },
  holdSummaryNumber: { fontSize: 28, fontWeight: "700", color: "#1a1a1a" },
  holdSummaryLabel: { fontSize: 12, color: "#999", marginTop: 4 },
  holdDivider: { width: 1, height: 40, backgroundColor: "#f0f0f0" },
  gpaBreakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#fafafa",
  },
  gpaBreakdownLabel: { fontSize: 13, color: "#555" },
  gpaBreakdownCount: { fontSize: 13, fontWeight: "600", color: "#333" },
});
