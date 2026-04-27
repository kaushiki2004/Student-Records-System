// src/context/StudentContext.js
import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useMemo,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SAMPLE_STUDENTS } from "../logic/sampleData";
import { computeAll } from "../logic/derived";

// ─── Storage Key ─────────────────────────────────────────────────────────────
const STORAGE_KEY = "@StudentManager:students";

// ─── Initial State ────────────────────────────────────────────────────────────
const initialState = {
  students: [],
  searchQuery: "",
  sortKey: "name", // 'name' | 'gpa' | 'units' | 'graduationYear' | 'riskLevel'
  sortOrder: "asc", // 'asc' | 'desc'
  filterStanding: "All", // 'All' | 'Good' | 'Warning' | 'Probation'
  filterHold: "All", // 'All' | 'Hold' | 'No Hold'
  filterMajor: "All", // 'All' | any major string
  isLoaded: false,
};

// ─── Reducer ──────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case "LOAD_STUDENTS":
      return { ...state, students: action.payload, isLoaded: true };

    case "ADD_STUDENT":
      return { ...state, students: [...state.students, action.payload] };

    case "UPDATE_STUDENT":
      return {
        ...state,
        students: state.students.map((s) =>
          s.id === action.payload.id ? action.payload : s,
        ),
      };

    case "DELETE_STUDENT":
      return {
        ...state,
        students: state.students.filter((s) => s.id !== action.payload),
      };

    case "LOAD_SAMPLE_DATA":
      return { ...state, students: SAMPLE_STUDENTS };

    case "CLEAR_ALL":
      return { ...state, students: [] };

    case "SET_SEARCH":
      return { ...state, searchQuery: action.payload };

    case "SET_SORT":
      return {
        ...state,
        sortKey: action.payload.key,
        sortOrder: action.payload.order,
      };

    case "SET_FILTER_STANDING":
      return { ...state, filterStanding: action.payload };

    case "SET_FILTER_HOLD":
      return { ...state, filterHold: action.payload };

    case "SET_FILTER_MAJOR":
      return { ...state, filterMajor: action.payload };

    case "RESET_FILTERS":
      return {
        ...state,
        searchQuery: "",
        sortKey: "name",
        sortOrder: "asc",
        filterStanding: "All",
        filterHold: "All",
        filterMajor: "All",
      };

    default:
      return state;
  }
}

// ─── Risk level sort order helper ─────────────────────────────────────────────
const RISK_ORDER = { High: 0, Medium: 1, Low: 2 };

// ─── Context Creation ─────────────────────────────────────────────────────────
const StudentContext = createContext(null);

// ─── Provider ─────────────────────────────────────────────────────────────────
export function StudentProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load from AsyncStorage on mount
  useEffect(() => {
    async function loadData() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        dispatch({ type: "LOAD_STUDENTS", payload: parsed });
      } catch (e) {
        console.error("Failed to load students from storage:", e);
        dispatch({ type: "LOAD_STUDENTS", payload: [] });
      }
    }
    loadData();
  }, []);

  // Persist to AsyncStorage whenever students change (after initial load)
  useEffect(() => {
    if (!state.isLoaded) return;
    async function saveData() {
      try {
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state.students));
      } catch (e) {
        console.error("Failed to save students to storage:", e);
      }
    }
    saveData();
  }, [state.students, state.isLoaded]);

  // ── Filtered + Sorted + Searched student list (single pipeline) ─────────────
  // This is the one pipeline the assignment requires.
  // Every screen that shows a list uses this — never filters on its own.
  const filteredStudents = useMemo(() => {
    let result = state.students.map((s) => ({
      ...s,
      _derived: computeAll(s), // attach derived values for sorting/filtering
    }));

    // 1. Filter by standing
    if (state.filterStanding !== "All") {
      result = result.filter(
        (s) => s._derived.standing === state.filterStanding,
      );
    }

    // 2. Filter by hold
    if (state.filterHold === "Hold") {
      result = result.filter((s) => s._derived.hold.hasHold);
    } else if (state.filterHold === "No Hold") {
      result = result.filter((s) => !s._derived.hold.hasHold);
    }

    // 3. Filter by major
    if (state.filterMajor !== "All") {
      result = result.filter((s) => s.major === state.filterMajor);
    }

    // 4. Search (name, studentId, major)
    if (state.searchQuery.trim().length > 0) {
      const q = state.searchQuery.trim().toLowerCase();
      result = result.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.studentId.toLowerCase().includes(q) ||
          s.major.toLowerCase().includes(q),
      );
    }

    // 5. Sort
    result.sort((a, b) => {
      let aVal, bVal;

      switch (state.sortKey) {
        case "gpa":
          aVal = parseFloat(a.gpa);
          bVal = parseFloat(b.gpa);
          break;
        case "units":
          aVal = parseInt(a.units, 10);
          bVal = parseInt(b.units, 10);
          break;
        case "graduationYear":
          aVal = parseInt(a.graduationYear, 10);
          bVal = parseInt(b.graduationYear, 10);
          break;
        case "riskLevel":
          aVal = RISK_ORDER[a._derived.riskLevel] ?? 3;
          bVal = RISK_ORDER[b._derived.riskLevel] ?? 3;
          break;
        case "name":
        default:
          aVal = a.name.toLowerCase();
          bVal = b.name.toLowerCase();
          break;
      }

      if (aVal < bVal) return state.sortOrder === "asc" ? -1 : 1;
      if (aVal > bVal) return state.sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [
    state.students,
    state.searchQuery,
    state.sortKey,
    state.sortOrder,
    state.filterStanding,
    state.filterHold,
    state.filterMajor,
  ]);

  // ── Unique majors list (for filter dropdown) ─────────────────────────────────
  const allMajors = useMemo(() => {
    const majors = [...new Set(state.students.map((s) => s.major))].sort();
    return majors;
  }, [state.students]);

  // ── Analytics (computed here once, shared everywhere) ────────────────────────
  const analytics = useMemo(() => {
    const students = state.students;
    if (students.length === 0) {
      return {
        total: 0,
        averageGpa: 0,
        highestGpaStudent: null,
        standingDistribution: { Good: 0, Warning: 0, Probation: 0 },
        holdCount: 0,
        gpaByMajor: {},
      };
    }

    const total = students.length;

    const averageGpa =
      students.reduce((sum, s) => sum + parseFloat(s.gpa), 0) / total;

    const highestGpaStudent = students.reduce((best, s) =>
      parseFloat(s.gpa) > parseFloat(best.gpa) ? s : best,
    );

    const standingDistribution = { Good: 0, Warning: 0, Probation: 0 };
    let holdCount = 0;

    const majorGpaMap = {};
    const majorCountMap = {};

    students.forEach((s) => {
      const derived = computeAll(s);

      // Standing distribution
      standingDistribution[derived.standing] =
        (standingDistribution[derived.standing] || 0) + 1;

      // Hold count
      if (derived.hold.hasHold) holdCount++;

      // GPA by major accumulation
      if (!majorGpaMap[s.major]) {
        majorGpaMap[s.major] = 0;
        majorCountMap[s.major] = 0;
      }
      majorGpaMap[s.major] += parseFloat(s.gpa);
      majorCountMap[s.major]++;
    });

    // Average GPA per major
    const gpaByMajor = {};
    Object.keys(majorGpaMap).forEach((major) => {
      gpaByMajor[major] = parseFloat(
        (majorGpaMap[major] / majorCountMap[major]).toFixed(2),
      );
    });

    return {
      total,
      averageGpa: parseFloat(averageGpa.toFixed(2)),
      highestGpaStudent,
      standingDistribution,
      holdCount,
      gpaByMajor,
    };
  }, [state.students]);

  // ─── Action Creators ─────────────────────────────────────────────────────────
  function addStudent(studentData) {
    const newStudent = {
      ...studentData,
      id: Date.now().toString(), // simple unique ID
    };
    dispatch({ type: "ADD_STUDENT", payload: newStudent });
  }

  function updateStudent(studentData) {
    dispatch({ type: "UPDATE_STUDENT", payload: studentData });
  }

  function deleteStudent(id) {
    dispatch({ type: "DELETE_STUDENT", payload: id });
  }

  function loadSampleData() {
    dispatch({ type: "LOAD_SAMPLE_DATA" });
  }

  function clearAllData() {
    dispatch({ type: "CLEAR_ALL" });
  }

  function setSearch(query) {
    dispatch({ type: "SET_SEARCH", payload: query });
  }

  function setSort(key, order) {
    dispatch({ type: "SET_SORT", payload: { key, order } });
  }

  function setFilterStanding(value) {
    dispatch({ type: "SET_FILTER_STANDING", payload: value });
  }

  function setFilterHold(value) {
    dispatch({ type: "SET_FILTER_HOLD", payload: value });
  }

  function setFilterMajor(value) {
    dispatch({ type: "SET_FILTER_MAJOR", payload: value });
  }

  function resetFilters() {
    dispatch({ type: "RESET_FILTERS" });
  }

  // ─── Context Value ────────────────────────────────────────────────────────────
  const value = {
    // raw state
    students: state.students,
    searchQuery: state.searchQuery,
    sortKey: state.sortKey,
    sortOrder: state.sortOrder,
    filterStanding: state.filterStanding,
    filterHold: state.filterHold,
    filterMajor: state.filterMajor,
    isLoaded: state.isLoaded,

    // computed
    filteredStudents,
    allMajors,
    analytics,

    // actions
    addStudent,
    updateStudent,
    deleteStudent,
    loadSampleData,
    clearAllData,
    setSearch,
    setSort,
    setFilterStanding,
    setFilterHold,
    setFilterMajor,
    resetFilters,
  };

  return (
    <StudentContext.Provider value={value}>{children}</StudentContext.Provider>
  );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useStudents() {
  const ctx = useContext(StudentContext);
  if (!ctx) {
    throw new Error("useStudents must be used inside a StudentProvider");
  }
  return ctx;
}
