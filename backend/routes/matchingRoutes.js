const express = require("express");
const router = express.Router();

const matchingScholarshipController = require("../controllers/matchingController.js");
const middleware = require ("../middlewares/authMiddleware.js")

// Route to match student profile against all active and available scholarships
router.get(
	"/match-scholarships",
	middleware.authenticate,
	middleware.studentOnly,
	matchingScholarshipController.matchAllScholarships
);

// Route to match student profile against a single scholarship by ID
router.get(
	"/match-scholarship/:id",
	middleware.authenticate,
	middleware.studentOnly,
	matchingScholarshipController.matchSingleScholarship
);

module.exports = router;