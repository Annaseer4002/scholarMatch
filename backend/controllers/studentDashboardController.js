const Student = require("../models/Student.js");
const SavedScholarship = require("../models/SavedScholarship.js");

const profileCompletionFields = [
  "firstName",
  "lastName",
  "dateOfBirth",
  "gender",
  "stateOfOrigin",
  "lga",
  "nationality",
  "disability",
  "financialNeed",
  "institutionName",
  "institutionType",
  "institutionOwnership",
  "courseOfStudy",
  "courseCategory",
  "level",
  "yearOfStudy",
  "cgpa",
  "gradingScale",
  "academicStatus",
  "admissionStatus",
  "stateOfStudy",
  "lgaOfStudy",
  "hostCommunity",
  "isIndigene",
  "specialCategories",
  "additionalInformation",
];

const hasProfileValue = (value) => {
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === "string") return value.trim().length > 0;
  return value !== undefined && value !== null;
};

const calculateProfileCompletion = (student) => {
  const fields = [...profileCompletionFields];

  if (student.disability) {
    fields.push("disabilityType");
  }

  const completedFields = fields.filter((field) =>
    hasProfileValue(student[field])
  ).length;
  const profileCompletionPercentage = Math.round(
    (completedFields / fields.length) * 100
  );

  return {
    profileCompletionPercentage,
    profileCompleted: profileCompletionPercentage === 100,
  };
};

/**
 * @desc    Get dashboard overview for the logged-in student
 * @route   GET /api/studentDashboard
 * @access  Private (Student)
 */
const getStudentDashboard = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user.id }).select("-__v");

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const completion = calculateProfileCompletion(student);
    student.set(completion);

    // Saved scholarships query for counts and recent items
    const ownershipFilter = { student: student._id, user: req.user.id };
    const [savedScholarshipCounts, recentSavedDocs] = await Promise.all([
      SavedScholarship.aggregate([
        { $match: ownershipFilter },
        {
          $lookup: {
            from: "scholarships",
            localField: "scholarship",
            foreignField: "_id",
            as: "scholarshipDocument",
          },
        },
        {
          $match: {
            $expr: { $gt: [{ $size: "$scholarshipDocument" }, 0] },
          },
        },
        {
          $group: {
            _id: null,
            saved: { $sum: 1 },
            applied: {
              $sum: {
                $cond: [{ $eq: ["$status", "Applied"] }, 1, 0],
              },
            },
          },
        },
      ]),
      SavedScholarship.find(ownershipFilter)
        .sort({ savedAt: -1 })
        .limit(5)
        .populate({
          path: "scholarship",
          select:
            "name provider status applicationStatus applicationDeadline officialWebsite applicationUrl",
        }),
    ]);

      const savedScholarshipCountsResult = savedScholarshipCounts[0] || {};
      const savedScholarshipsCount = savedScholarshipCountsResult.saved || 0;
      const appliedScholarshipsCount = savedScholarshipCountsResult.applied || 0;

    const recentSavedScholarships = recentSavedDocs
      .filter((doc) => doc.scholarship)
      .map((doc) => ({
        id: doc._id,
        status: doc.status,
        savedAt: doc.savedAt,
        appliedAt: doc.appliedAt,
        notes: doc.notes,
        scholarship: doc.scholarship,
      }))
      .filter(Boolean);

    return res.status(200).json({
      success: true,
      data: {
        student,
        stats: {
          profileCompleted: student.profileCompleted,
          profileCompletionPercentage: student.profileCompletionPercentage,
          savedScholarshipsCount,
          appliedScholarshipsCount,
        },
        recentSavedScholarships,
      },
    });
  } catch (error) {
    return next(error);
  }
};


const studentDashboardController = {
  getStudentDashboard,
  calculateProfileCompletion,
};
module.exports = studentDashboardController;