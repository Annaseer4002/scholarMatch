const mongoose = require('mongoose');

const scholarshipSchema = new mongoose.Schema(
  {
    // Basic Information
    name: {
      type: String,
      required: [true, 'Please add a scholarship name'],
      trim: true,
    },
    provider: {
      type: String,
      required: [true, 'Please add a scholarship provider'],
      trim: true,
    },
    providerType: {
      type: String,
      required: [true, 'Please select a provider type'],
      enum: [
        'Government',
        'State Government',
        'University',
        'Corporate',
        'Oil & Gas',
        'Bank',
        'Foundation',
        'NGO',
        'International Organization',
        'Other',
      ],
      default: 'Other',
    },
    description: {
      type: String,
      required: [true, 'Please add a description'],
    },

    // Application Status
    applicationStatus: {
  type: String,
  enum: [
    "Open",
    "Upcoming",
    "Closed",
    "Programme Active",
    "Not Announced",
    "Needs Verification",
    "Institutional Selection",
  ],
  default: "Not Announced",
},


// Last Application Update
lastApplicationUpdate: {
  type: Date,
  default: null,
},

    // Links
    officialWebsite: {
      type: String,
      trim: true,
      default: null,
    },
    applicationUrl: {
      type: String,
      trim: true,
      default: null,
    },

    // Coverage & Location Eligibility
    country: {
      type: String,
      default: 'Nigeria',
    },
    states: {
      type: [String],
      default: [], // Empty array implies open to all states unless specified
    },
    lgas: {
      type: [String],
      default: [],
    },

    // Academic Eligibility
    level: {
      type: [String],
      enum: [
        'HND',
        'NCE',
        'Undergraduate',
        '100 Level',
        '200 Level',
        '300 Level',
        '400 Level',
        '500 Level',
        '600 Level',
        'Postgraduate',
      ],
      default: ['Undergraduate'],
    },
    yearOfStudy: {
      type: [Number],
      default: [],
    },
    courses: {
      type: [String],
      default: [], // e.g., ["Computer Science", "Electrical Engineering"]
    },
    courseCategories: {
      type: [String],
      default: [], // e.g., ["STEM", "Humanities", "Medicine"]
    },
    institutionTypes: {
      type: [String],
      enum: ['Public University', 'Private University', 'Polytechnic', 'College of Education'],
      default: [],
    },
    institutions: {
      type: [String],
      default: [], // Empty array implies open to all institutions
    },
    cgpa: {
      type: Number,
      min: 0,
      max: 7,
      default: null,
    },
    gradingScale: {
      type: Number,
      default: 5.0, // Default CGPA scale in most Nigerian institutions
    },

    // Personal Eligibility
    nationality: {
      type: String,
      default: 'Nigerian',
    },
    gender: {
      type: String,
      enum: ['Any', 'Male', 'Female'],
      default: 'Any',
    },
    minAge: {
      type: Number,
      default: null,
    },
    maxAge: {
      type: Number,
      default: null,
    },
    disability: {
      type: Boolean,
      default: false, // Set true if specifically targeted at students with disabilities
    },
    financialNeed: {
      type: Boolean,
      default: false,
    },

    // Other Requirements
    fullTime: {
      type: Boolean,
      default: true,
    },
    admissionStatus: {
      type: String,
      enum: ['Admitted', 'Applicant', 'Any'],
      default: 'Admitted',
    },
    hostCommunity: {
      type: Boolean,
      default: false, // E.g., Oil & Gas scholarships restricted to host communities
    },
    hostCommunities: {
      type: [String],
      default: [],
    },
    isIndigeneRequired: {
      type: Boolean,
      default: false,
    },
    requiredSpecialCategories: {
      type: [String],
      default: [],
    },
    additionalRequirements: {
      type: [String],
      default: [],
    },

    // Award Information
    awardDescription: {
      type: String,
      default: null,
    },

    // Application Dates
    applicationStartDate: {
      type: Date,
      default: null,
    },
    applicationDeadline: {
      type: Date,
      default: null,
    },

  },
  {
    timestamps: true,
  }
);

scholarshipSchema.index({
  applicationStatus: 1,
  applicationDeadline: 1,
  createdAt: -1,
});

scholarshipSchema.index({
  applicationStatus: 1,
  providerType: 1,
  applicationDeadline: 1,
});

module.exports = mongoose.model('Scholarship', scholarshipSchema);