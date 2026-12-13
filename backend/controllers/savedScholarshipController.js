const SavedScholarship = require("../models/SavedScholarship.js");
const Scholarship = require("../models/Scholarship.js");
const Student = require("../models/Student.js");

/**
 * @desc    Get all saved scholarships for current student
 * @route   GET /api/saved-scholarships
 * @access  Private
 */
const getSavedScholarships = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const savedScholarships = await SavedScholarship.find({
      student: student._id,
    })
      .populate({
        path: "scholarship",
        select:
          "name provider description status officialWebsite applicationUrl applicationDeadline",
      })
      .sort({ savedAt: -1 });

    return res.status(200).json({
      success: true,
      count: savedScholarships.length,
      data: savedScholarships,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single saved scholarship by ID
 * @route   GET /api/saved-scholarships/:id
 * @access  Private
 */
const getSavedScholarshipById = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const savedScholarship = await SavedScholarship.findOne({
      _id: req.params.id,
      student: student._id,
    }).populate({
      path: "scholarship",
      select:
        "name provider description status officialWebsite applicationUrl applicationDeadline",
    });

    if (!savedScholarship) {
      return res.status(404).json({
        success: false,
        message: "Saved scholarship record not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: savedScholarship,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Save a scholarship
 * @route   POST /api/saved-scholarships
 * @access  Private
 */
const saveScholarship = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const { scholarship: scholarshipId, notes } = req.body;

    if (!scholarshipId) {
      return res.status(400).json({
        success: false,
        message: "Scholarship ID is required",
      });
    }

    const scholarshipExists = await Scholarship.findById(scholarshipId);

    if (!scholarshipExists) {
      return res.status(404).json({
        success: false,
        message: "Scholarship not found",
      });
    }

    const existingSave = await SavedScholarship.findOne({
      user: req.user.id,
      scholarship: scholarshipId,
    });

    if (existingSave) {
      return res.status(409).json({
        success: false,
        message: "Scholarship already saved",
      });
    }

    const savedScholarship = await SavedScholarship.create({
      user: req.user.id,
      student: student._id,
      scholarship: scholarshipId,
      notes: notes || undefined,
      status: "Saved",
    });

    return res.status(201).json({
      success: true,
      message: "Scholarship saved successfully",
      data: savedScholarship,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Scholarship already saved",
      });
    }
    return next(error);
  }
};

/**
 * @desc    Update a saved scholarship (notes/status)
 * @route   PUT /api/saved-scholarships/:id
 * @access  Private
 */
const updateSavedScholarship = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const savedRecord = await SavedScholarship.findOne({
      _id: req.params.id,
      student: student._id,
    });

    if (!savedRecord) {
      return res.status(404).json({
        success: false,
        message: "Saved scholarship record not found",
      });
    }

    const { notes, status } = req.body;

    if (notes !== undefined) {
      savedRecord.notes = notes;
    }

    if (status !== undefined) {
      savedRecord.status = status;
      if (status === "Applied") {
        savedRecord.appliedAt = new Date();
      } else {
        savedRecord.appliedAt = null;
      }
    }

    await savedRecord.save({ runValidators: true });

    return res.status(200).json({
      success: true,
      message: "Saved scholarship updated successfully",
      data: savedRecord,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Remove a saved scholarship
 * @route   DELETE /api/saved-scholarships/:id
 * @access  Private
 */
const removeSavedScholarship = async (req, res, next) => {
  try {
    const student = await Student.findOne({ user: req.user.id });

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student profile not found",
      });
    }

    const savedRecord = await SavedScholarship.findOneAndDelete({
      _id: req.params.id,
      student: student._id,
    });

    if (!savedRecord) {
      return res.status(404).json({
        success: false,
        message: "Saved scholarship record not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Saved scholarship removed successfully",
    });
  } catch (error) {
    return next(error);
  }
};


const savedScholarshipController = {
  getSavedScholarships,
  getSavedScholarshipById,
  saveScholarship,
  updateSavedScholarship,
  removeSavedScholarship,
}

module.exports = savedScholarshipController;