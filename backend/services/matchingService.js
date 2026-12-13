const Student = require("../models/Student.js");
const Scholarship = require("../models/Scholarship.js");

/**
 * Normalizes string inputs for case-insensitive, whitespace-trimmed comparison.
 */
const normalizeString = (val) => {
  if (val === null || val === undefined) return "";
  return String(val).trim().toLowerCase();
};

/**
 * Helper to check if an array includes a normalized target string value.
 */
const arrayIncludesNormalized = (arr, val) => {
  if (!Array.isArray(arr) || arr.length === 0) return false;
  const target = normalizeString(val);
  if (!target) return false;
  return arr.some((item) => normalizeString(item) === target);
};

const isWildcard = (value) => {
  const normalized = normalizeString(value);
  return normalized === "any" || normalized === "all";
};

const isUndergraduateLevel = (value) =>
  [
    "100 level",
    "200 level",
    "300 level",
    "400 level",
    "500 level",
    "600 level",
  ].includes(normalizeString(value));

const institutionTypeMatches = (
  requiredType,
  studentType,
  studentOwnership
) => {
  const required = normalizeString(requiredType);
  const type = normalizeString(studentType);
  const ownership = normalizeString(studentOwnership);

  if (required === "public university") {
    return type === "university" && ownership === "public";
  }

  if (required === "private university") {
    return type === "university" && ownership === "private";
  }

  return required === type;
};

const studentLocationValues = (student, originField, studyField) =>
  [student[originField], student[studyField]].filter(
    (value) => value !== undefined && value !== null && String(value).trim()
  );

/**
 * Calculates a student's age based on dateOfBirth.
 */
const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return null;
  const dob = new Date(dateOfBirth);
  if (isNaN(dob.getTime())) return null;
  const today = new Date();
  if (dob > today) return null;
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
};

/**
 * Evaluates individual criteria between scholarship requirement and student profile.
 */
const evaluateCriteria = (student, scholarship) => {
  const matched = [];
  const failed = [];
  const missing = [];
  const manual = [];

  // 1. Nationality
  if (scholarship.nationality && !isWildcard(scholarship.nationality)) {
    const reqVal = scholarship.nationality;
    const stuVal = student.nationality;
    if (!stuVal) {
      missing.push({
        field: "nationality",
        requirement: reqVal,
        studentValue: null,
        reason: "Student nationality is not provided.",
      });
    } else if (
      isWildcard(reqVal) ||
      normalizeString(reqVal) === normalizeString(stuVal)
    ) {
      matched.push({
        field: "nationality",
        requirement: reqVal,
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "nationality",
        requirement: reqVal,
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student nationality does not match requirement.",
      });
    }
  }

  // 2. State
  if (Array.isArray(scholarship.states) && scholarship.states.length > 0) {
    const reqVal = scholarship.states;
    const stuVals = studentLocationValues(
      student,
      "stateOfOrigin",
      "stateOfStudy"
    );
    if (stuVals.length === 0) {
      missing.push({
        field: "stateOfOrigin",
        requirement: reqVal.join(", "),
        studentValue: null,
        reason: "Student state of origin is not provided.",
      });
    } else if (
      stuVals.some((studentState) =>
        arrayIncludesNormalized(reqVal, studentState)
      )
    ) {
      matched.push({
        field: "stateOfOrigin",
        requirement: reqVal.join(", "),
        studentValue: stuVals.join(", "),
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "stateOfOrigin",
        requirement: reqVal.join(", "),
        studentValue: stuVals.join(", "),
        status: "MISMATCH",
        reason: "Student state of origin is not eligible for this scholarship.",
      });
    }
  }

  // 3. LGA
  if (Array.isArray(scholarship.lgas) && scholarship.lgas.length > 0) {
    const reqVal = scholarship.lgas;
    const stuVals = studentLocationValues(student, "lga", "lgaOfStudy");
    if (stuVals.length === 0) {
      missing.push({
        field: "lga",
        requirement: reqVal.join(", "),
        studentValue: null,
        reason: "Student LGA is not provided.",
      });
    } else if (
      stuVals.some((studentLga) => arrayIncludesNormalized(reqVal, studentLga))
    ) {
      matched.push({
        field: "lga",
        requirement: reqVal.join(", "),
        studentValue: stuVals.join(", "),
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "lga",
        requirement: reqVal.join(", "),
        studentValue: stuVals.join(", "),
        status: "MISMATCH",
        reason: "Student LGA is not eligible for this scholarship.",
      });
    }
  }

  // 4. Institution Type
  if (
    Array.isArray(scholarship.institutionTypes) &&
    scholarship.institutionTypes.length > 0
  ) {
    const reqVal = scholarship.institutionTypes;
    const stuVal = student.institutionType;
    if (!stuVal) {
      missing.push({
        field: "institutionType",
        requirement: reqVal.join(", "),
        studentValue: null,
        reason: "Student institution type is not provided.",
      });
    } else if (
      reqVal.some((requiredType) =>
        institutionTypeMatches(
          requiredType,
          student.institutionType,
          student.institutionOwnership
        )
      )
    ) {
      matched.push({
        field: "institutionType",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "institutionType",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student institution type is not eligible.",
      });
    }
  }

  // 5. Specific Institution
  if (
    Array.isArray(scholarship.institutions) &&
    scholarship.institutions.length > 0
  ) {
    const reqVal = scholarship.institutions;
    const stuVal = student.institutionName;
    if (!stuVal) {
      missing.push({
        field: "institutionName",
        requirement: reqVal.join(", "),
        studentValue: null,
        reason: "Student institution name is not provided.",
      });
    } else if (arrayIncludesNormalized(reqVal, stuVal)) {
      matched.push({
        field: "institutionName",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "institutionName",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student institution is not eligible.",
      });
    }
  }

  // 6. Course
  if (Array.isArray(scholarship.courses) && scholarship.courses.length > 0) {
    const reqVal = scholarship.courses;
    const stuVal = student.courseOfStudy;
    if (!stuVal) {
      missing.push({
        field: "courseOfStudy",
        requirement: reqVal.join(", "),
        studentValue: null,
        reason: "Student course of study is not provided.",
      });
    } else if (arrayIncludesNormalized(reqVal, stuVal)) {
      matched.push({
        field: "courseOfStudy",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "courseOfStudy",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student course of study is not eligible.",
      });
    }
  }

  // 7. Course Category
  if (
    Array.isArray(scholarship.courseCategories) &&
    scholarship.courseCategories.length > 0
  ) {
    const reqVal = scholarship.courseCategories;
    const stuVal = student.courseCategory;
    if (!stuVal) {
      missing.push({
        field: "courseCategory",
        requirement: reqVal.join(", "),
        studentValue: null,
        reason: "Student course category is not provided.",
      });
    } else if (arrayIncludesNormalized(reqVal, stuVal)) {
      matched.push({
        field: "courseCategory",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "courseCategory",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student course category is not eligible.",
      });
    }
  }

  // 8. Special categories
  if (
    Array.isArray(scholarship.requiredSpecialCategories) &&
    scholarship.requiredSpecialCategories.length > 0
  ) {
    const studentCategories = Array.isArray(student.specialCategories)
      ? student.specialCategories
      : [];
    const hasRequiredCategory = scholarship.requiredSpecialCategories.some(
      (requiredCategory) =>
        arrayIncludesNormalized(studentCategories, requiredCategory)
    );

    if (studentCategories.length === 0) {
      missing.push({
        field: "specialCategories",
        requirement: scholarship.requiredSpecialCategories.join(", "),
        studentValue: null,
        reason: "Student special categories are not provided.",
      });
    } else if (hasRequiredCategory) {
      matched.push({
        field: "specialCategories",
        requirement: scholarship.requiredSpecialCategories.join(", "),
        studentValue: studentCategories.join(", "),
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "specialCategories",
        requirement: scholarship.requiredSpecialCategories.join(", "),
        studentValue: studentCategories.join(", "),
        status: "MISMATCH",
        reason: "Student special categories do not meet the requirement.",
      });
    }
  }

  // 9. Level
  if (Array.isArray(scholarship.level) && scholarship.level.length > 0) {
    const reqVal = scholarship.level;
    const stuVal = student.level;
    if (!stuVal) {
      missing.push({
        field: "level",
        requirement: reqVal,
        studentValue: null,
        reason: "Student academic level is not provided.",
      });
    } else if (
      reqVal.some(
        (level) =>
          normalizeString(level) === normalizeString(stuVal) ||
          (normalizeString(level) === "undergraduate" &&
            isUndergraduateLevel(stuVal))
      )
    ) {
      matched.push({
        field: "level",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "level",
        requirement: reqVal.join(", "),
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student academic level does not match requirement.",
      });
    }
  }

  // 9. CGPA
  if (
    scholarship.cgpa !== undefined &&
    scholarship.cgpa !== null &&
    scholarship.cgpa > 0
  ) {
    const reqCgpa = Number(scholarship.cgpa);
    const stuCgpa =
      student.cgpa !== undefined && student.cgpa !== null
        ? Number(student.cgpa)
        : null;

    const studentScale = Number(student.gradingScale);
    const scholarshipScale = Number(scholarship.gradingScale);

    if (
      stuCgpa === null ||
      isNaN(stuCgpa) ||
      !Number.isFinite(studentScale) ||
      studentScale <= 0 ||
      !Number.isFinite(scholarshipScale) ||
      scholarshipScale <= 0
    ) {
      missing.push({
        field: "cgpa",
        requirement: `Minimum ${reqCgpa} on a ${scholarshipScale}-point scale`,
        studentValue: stuCgpa,
        reason: "Student CGPA or grading scale is not provided.",
      });
    } else {
      const normalizedStudentCgpa =
        (stuCgpa / studentScale) * scholarshipScale;

      if (normalizedStudentCgpa >= reqCgpa) {
        matched.push({
          field: "cgpa",
          requirement: `Minimum ${reqCgpa} on a ${scholarshipScale}-point scale`,
          studentValue: normalizedStudentCgpa,
          status: "MATCH",
        });
      } else {
        failed.push({
          field: "cgpa",
          requirement: `Minimum ${reqCgpa} on a ${scholarshipScale}-point scale`,
          studentValue: normalizedStudentCgpa,
          status: "MISMATCH",
          reason: "Student CGPA is below the scholarship minimum requirement.",
        });
      }
    }
  }

  // 10. Gender
  if (
    scholarship.gender &&
    !isWildcard(scholarship.gender)
  ) {
    const reqVal = scholarship.gender;
    const stuVal = student.gender;
    if (!stuVal) {
      missing.push({
        field: "gender",
        requirement: reqVal,
        studentValue: null,
        reason: "Student gender is not provided.",
      });
    } else if (normalizeString(reqVal) === normalizeString(stuVal)) {
      matched.push({
        field: "gender",
        requirement: reqVal,
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "gender",
        requirement: reqVal,
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student gender does not match scholarship specification.",
      });
    }
  }

  // 11. Age
  if (
    (scholarship.minAge !== undefined && scholarship.minAge !== null) ||
    (scholarship.maxAge !== undefined && scholarship.maxAge !== null)
  ) {
    const age = calculateAge(student.dateOfBirth);
    const minAge =
      scholarship.minAge !== undefined && scholarship.minAge !== null
        ? Number(scholarship.minAge)
        : null;
    const maxAge =
      scholarship.maxAge !== undefined && scholarship.maxAge !== null
        ? Number(scholarship.maxAge)
        : null;

    let reqStr = "";
    if (minAge !== null && maxAge !== null) {
      reqStr = `Age between ${minAge} and ${maxAge}`;
    } else if (minAge !== null) {
      reqStr = `Minimum age ${minAge}`;
    } else if (maxAge !== null) {
      reqStr = `Maximum age ${maxAge}`;
    }

    if (age === null) {
      missing.push({
        field: "age",
        requirement: reqStr,
        studentValue: null,
        reason: "Student date of birth is not provided or invalid.",
      });
    } else {
      let isEligible = true;
      if (minAge !== null && age < minAge) isEligible = false;
      if (maxAge !== null && age > maxAge) isEligible = false;

      if (isEligible) {
        matched.push({
          field: "age",
          requirement: reqStr,
          studentValue: age,
          status: "MATCH",
        });
      } else {
        failed.push({
          field: "age",
          requirement: reqStr,
          studentValue: age,
          status: "MISMATCH",
          reason: "Student age falls outside the required range.",
        });
      }
    }
  }

  // 12. Disability
  if (
    scholarship.disability !== undefined &&
    scholarship.disability !== null
  ) {
    const reqVal = Boolean(scholarship.disability);
    const stuVal =
      student.disability !== undefined && student.disability !== null
        ? Boolean(student.disability)
        : null;

    if (stuVal === null) {
      missing.push({
        field: "disability",
        requirement: reqVal ? "Required" : "Not Required",
        studentValue: null,
        reason: "Student disability information is not provided.",
      });
    } else if (stuVal === reqVal || (!reqVal && stuVal)) {
      matched.push({
        field: "disability",
        requirement: reqVal ? "Required" : "Open",
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "disability",
        requirement: reqVal ? "Required" : "Not Required",
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student disability status does not match eligibility criteria.",
      });
    }
  }

  // 13. Financial Need
  if (
    scholarship.financialNeed !== undefined &&
    scholarship.financialNeed !== null
  ) {
    const reqVal = Boolean(scholarship.financialNeed);
    const stuVal =
      student.financialNeed !== undefined && student.financialNeed !== null
        ? Boolean(student.financialNeed)
        : null;

    if (stuVal === null) {
      missing.push({
        field: "financialNeed",
        requirement: reqVal ? "Required" : "Not Required",
        studentValue: null,
        reason: "Student financial need status is not provided.",
      });
    } else if (stuVal === reqVal || (!reqVal && stuVal)) {
      matched.push({
        field: "financialNeed",
        requirement: reqVal ? "Required" : "Open",
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "financialNeed",
        requirement: reqVal ? "Required" : "Not Required",
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student financial need status does not meet requirement.",
      });
    }
  }

  // 14. Full-time status
  if (
    scholarship.fullTime !== undefined &&
    scholarship.fullTime !== null
  ) {
    const reqVal = Boolean(scholarship.fullTime);
    const stuVal = student.academicStatus;

    if (!stuVal) {
      missing.push({
        field: "academicStatus",
        requirement: reqVal ? "Full-Time" : "Part-Time / Any",
        studentValue: null,
        reason: "Student academic status is not provided.",
      });
    } else {
      const isFullTimeStudent =
        normalizeString(stuVal) === "full-time" ||
        normalizeString(stuVal) === "fulltime";

      if (reqVal === isFullTimeStudent || !reqVal) {
        matched.push({
          field: "academicStatus",
          requirement: reqVal ? "Full-Time" : "Open",
          studentValue: stuVal,
          status: "MATCH",
        });
      } else {
        failed.push({
          field: "academicStatus",
          requirement: "Full-Time",
          studentValue: stuVal,
          status: "MISMATCH",
          reason: "Student is not enrolled full-time.",
        });
      }
    }
  }

  // 15. Admission status
  if (scholarship.admissionStatus) {
    const reqVal = scholarship.admissionStatus;
    const stuVal = student.admissionStatus;

    if (!stuVal) {
      missing.push({
        field: "admissionStatus",
        requirement: reqVal,
        studentValue: null,
        reason: "Student admission status is not provided.",
      });
    } else if (
      isWildcard(reqVal) ||
      normalizeString(reqVal) === normalizeString(stuVal)
    ) {
      matched.push({
        field: "admissionStatus",
        requirement: reqVal,
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "admissionStatus",
        requirement: reqVal,
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student admission status does not match requirement.",
      });
    }
  }

  // 16. Host Community
  if (scholarship.hostCommunity === true) {
    const stuVal = student.hostCommunity;
    const requiredCommunities = Array.isArray(scholarship.hostCommunities)
      ? scholarship.hostCommunities
      : [];

    if (!stuVal) {
      missing.push({
        field: "hostCommunity",
        requirement: "Required",
        studentValue: null,
        reason: "Student host community is not provided.",
      });
    } else if (
      requiredCommunities.length === 0 ||
      arrayIncludesNormalized(requiredCommunities, stuVal)
    ) {
      matched.push({
        field: "hostCommunity",
        requirement:
          requiredCommunities.length > 0
            ? requiredCommunities.join(", ")
            : "Required",
        studentValue: stuVal,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "hostCommunity",
        requirement: requiredCommunities.join(", "),
        studentValue: stuVal,
        status: "MISMATCH",
        reason: "Student host community is not eligible for this scholarship.",
      });
    }
  }

  // 17. Indigene status
  if (scholarship.isIndigeneRequired === true) {
    if (student.isIndigene === undefined || student.isIndigene === null) {
      missing.push({
        field: "isIndigene",
        requirement: "Must be indigene",
        studentValue: null,
        reason: "Student indigene status is not provided.",
      });
    } else if (student.isIndigene === true) {
      matched.push({
        field: "isIndigene",
        requirement: "Must be indigene",
        studentValue: true,
        status: "MATCH",
      });
    } else {
      failed.push({
        field: "isIndigene",
        requirement: "Must be indigene",
        studentValue: false,
        status: "MISMATCH",
        reason: "Scholarship requires indigene status.",
      });
    }
  }

  // 18. Additional Requirements (Informational only)
  if (
    scholarship.additionalRequirements &&
    Array.isArray(scholarship.additionalRequirements) &&
    scholarship.additionalRequirements.length > 0
  ) {
    scholarship.additionalRequirements.forEach((reqText) => {
      manual.push({
        field: "additionalRequirements",
        requirement: reqText,
        status: "MANUAL_REVIEW_REQUIRED",
        reason: "Requires manual verification by applicant or administrator.",
      });
    });
  }

  const mainRequirementFields = new Set([
    "level",
    "cgpa",
    "stateOfOrigin",
    "courseOfStudy",
    "courseCategory",
    "academicStatus",
    "institutionType",
    "institutionName",
  ]);

  return {
    matched: matched.filter((item) => mainRequirementFields.has(item.field)),
    failed: failed.filter((item) => mainRequirementFields.has(item.field)),
    missing: missing.filter((item) => mainRequirementFields.has(item.field)),
    manual: [],
  };
};

/**
 * Determines eligibility of a single student for a specific scholarship.
 *
 * @param {Object} student - Student profile object
 * @param {Object} scholarship - Scholarship details object
 * @returns {Object} Structured matching result
 */
const matchStudentToScholarship = (student, scholarship) => {
  if (!student || !scholarship) {
    return {
      status: "NOT_ELIGIBLE",
      score: 0,
      matchedRequirements: [],
      failedRequirements: [],
      missingInformation: [],
      manualReviewRequired: [],
      summary: "Invalid student or scholarship data provided.",
    };
  }

  const { matched, failed, missing, manual } = evaluateCriteria(
    student,
    scholarship
  );

  const totalEvaluatedCriteria =
    matched.length + failed.length + missing.length + manual.length;

  let score = 0;
  if (totalEvaluatedCriteria > 0) {
    score = Math.round((matched.length / totalEvaluatedCriteria) * 100);
  }

  let status = "ELIGIBLE";
  let summary = "Student meets the available eligibility requirements.";

  if (failed.length > 0 || missing.length > 0 || manual.length > 0) {
    status = "NOT_ELIGIBLE";
    const reasons = [];
    if (failed.length > 0) {
      reasons.push(`${failed.length} requirement(s) failed`);
    }
    if (missing.length > 0) {
      reasons.push(`${missing.length} required field(s) missing from profile`);
    }
    if (manual.length > 0) {
      reasons.push(`${manual.length} requirement(s) need verification`);
    }
    summary = `Scholarship is not matched: ${reasons.join("; ")}.`;
  }

  return {
    status,
    score,
    matchedRequirements: matched,
    failedRequirements: failed,
    missingInformation: missing,
    manualReviewRequired: manual,
    summary,
  };
};

/**
 * Matches a single student against an array of scholarships.
 *
 * @param {Object} student - Student profile object
 * @param {Array} scholarships - Array of scholarship objects
 * @returns {Array} Array of objects containing scholarship and matchResult
 */
const matchStudentToScholarships = (student, scholarships = []) => {
  if (!Array.isArray(scholarships)) {
    return [];
  }

  return scholarships.map((scholarship) => {
    const matchResult = matchStudentToScholarship(student, scholarship);
    return {
      scholarship,
      matchResult,
    };
  });
};

module.exports = {
  matchStudentToScholarship,
  matchStudentToScholarships,
};