const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Provider name is required"],
      unique: true,
      trim: true,
    },
    providerType: {
      type: String,
      required: [true, "Provider type is required"],
      enum: {
        values: [
          "Government",
          "State Government",
          "University",
          "Corporate",
          "Oil & Gas",
          "Bank",
          "Foundation",
          "NGO",
          "International Organization",
          "Other",
        ],
        message: "Please select a valid provider type",
      },
    },
    description: {
      type: String,
      trim: true,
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
    website: {
      type: String,
      trim: true,
    },
    logo: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
        "Please provide a valid email address",
      ],
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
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

providerSchema.index({ isActive: 1, providerType: 1, name: 1 });

module.exports = mongoose.model("Provider", providerSchema);