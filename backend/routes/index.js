const express = require("express");
const router = express.Router();

const authRoutes = require("./authRoutes.js");
const scholarshipRoutes = require("./scholarshipRoutes.js");
const studentRoutes = require("./studentRoutes.js");
const providerRoutes = require("./providerRoutes.js");
const institutionRoutes = require("./institutionRoutes.js")
const savedScholarshipRoutes = require("./savedScholarshipRoutes.js");
const matchingRoutes = require("./matchingRoutes.js");
const adminRoutes = require("./adminRoutes.js")
const scholarshipSearchRoutes = require("./scholarshipSearchRoutes.js")
const studentDashboardRoutes = require("./studentDashboardRoutes.js")


router.use("/api", authRoutes);
router.use("/api", scholarshipSearchRoutes)
router.use("/api", scholarshipRoutes);
router.use("/api", studentRoutes);
router.use("/api", studentDashboardRoutes);
router.use("/api", providerRoutes);
router.use("/api", institutionRoutes)
router.use("/api", savedScholarshipRoutes);
router.use("/api", matchingRoutes);
router.use("/api", adminRoutes);


module.exports = router;