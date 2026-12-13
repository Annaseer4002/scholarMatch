const express = require("express");
const router = express.Router();

const searchScholarshipController = require("../controllers/scholarshipSearchController.js");

const middleware = require("../middlewares/authMiddleware.js");

// Student search route
router.get(
	"/scholarships/search",
	middleware.authenticate,
	searchScholarshipController.searchScholarships
);

module.exports = router;