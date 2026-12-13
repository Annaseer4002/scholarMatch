const Student = require("../models/Student.js");
const Scholarship = require("../models/Scholarship.js");
const {
  matchStudentToScholarship,
  matchStudentToScholarships,
} = require("../services/matchingService.js");

const availableScholarshipFilter = () => {
  const now = new Date();

  return {
    applicationStatus: { $in: ["Open", "Programme Active"] },
    $and: [
      {
        $or: [
          { applicationStartDate: null },
          { applicationStartDate: { $exists: false } },
          { applicationStartDate: { $lte: now } },
        ],
      },
      {
        $or: [
          { applicationDeadline: null },
          { applicationDeadline: { $exists: false } },
          { applicationDeadline: { $gte: now } },
        ],
      },
    ],
  };
};

/**
 * @desc    Match student profile against all active and available scholarships
 * @route   GET /api/matches
 * @access  Private
 */
const matchAllScholarships = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const scholarships = await Scholarship.find(availableScholarshipFilter());

    let matches = matchStudentToScholarships(student, scholarships);

    // Support optional filtering by status query parameter
    const { status } = req.query;
    if (status) {
      const normalizedStatus = String(status).toUpperCase();
      const validStatuses = new Set([
        "ELIGIBLE",
        "NOT_ELIGIBLE",
        "POTENTIALLY_ELIGIBLE",
      ]);

      if (!validStatuses.has(normalizedStatus)) {
        return res.status(400).json({
          success: false,
          message: "Invalid match status filter",
        });
      }

      matches = matches.filter(
        (item) => item.matchResult && item.matchResult.status === normalizedStatus
      );
    }

    return res.status(200).json({
      success: true,
      count: matches.length,
      data: matches,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Match student profile against a single scholarship by ID
 * @route   GET /api/matches/:id
 * @access  Private
 */
const matchSingleScholarship = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const scholarship = await Scholarship.findOne({
      _id: req.params.id,
      ...availableScholarshipFilter(),
    });

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found or not currently available",
      });
    }

    const matchingResult = matchStudentToScholarship(student, scholarship);

    return res.status(200).json({
      success: true,
      data: {
        scholarship,
        matchingResult,
      },
    });
  } catch (error) {
    return next(error);
  }
};


const matchingScholarshipController = {
      matchAllScholarships,
  matchSingleScholarship,
}

module.exports = matchingScholarshipController
