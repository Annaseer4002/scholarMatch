const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    // Relationship to User Account
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
      unique: true,
    },

    // Personal Information
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
    },
    dateOfBirth: {
      type: Date,
      default: null,
    },
    gender: {
      type: String,
      enum: {
        values: ["Male", "Female", "Other", "Prefer not to say"],
        message: "Please select a valid gender option",
      },
    },
    stateOfOrigin: {
      type: String,
      trim: true,
    },
    lga: {
      type: String,
      trim: true,
    },
    nationality: {
      type: String,
      default: "Nigerian",
      trim: true,
    },
    disability: {
      type: Boolean,
      default: false,
    },
    disabilityType: {
      type: String,
      trim: true,
    },
    financialNeed: {
      type: Boolean,
      default: false,
    },

    // Educational Information
    institutionName: {
      type: String,
      required: [true, "Institution name is required"],
      trim: true,
    },
    institutionType: {
      type: String,
      required: [true, "Institution type is required"],
      enum: {
        values: ["University", "Polytechnic", "College of Education", "Other"],
        message: "Please select a valid institution type",
      },
    },
    institutionOwnership: {
      type: String,
      enum: ["Public", "Private"],
    },
    courseOfStudy: {
      type: String,
      required: [true, "Course of study is required"],
      trim: true,
    },
    courseCategory: {
      type: String,
      trim: true,
    },
    level: {
      type: String,
      required: [true, "Level of study is required"],
      enum: {
        values: [
          "100 Level",
          "200 Level",
          "300 Level",
          "400 Level",
          "500 Level",
          "600 Level",
          "Other",
        ],
        message: "Please select a valid level of study",
      },
    },
    yearOfStudy: {
      type: Number,
      min: [1, "Year of study must be at least 1"],
    },
    cgpa: {
      type: Number,
      min: [0, "CGPA cannot be negative"],
      validate: {
        validator: function (value) {
          if (value === undefined || value === null) return true;
          if (this.gradingScale !== undefined && this.gradingScale !== null) {
            return value <= this.gradingScale;
          }
          return true;
        },
        message: "CGPA cannot be greater than the grading scale",
      },
    },
    gradingScale: {
      type: Number,
      min: [1, "Grading scale must be at least 1"],
    },
    academicStatus: {
      type: String,
      enum: {
        values: ["Full-time", "Part-time", "Other"],
        message: "Please select a valid academic status",
      },
      default: "Full-time",
    },
    admissionStatus: {
      type: String,
      enum: {
        values: ["Admitted", "Applicant", "Not Admitted", "Graduated"],
        message: "Please select a valid admission status",
      },
      default: "Admitted",
    },

    // Location / Eligibility Information
    stateOfStudy: {
      type: String,
      trim: true,
    },
    lgaOfStudy: {
      type: String,
      trim: true,
    },
    hostCommunity: {
      type: String,
      trim: true,
    },
    isIndigene: {
      type: Boolean,
      default: false,
    },

    // Additional Eligibility Information
    specialCategories: {
      type: [String],
      default: [],
    },
    additionalInformation: {
      type: String,
      trim: true,
    },

    // Profile Status
    profileCompleted: {
      type: Boolean,
      default: false,
    },
    profileCompletionPercentage: {
      type: Number,
      default: 0,
      min: [0, "Percentage cannot be less than 0"],
      max: [100, "Percentage cannot be greater than 100"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

module.exports = mongoose.model("Student", studentSchema);