const Student = require("../models/Student.js");
const { calculateProfileCompletion } = require("./studentDashboardController.js");

/**
 * @desc    Get current student profile
 * @route   GET /api/students/profile
 * @access  Private
 */
const getStudentProfile = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create student profile
 * @route   POST /api/students/profile
 * @access  Private
 */
const createStudentProfile = async (req, res, next) => {
  try {
    // Check if student profile already exists for this user
    const existingStudent = await Student.findOne({ user: req.user.id });

    if (existingStudent) {
      return res.status(409).json({
        success: false,
        message: "Student profile already exists for this account",
      });
    }

    // Ensure user field cannot be overridden by req.body
    const profileData = {
      ...req.body,
      user: req.user.id,
    };
    delete profileData.profileCompleted;
    delete profileData.profileCompletionPercentage;

    const student = new Student(profileData);
    student.set(calculateProfileCompletion(student));
    await student.save();

    return res.status(201).json({
      success: true,
      message: "Student profile created successfully",
      data: student,
    });
  } catch (error) {
    // Handle MongoDB duplicate key error safely
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Student profile already exists for this account",
      });
    }
    return next(error);
  }
};

/**
 * @desc    Update student profile
 * @route   PUT /api/students/profile
 * @access  Private
 */
const updateStudentProfile = async (req, res, next) => {
  try {
    let student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    // Prevent user field modification
    const updates = { ...req.body };
    delete updates.user;
    delete updates.profileCompleted;
    delete updates.profileCompletionPercentage;

    Object.assign(student, updates);
    student.set(calculateProfileCompletion(student));
    await student.save();

    return res.status(200).json({
      success: true,
      message: "Student profile updated successfully",
      data: student,
    });
  } catch (error) {
    return next(error);
  }
};


const studentController = {
  getStudentProfile,
  createStudentProfile,
  updateStudentProfile,
}

module.exports = studentController