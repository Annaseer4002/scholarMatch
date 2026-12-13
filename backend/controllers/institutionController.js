const Institution = require("../models/Institution.js");

/**
 * @desc    Get all active institutions (with optional search)
 * @route   GET /api/institutions
 * @access  Public
 */
const getInstitutions = async (req, res, next) => {
  try {
    const { search } = req.query;

    const query = {
      isActive: true,
    };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { shortName: { $regex: search, $options: "i" } },
      ];
    }

    const institutions = await Institution.find(query).sort({ name: 1 });

    return res.status(200).json({
      success: true,
      count: institutions.length,
      data: institutions,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single institution by ID
 * @route   GET /api/institutions/:id
 * @access  Public
 */
const getInstitutionById = async (req, res, next) => {
  try {
    const institution = await Institution.findById(req.params.id);

    if (!institution) {
      return res.status(404).json({
        success: false,
        message: "Institution not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: institution,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new institution
 * @route   POST /api/institutions
 * @access  Private/Admin
 */
const createInstitution = async (req, res, next) => {
  try {
    const institutionData = { ...req.body };

    // Prevent manual setting of protected verification fields
    delete institutionData.isVerified;
    delete institutionData.verifiedAt;

    const institution = await Institution.create(institutionData);

    return res.status(201).json({
      success: true,
      message: "Institution created successfully",
      data: institution,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "An institution with this name already exists",
      });
    }
    return next(error);
  }
};

/**
 * @desc    Update institution details
 * @route   PUT /api/institutions/:id
 * @access  Private/Admin
 */
const updateInstitution = async (req, res, next) => {
  try {
    const updates = { ...req.body };

    // Prevent updating protected fields
    delete updates._id;
    delete updates.isVerified;
    delete updates.verifiedAt;

    const institution = await Institution.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!institution) {
      return res.status(404).json({
        success: false,
        message: "Institution not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Institution updated successfully",
      data: institution,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "An institution with this name already exists",
      });
    }
    return next(error);
  }
};

/**
 * @desc    Soft-delete an institution (set isActive to false)
 * @route   DELETE /api/institutions/:id
 * @access  Private/Admin
 */
const deleteInstitution = async (req, res, next) => {
  try {
    const institution = await Institution.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!institution) {
      return res.status(404).json({
        success: false,
        message: "Institution not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Institution deactivated successfully",
      data: institution,
    });
  } catch (error) {
    return next(error);
  }
};


const institutionController = {
  getInstitutions,
  getInstitutionById,
  createInstitution,
  updateInstitution,
  deleteInstitution,
}

module.exports = institutionController;