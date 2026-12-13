const Scholarship = require('../models/Scholarship.js');
const SavedScholarship = require('../models/SavedScholarship.js');

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const getAdminScholarships = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);
    const skip = (page - 1) * limit;
    const query = {};
    const { search, applicationStatus } = req.query;

    if (applicationStatus) query.applicationStatus = applicationStatus;

    if (search) {
      const escapedSearch = escapeRegex(search);
      query.$or = [
        { name: { $regex: escapedSearch, $options: 'i' } },
        { provider: { $regex: escapedSearch, $options: 'i' } },
        { description: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    const [total, scholarships] = await Promise.all([
      Scholarship.countDocuments(query),
      Scholarship.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
    ]);

    return res.status(200).json({
      success: true,
      count: scholarships.length,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      data: scholarships,
    });
  } catch (error) {
    return next(error);
  }
};

const currentScholarshipFilter = (applicationStatus) => {
  const now = new Date();

  return {
    applicationStatus: applicationStatus || { $in: ['Open', 'Programme Active'] },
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
 * @desc    Get published scholarships with dynamic filtering and search
 * @route   GET /api/scholarships
 * @access  Public
 */
const getScholarships = async (req, res, next) => {
  try {
    const {
      search,
      providerType,
      state,
      level,
      institutionType,
      course,
      courseCategory,
      applicationStatus,
      page: pageParam,
      limit: limitParam,
    } = req.query;

    let page = parseInt(pageParam, 10) || 1;
    let limit = parseInt(limitParam, 10) || 20;
    if (page < 1) page = 1;
    if (limit < 1) limit = 20;
    if (limit > 100) limit = 100;

    const allowedApplicationStatuses = ['Open', 'Programme Active'];
    let requestedApplicationStatus;
    if (applicationStatus) {
      requestedApplicationStatus = allowedApplicationStatuses.find(
        (value) => value.toLowerCase() === String(applicationStatus).toLowerCase()
      );
      if (!requestedApplicationStatus) {
        return res.status(400).json({
          success: false,
          message: 'Only Open and Programme Active scholarships are available.',
        });
      }
    }

    const query = currentScholarshipFilter(requestedApplicationStatus);

    // Text Search across Name, Provider, and Description
    if (search) {
      query.$or = [
        { name: { $regex: escapeRegex(search), $options: 'i' } },
        { provider: { $regex: escapeRegex(search), $options: 'i' } },
        { description: { $regex: escapeRegex(search), $options: 'i' } },
      ];
    }

    // Filter by Provider Type
    if (providerType && providerType !== 'All Categories') {
      query.providerType = providerType;
    }

    // Filter by State Coverage (Includes open state scholarships or matches specific state)
    if (state && state !== 'All States') {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { states: { $size: 0 } },
          { states: { $elemMatch: { $regex: escapeRegex(state), $options: 'i' } } },
        ],
      });
    }

    // Filter by Level of Study
    if (level && level !== 'All Levels') {
      query.level = { $in: [level] };
    }

    // Filter by Institution Type
    if (institutionType && institutionType !== 'All Institutions') {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { institutionTypes: { $size: 0 } },
          { institutionTypes: { $elemMatch: { $eq: institutionType } } },
        ],
      });
    }

    // Filter by Course/Field of Study
    if (course) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { courses: { $size: 0 } },
          { courses: { $elemMatch: { $regex: escapeRegex(course), $options: 'i' } } },
        ],
      });
    }

    // Filter by Course Discipline
    if (courseCategory) {
      query.$and = query.$and || [];
      query.$and.push({
        $or: [
          { courseCategories: { $size: 0 } },
          {
            courseCategories: {
              $elemMatch: {
                $regex: escapeRegex(courseCategory),
                $options: 'i',
              },
            },
          },
        ],
      });
    }

    const total = await Scholarship.countDocuments(query);
    const scholarships = await Scholarship.find(query)
      .sort({ applicationDeadline: 1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

//     console.log(
//   "Scholarship schema applicationStatus path:",
//   Scholarship.schema.path("applicationStatus")
// );

// console.log(
//   "First scholarship applicationStatus:",
//   scholarships[0]?.applicationStatus
// );

    res.status(200).json({
      success: true,
      count: scholarships.length,
      total,
      page,
      pages: Math.ceil(total / limit) || 1,
      data: scholarships,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single scholarship by ID
 * @route   GET /api/scholarships/:id
 * @access  Public
 */
const getScholarshipById = async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findOne({
      _id: req.params.id,
      ...currentScholarshipFilter(),
    });

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship opportunity not found',
      });
    }

    res.status(200).json({
      success: true,
      data: scholarship,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a new scholarship opportunity
 * @route   POST /api/scholarships
 * @access  Public (Admin placeholder)
 */
const createScholarship = async (req, res, next) => {
  try {
    if (!req.body.applicationStartDate || !req.body.applicationDeadline) {
      return res.status(400).json({
        success: false,
        message: 'Application start date and deadline are required.',
      });
    }

    if (new Date(req.body.applicationDeadline) < new Date(req.body.applicationStartDate)) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline cannot be before the start date.',
      });
    }

    const applicationStatus =
      !req.body.applicationStatus || req.body.applicationStatus === 'Not Announced'
        ? 'Open'
        : req.body.applicationStatus;
    const scholarship = await Scholarship.create({
      ...req.body,
      applicationStatus,
    });

    res.status(201).json({
      success: true,
      data: scholarship,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing scholarship
 * @route   PUT /api/scholarships/:id
 * @access  Public (Admin placeholder)
 */
const updateScholarship = async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id);

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship opportunity not found',
      });
    }

    const updates = { ...req.body };
    const applicationStartDate = updates.applicationStartDate || scholarship.applicationStartDate;
    const applicationDeadline = updates.applicationDeadline || scholarship.applicationDeadline;

    if (applicationStartDate && applicationDeadline && new Date(applicationDeadline) < new Date(applicationStartDate)) {
      return res.status(400).json({
        success: false,
        message: 'Application deadline cannot be before the start date.',
      });
    }

    Object.assign(scholarship, updates);
    await scholarship.save();

    res.status(200).json({
      success: true,
      data: scholarship,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a scholarship
 * @route   DELETE /api/scholarships/:id
 * @access  Public (Admin placeholder)
 */
const deleteScholarship = async (req, res, next) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id);

    if (!scholarship) {
      return res.status(404).json({
        success: false,
        message: 'Scholarship opportunity not found',
      });
    }

    await scholarship.deleteOne();
    await SavedScholarship.deleteMany({ scholarship: scholarship._id });

    res.status(200).json({
      success: true,
      message: 'Scholarship opportunity removed successfully',
    });
  } catch (error) {
    next(error);
  }
};


const scholarshipController = {
  getAdminScholarships,
  getScholarships,
  getScholarshipById,
  createScholarship,
  updateScholarship,
  deleteScholarship,
}

module.exports = scholarshipController;