// src/logic/validation.js

const CURRENT_YEAR = new Date().getFullYear();

// ─── Individual field validators ──────────────────────────────────────────────
// Each returns null if valid, or an error string if invalid.

export function validateName(name) {
  if (!name || name.trim().length === 0) return "Name is required.";
  if (name.trim().length < 2) return "Name must be at least 2 characters.";
  if (name.trim().length > 60) return "Name must be under 60 characters.";
  return null;
}

export function validateStudentId(
  id,
  existingStudents,
  currentStudentId = null,
) {
  if (!id || id.trim().length === 0) return "Student ID is required.";
  if (!/^[a-zA-Z0-9-_]+$/.test(id.trim())) {
    return "Student ID may only contain letters, numbers, hyphens, and underscores.";
  }
  // Uniqueness check — skip self when editing
  const duplicate = existingStudents.find(
    (s) =>
      s.studentId.toLowerCase() === id.trim().toLowerCase() &&
      s.id !== currentStudentId,
  );
  if (duplicate) return "This Student ID is already in use.";
  return null;
}

export function validateAge(age) {
  const n = parseInt(age, 10);
  if (isNaN(n) || age === "") return "Age is required.";
  if (n < 15) return "Age must be at least 15.";
  if (n > 80) return "Age must be 80 or under.";
  return null;
}

export function validateGpa(gpa) {
  const n = parseFloat(gpa);
  if (isNaN(n) || gpa === "") return "GPA is required.";
  if (n < 0.0) return "GPA cannot be negative.";
  if (n > 4.0) return "GPA cannot exceed 4.0.";
  return null;
}

export function validateMajor(major) {
  if (!major || major.trim().length === 0) return "Major is required.";
  if (major.trim().length > 60) return "Major must be under 60 characters.";
  return null;
}

export function validateUnits(units) {
  const n = parseInt(units, 10);
  if (isNaN(n) || units === "") return "Units are required.";
  if (n < 0) return "Units cannot be negative.";
  if (n > 21) return "Units cannot exceed 21 per semester.";
  return null;
}

export function validateGraduationYear(year) {
  const n = parseInt(year, 10);
  if (isNaN(n) || year === "") return "Graduation year is required.";
  if (n < CURRENT_YEAR)
    return `Graduation year must be ${CURRENT_YEAR} or later.`;
  if (n > CURRENT_YEAR + 10) return `Graduation year must be within 10 years.`;
  return null;
}

export function validateUnpaidDues(dues) {
  const n = parseFloat(dues);
  if (dues === "" || dues === null || dues === undefined)
    return "Unpaid dues field is required (enter 0 if none).";
  if (isNaN(n)) return "Unpaid dues must be a number.";
  if (n < 0) return "Unpaid dues cannot be negative.";
  return null;
}

// ─── Full form validator ──────────────────────────────────────────────────────
// Pass a student object and the full list of existing students.
// Returns: { isValid: bool, errors: { fieldName: errorString } }

export function validateStudent(
  student,
  existingStudents,
  currentStudentId = null,
) {
  const errors = {};

  const nameErr = validateName(student.name);
  if (nameErr) errors.name = nameErr;

  const idErr = validateStudentId(
    student.studentId,
    existingStudents,
    currentStudentId,
  );
  if (idErr) errors.studentId = idErr;

  const ageErr = validateAge(student.age);
  if (ageErr) errors.age = ageErr;

  const gpaErr = validateGpa(student.gpa);
  if (gpaErr) errors.gpa = gpaErr;

  const majorErr = validateMajor(student.major);
  if (majorErr) errors.major = majorErr;

  const unitsErr = validateUnits(student.units);
  if (unitsErr) errors.units = unitsErr;

  const gradYearErr = validateGraduationYear(student.graduationYear);
  if (gradYearErr) errors.graduationYear = gradYearErr;

  const duesErr = validateUnpaidDues(student.unpaidDues);
  if (duesErr) errors.unpaidDues = duesErr;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
