const User = require("../models/User.js");
const Student = require("../models/Student.js");
const Scholarship = require("../models/Scholarship.js");
const Provider = require("../models/Provider.js");
const Institution = require("../models/Institution.js");

/**
 * @desc    Get paginated list of users with search and filter options
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const { search, role, isActive } = req.query;

    const query = {};

    if (search) {
      query.$or = [
        { firstName: { $regex: search,$options: "i" } },
        { lastName: { $regex: search,$options: "i" } },
        { email: { $regex: search,$options: "i" } },
      ];
    }

    if (role) {
      query.role = role;
    }

    if (isActive !== undefined) {
      query.isActive = isActive === "true";
    }

    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const pages = Math.ceil(total / limit) || 1;

    return res.status(200).json({
      success: true,
      count: users.length,
      total,
      page,
      pages,
      data: users,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single user details by ID
 * @route   GET /api/admin/users/:id
 * @access  Private/Admin
 */
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update user active status (activate/deactivate)
 * @route   PUT /api/admin/users/:id/status
 * @access  Private/Admin
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;

    if (isActive === undefined || typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid boolean value for isActive",
      });
    }

    // Prevent admin from deactivating their own account
    if (String(req.params.id) === String(req.user.id) && isActive === false) {
      return res.status(400).json({
        success: false,
        message: "Administrators cannot deactivate their own account",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isActive },
      {
        returnDocument: "after",
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: `User account ${isActive ? "activated" : "deactivated"} successfully`,
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get platform administrative dashboard statistics
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      totalStudents,
      totalScholarships,
      totalProviders,
      totalInstitutions,
      verifiedScholarships,
      verifiedProviders,
      verifiedInstitutions,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      Student.countDocuments(),
      Scholarship.countDocuments(),
      Provider.countDocuments(),
      Institution.countDocuments(),
      Scholarship.countDocuments({ isVerified: true }),
      Provider.countDocuments({ isVerified: true }),
      Institution.countDocuments({ isVerified: true }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        activeUsers,
        inactiveUsers,
        totalStudents,
        totalScholarships,
        totalProviders,
        totalInstitutions,
        verifiedScholarships,
        verifiedProviders,
        verifiedInstitutions,
      },
    });
  } catch (error) {
    return next(error);
  }
};



const adminController = {
getUsers,
  getUserById,
  updateUserStatus,
  getDashboardStats,
}

module.exports = adminController;