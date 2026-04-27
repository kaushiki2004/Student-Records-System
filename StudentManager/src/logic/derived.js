// src/logic/derived.js

// ─── Academic Standing ───────────────────────────────────────────────────────
// Good: GPA >= 3.0
// Warning: GPA >= 2.0 and < 3.0
// Probation: GPA < 2.0

export function getAcademicStanding(gpa) {
  const g = parseFloat(gpa);
  if (isNaN(g)) return "Unknown";
  if (g >= 3.0) return "Good";
  if (g >= 2.0) return "Warning";
  return "Probation";
}

// ─── Enrollment Load ──────────────────────────────────────────────────────────
// Overload:  units >= 18
// Full-time: units >= 6 and < 18
// Part-time: units >= 1 and < 6
// Not enrolled: units === 0

export function getEnrollmentLoad(units) {
  const u = parseInt(units, 10);
  if (isNaN(u) || u < 0) return "Unknown";
  if (u === 0) return "Not Enrolled";
  if (u < 6) return "Part-time";
  if (u < 18) return "Full-time";
  return "Overload";
}

// ─── Registration Hold ────────────────────────────────────────────────────────
// A hold is active if EITHER:
//   - Academic standing is Probation
//   - Unpaid dues > 0
// Returns an object: { hasHold: bool, reasons: string[] }

export function getRegistrationHold(student) {
  const reasons = [];
  const standing = getAcademicStanding(student.gpa);

  if (standing === "Probation") {
    reasons.push("Academic probation (GPA below 2.0)");
  }
  if (parseFloat(student.unpaidDues) > 0) {
    reasons.push(`Unpaid dues ($${parseFloat(student.unpaidDues).toFixed(2)})`);
  }

  return {
    hasHold: reasons.length > 0,
    reasons,
  };
}

// ─── Risk Level ───────────────────────────────────────────────────────────────
// High:   has hold AND GPA < 2.0
// Medium: has hold OR GPA between 2.0 and 2.5
// Low:    everything else

export function getRiskLevel(student) {
  const gpa = parseFloat(student.gpa);
  const { hasHold } = getRegistrationHold(student);

  if (hasHold && gpa < 2.0) return "High";
  if (hasHold || (gpa >= 2.0 && gpa < 2.5)) return "Medium";
  return "Low";
}

// ─── Compute All ─────────────────────────────────────────────────────────────
// Call this one function anywhere you need all derived values for a student.
// Never compute these individually in screens — always use this.

export function computeAll(student) {
  return {
    standing: getAcademicStanding(student.gpa),
    load: getEnrollmentLoad(student.units),
    hold: getRegistrationHold(student),
    riskLevel: getRiskLevel(student),
  };
}
