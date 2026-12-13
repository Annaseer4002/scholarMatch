const express = require("express");
const router = express.Router();

const studentController = require ("../controllers/studentController");
const middleware = require ("../middlewares/authMiddleware")


// All profile routes require an authenticated student
router.get(
	"/student/profile",
	middleware.authenticate,
	middleware.studentOnly,
	studentController.getStudentProfile
);
router.post(
	"/student/profile",
	middleware.authenticate,
	middleware.studentOnly,
	studentController.createStudentProfile
);
router.put(
	"/student/profile",
	middleware.authenticate,
	middleware.studentOnly,
	studentController.updateStudentProfile
);

module.exports = router;