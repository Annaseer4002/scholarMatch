const mongoose = require("mongoose");

const institutionSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Institution name is required"],
      unique: true,
      trim: true,
    },
    shortName: {
      type: String,
      trim: true,
    },
    institutionType: {
      type: String,
      required: [true, "Institution type is required"],
      enum: {
        values: [
          "University",
          "Polytechnic",
          "College of Education",
          "Other",
        ],
        message: "Please select a valid institution type",
      },
    },
    ownership: {
      type: String,
      enum: {
        values: ["Federal", "State", "Private", "Other"],
        message: "Please select a valid ownership category",
      },
    },
    country: {
      type: String,
      default: "Nigeria",
      trim: true,
    },
    state: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    lga: {
      type: String,
      trim: true,
    },
    website: {
      type: String,
      trim: true,
    },
    logo: {
      type: String,
      trim: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationSource: {
      type: String,
      trim: true,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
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

institutionSchema.index({ isActive: 1, name: 1 });

module.exports = mongoose.model("Institution", institutionSchema);