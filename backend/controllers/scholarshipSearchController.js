const Scholarship = require("../models/Scholarship.js");

const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Helper function to handle matching criteria against arrays or fields.
 * If a scholarship has an empty array for a specific criteria,
 * it means it is open to all.
 */
const buildEligibilityFilter = (field, paramValue) => {
  if (!paramValue) return null;

  if (field === "yearOfStudy") {
    const year = Number(paramValue);

    if (!Number.isNaN(year)) {
      return {
        $or: [
          { [field]: { $size: 0 } },
          { [field]: year },
        ],
      };
    }
  }

  const regex = new RegExp(escapeRegex(paramValue), "i");

  return {
    $or: [
      { [field]: { $size: 0 } },
      { [field]: { $elemMatch: { $regex: regex } } },
    ],
  };
};

/**
 * @desc    Search and filter published/verified scholarships for students
 * @route   GET /api/scholarships/search
 * @access  Private
 */
const searchScholarships = async (req, res, next) => {
  try {
    // Pagination setup
    let page = parseInt(req.query.page, 10) || 1;
    let limit = parseInt(req.query.limit, 10) || 20;

    if (page < 1) page = 1;
    if (limit < 1) limit = 20;
    if (limit > 100) limit = 100;

    const skip = (page - 1) * limit;

    const {
      search,
      provider,
      providerType,
      applicationStatus,
      state,
      lga,
      level,
      yearOfStudy,
      course,
      courseCategory,
      institutionType,
      institution,
      gender,
      disability,
      financialNeed,
      fullTime,
      admissionStatus,
    } = req.query;

    // Base query:
    // Students can only see published and verified scholarships
    // that have not passed their deadline.
    const now = new Date();
    const query = {
      status: "published",
      isVerified: true,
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
            { applicationDeadline: { $gt: now } },
            { applicationDeadline: null },
            { applicationDeadline: { $exists: false } },
          ],
        },
      ],
    };

    const andConditions = [];

    // ----------------------------------------------------
    // TEXT SEARCH
    // ----------------------------------------------------
    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), "i");

      andConditions.push({
        $or: [
          { name: { $regex: searchRegex } },
          { provider: { $regex: searchRegex } },
          { description: { $regex: searchRegex } },
        ],
      });
    }

    // ----------------------------------------------------
    // PROVIDER FILTER
    // ----------------------------------------------------
    if (provider) {
      andConditions.push({
        provider: {
          $regex: new RegExp(escapeRegex(provider), "i"),
        },
      });
    }

    // ----------------------------------------------------
    // PROVIDER TYPE FILTER
    // ----------------------------------------------------
    if (providerType) {
      andConditions.push({
        providerType: {
          $regex: new RegExp(escapeRegex(providerType), "i"),
        },
      });
    }

    // ----------------------------------------------------
    // APPLICATION STATUS FILTER
    // ----------------------------------------------------
    if (applicationStatus) {
      const allowedStatuses = ["Open", "Programme Active"];

      const requestedStatus = allowedStatuses.find(
        (status) =>
          status.toLowerCase() === applicationStatus.toLowerCase()
      );

      if (requestedStatus) {
        andConditions.push({
          applicationStatus: requestedStatus,
        });
      } else {
        return res.status(400).json({
          success: false,
          message:
            "Only Open and Programme Active scholarships are searchable.",
        });
      }
    }

    // ----------------------------------------------------
    // GENDER FILTER
    // ----------------------------------------------------
    if (gender) {
      andConditions.push({
        $or: [
          {
            gender: {
              $regex: new RegExp(`^${escapeRegex(gender)}$`, "i"),
            },
          },
          { gender: "Any" },
          { gender: "All" },
          { gender: { $exists: false } },
          { gender: null },
        ],
      });
    }

    // ----------------------------------------------------
    // ADMISSION STATUS FILTER
    // ----------------------------------------------------
    if (admissionStatus) {
      andConditions.push({
        $or: [
          {
            admissionStatus: {
              $regex: new RegExp(escapeRegex(admissionStatus), "i"),
            },
          },
          { admissionStatus: "Any" },
          { admissionStatus: { $exists: false } },
          { admissionStatus: null },
        ],
      });
    }

    // ----------------------------------------------------
    // ARRAY / ELIGIBILITY FILTERS
    // ----------------------------------------------------
    const arrayFilters = [
      { field: "states", val: state },
      { field: "lgas", val: lga },
      { field: "level", val: level },
      { field: "yearOfStudy", val: yearOfStudy },
      { field: "courses", val: course },
      { field: "courseCategories", val: courseCategory },
      { field: "institutionTypes", val: institutionType },
      { field: "institutions", val: institution },
    ];

    arrayFilters.forEach(({ field, val }) => {
      if (val) {
        const filter = buildEligibilityFilter(field, val);

        if (filter) {
          andConditions.push(filter);
        }
      }
    });

    // ----------------------------------------------------
    // DISABILITY FILTER
    // ----------------------------------------------------
    if (disability !== undefined) {
      if (disability !== "true" && disability !== "false") {
        return res.status(400).json({
          success: false,
          message: "disability must be true or false",
        });
      }

      andConditions.push({ disability: disability === "true" });
    }

    // ----------------------------------------------------
    // FINANCIAL NEED FILTER
    // ----------------------------------------------------
    if (financialNeed !== undefined) {
      if (financialNeed !== "true" && financialNeed !== "false") {
        return res.status(400).json({
          success: false,
          message: "financialNeed must be true or false",
        });
      }

      andConditions.push({ financialNeed: financialNeed === "true" });
    }

    // ----------------------------------------------------
    // FULL-TIME FILTER
    // ----------------------------------------------------
    if (fullTime !== undefined) {
      const isFullTime = fullTime === "true";

      andConditions.push({
        $or: [
          { fullTime: isFullTime },
          { fullTime: { $exists: false } },
          { fullTime: null },
        ],
      });
    }

    // ----------------------------------------------------
    // ADD CONDITIONS
    // ----------------------------------------------------
    if (andConditions.length > 0) {
      query.$and.push(...andConditions);
    }

    // ----------------------------------------------------
    // DATABASE QUERY
    // ----------------------------------------------------
    const total = await Scholarship.countDocuments(query);

    const scholarships = await Scholarship.find(query)
      .sort({
        applicationDeadline: 1,
        createdAt: -1,
      })
      .skip(skip)
      .limit(limit);

    const pages = Math.ceil(total / limit) || 1;

    return res.status(200).json({
      success: true,
      count: scholarships.length,
      total,
      page,
      pages,
      data: scholarships,
    });
  } catch (error) {
    return next(error);
  }
};

const scholarshipSearchController = {
  searchScholarships,
};

module.exports = scholarshipSearchController;