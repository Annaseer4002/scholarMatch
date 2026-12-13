const mongoose = require("mongoose");

const savedScholarshipSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User reference is required"],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: [true, "Student reference is required"],
    },
    scholarship: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Scholarship",
      required: [true, "Scholarship reference is required"],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    status: {
      type: String,
      enum: {
        values: ["Saved", "Applied", "Not Applied", "Closed"],
        message: "Please select a valid status",
      },
      default: "Saved",
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
    appliedAt: {
      type: Date,
      default: null,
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

// Prevent duplicate saves for the same user and scholarship
savedScholarshipSchema.index({ user: 1, scholarship: 1 }, { unique: true });

// Optimize query for retrieving a student's saved scholarships by recency
savedScholarshipSchema.index({ student: 1, savedAt: -1 });

savedScholarshipSchema.pre("validate", function () {
  if (this.status === "Applied" && !this.appliedAt) {
    this.appliedAt = new Date();
  }

  if (this.status !== "Applied") {
    this.appliedAt = null;
  }

});

module.exports = mongoose.model("SavedScholarship", savedScholarshipSchema);