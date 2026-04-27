// src/screens/ListScreen.js
import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Modal,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { useStudents } from "../context/StudentContext";
import StudentCard from "../components/StudentCard";

const SORT_OPTIONS = [
  { key: "name", label: "Name" },
  { key: "gpa", label: "GPA" },
  { key: "units", label: "Units" },
  { key: "graduationYear", label: "Grad Year" },
  { key: "riskLevel", label: "Risk Level" },
];

const STANDING_OPTIONS = ["All", "Good", "Warning", "Probation"];
const HOLD_OPTIONS = ["All", "Hold", "No Hold"];

export default function ListScreen({ navigation }) {
  const {
    filteredStudents,
    searchQuery,
    sortKey,
    sortOrder,
    filterStanding,
    filterHold,
    filterMajor,
    allMajors,
    setSearch,
    setSort,
    setFilterStanding,
    setFilterHold,
    setFilterMajor,
    resetFilters,
    deleteStudent,
    loadSampleData,
    clearAllData,
    students,
  } = useStudents();

  const [filterModalVisible, setFilterModalVisible] = useState(false);

  // ── Navigation helpers ──────────────────────────────────────────────────────
  const goToDetail = useCallback(
    (student) => {
      navigation.push("Detail", {
        studentId: student.id,
        studentName: student.name,
      });
    },
    [navigation],
  );

  const goToAdd = useCallback(() => {
    navigation.push("AddEdit", {});
  }, [navigation]);

  // ── Delete with confirmation ────────────────────────────────────────────────
  const handleDelete = useCallback(
    (id) => {
      Alert.alert(
        "Delete Student",
        "Are you sure you want to delete this student? This cannot be undone.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => deleteStudent(id),
          },
        ],
      );
    },
    [deleteStudent],
  );

  // ── Sort toggle ─────────────────────────────────────────────────────────────
  const handleSortPress = useCallback(
    (key) => {
      if (sortKey === key) {
        setSort(key, sortOrder === "asc" ? "desc" : "asc");
      } else {
        setSort(key, "asc");
      }
    },
    [sortKey, sortOrder, setSort],
  );

  // ── Active filter count (for badge) ────────────────────────────────────────
  const activeFilterCount = [
    filterStanding !== "All",
    filterHold !== "All",
    filterMajor !== "All",
  ].filter(Boolean).length;

  // ── Empty state ─────────────────────────────────────────────────────────────
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>
        {students.length === 0 ? "No students yet" : "No results found"}
      </Text>
      <Text style={styles.emptySubtitle}>
        {students.length === 0
          ? "Add a student or load sample data to get started."
          : "Try adjusting your search or filters."}
      </Text>
      {students.length === 0 && (
        <TouchableOpacity style={styles.sampleBtn} onPress={loadSampleData}>
          <Text style={styles.sampleBtnText}>Load Sample Data</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  // ── List item ───────────────────────────────────────────────────────────────
  const renderItem = useCallback(
    ({ item }) => (
      <StudentCard
        student={item}
        onPress={() => goToDetail(item)}
        onDelete={handleDelete}
      />
    ),
    [goToDetail, handleDelete],
  );

  return (
    <SafeAreaView style={styles.safe}>
      {/* ── Search bar ── */}
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, ID, or major..."
          placeholderTextColor="#bbb"
          value={searchQuery}
          onChangeText={setSearch}
          clearButtonMode="while-editing"
          autoCorrect={false}
        />
        <TouchableOpacity
          style={[
            styles.filterBtn,
            activeFilterCount > 0 && styles.filterBtnActive,
          ]}
          onPress={() => setFilterModalVisible(true)}
        >
          <Text
            style={[
              styles.filterBtnText,
              activeFilterCount > 0 && styles.filterBtnTextActive,
            ]}
          >
            Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Sort pills ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.sortRow}
      >
        {SORT_OPTIONS.map((opt) => {
          const active = sortKey === opt.key;
          return (
            <TouchableOpacity
              key={opt.key}
              style={[styles.sortPill, active && styles.sortPillActive]}
              onPress={() => handleSortPress(opt.key)}
            >
              <Text
                style={[
                  styles.sortPillText,
                  active && styles.sortPillTextActive,
                ]}
              >
                {opt.label}
                {active ? (sortOrder === "asc" ? "  ↑" : "  ↓") : ""}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* ── Results count ── */}
      <View style={styles.resultRow}>
        <Text style={styles.resultCount}>
          {filteredStudents.length} student
          {filteredStudents.length !== 1 ? "s" : ""}
        </Text>
        {activeFilterCount > 0 && (
          <TouchableOpacity onPress={resetFilters}>
            <Text style={styles.clearFilters}>Clear filters</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* ── Student list ── */}
      <FlatList
        data={filteredStudents}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />

      {/* ── Add button ── */}
      <TouchableOpacity style={styles.fab} onPress={goToAdd}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* ── Data management row ── */}
      <View style={styles.dataRow}>
        <TouchableOpacity
          style={styles.dataBtn}
          onPress={() =>
            Alert.alert(
              "Load Sample Data",
              "This will replace all current data.",
              [
                { text: "Cancel", style: "cancel" },
                { text: "Load", onPress: loadSampleData },
              ],
            )
          }
        >
          <Text style={styles.dataBtnText}>Load Samples</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.dataBtn, styles.dataBtnDanger]}
          onPress={() =>
            Alert.alert(
              "Clear All Data",
              "This will permanently delete all students.",
              [
                { text: "Cancel", style: "cancel" },
                { text: "Clear", style: "destructive", onPress: clearAllData },
              ],
            )
          }
        >
          <Text style={[styles.dataBtnText, { color: "#e53e3e" }]}>
            Clear All
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Filter Modal ── */}
      <Modal
        visible={filterModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <SafeAreaView style={styles.modalSafe}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter Students</Text>
            <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
              <Text style={styles.modalDone}>Done</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.modalContent}>
            {/* Standing filter */}
            <Text style={styles.filterLabel}>Academic Standing</Text>
            <View style={styles.filterGroup}>
              {STANDING_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.filterChip,
                    filterStanding === opt && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterStanding(opt)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterStanding === opt && styles.filterChipTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Hold filter */}
            <Text style={styles.filterLabel}>Registration Hold</Text>
            <View style={styles.filterGroup}>
              {HOLD_OPTIONS.map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.filterChip,
                    filterHold === opt && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterHold(opt)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterHold === opt && styles.filterChipTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Major filter */}
            <Text style={styles.filterLabel}>Major</Text>
            <View style={styles.filterGroup}>
              {["All", ...allMajors].map((opt) => (
                <TouchableOpacity
                  key={opt}
                  style={[
                    styles.filterChip,
                    filterMajor === opt && styles.filterChipActive,
                  ]}
                  onPress={() => setFilterMajor(opt)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      filterMajor === opt && styles.filterChipTextActive,
                    ]}
                  >
                    {opt}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.resetBtn}
              onPress={() => {
                resetFilters();
                setFilterModalVisible(false);
              }}
            >
              <Text style={styles.resetBtnText}>Reset All Filters</Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f7f7" },

  // Search
  searchRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#efefef",
  },
  searchInput: {
    flex: 1,
    backgroundColor: "#f2f2f2",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    fontSize: 15,
    color: "#1a1a1a",
  },
  filterBtn: {
    backgroundColor: "#f2f2f2",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
    justifyContent: "center",
  },
  filterBtnActive: { backgroundColor: "#4a90d9" },
  filterBtnText: { fontSize: 14, color: "#555", fontWeight: "600" },
  filterBtnTextActive: { color: "#fff" },

  // Sort
  sortRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#efefef",
  },
  sortPill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#f2f2f2",
    marginRight: 8,
  },
  sortPillActive: { backgroundColor: "#e8f0fe" },
  sortPillText: { fontSize: 13, color: "#666", fontWeight: "500" },
  sortPillTextActive: { color: "#4a90d9", fontWeight: "700" },

  // Results
  resultRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  resultCount: { fontSize: 13, color: "#999", fontWeight: "500" },
  clearFilters: { fontSize: 13, color: "#4a90d9", fontWeight: "600" },

  // List
  listContent: { paddingHorizontal: 16, paddingBottom: 120 },

  // Empty
  emptyContainer: {
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginBottom: 8,
  },
  emptySubtitle: {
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

  // FAB
  fab: {
    position: "absolute",
    bottom: 90,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#4a90d9",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 5,
  },
  fabText: { fontSize: 28, color: "#fff", lineHeight: 32 },

  // Data management
  dataRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#efefef",
  },
  dataBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: "#fafafa",
  },
  dataBtnDanger: { borderColor: "#fca5a5" },
  dataBtnText: { fontSize: 13, color: "#555", fontWeight: "500" },

  // Modal
  modalSafe: { flex: 1, backgroundColor: "#fff" },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#efefef",
  },
  modalTitle: { fontSize: 17, fontWeight: "700", color: "#1a1a1a" },
  modalDone: { fontSize: 16, color: "#4a90d9", fontWeight: "600" },
  modalContent: { padding: 20 },
  filterLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#555",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginTop: 20,
    marginBottom: 10,
  },
  filterGroup: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f2f2f2",
    borderWidth: 1,
    borderColor: "#e5e5e5",
  },
  filterChipActive: {
    backgroundColor: "#e8f0fe",
    borderColor: "#4a90d9",
  },
  filterChipText: { fontSize: 14, color: "#555" },
  filterChipTextActive: { color: "#4a90d9", fontWeight: "600" },
  resetBtn: {
    marginTop: 32,
    backgroundColor: "#fff5f5",
    borderWidth: 1,
    borderColor: "#fca5a5",
    borderRadius: 10,
    padding: 14,
    alignItems: "center",
  },
  resetBtnText: { color: "#e53e3e", fontWeight: "600", fontSize: 15 },
});
