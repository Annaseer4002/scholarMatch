const express = require("express");
const router = express.Router();

const middleware = require("../middlewares/authMiddleware.js");
const studentDashboardController = require("../controllers/studentDashboardController.js");

router.get("/studentDashboard", middleware.authenticate, middleware.studentOnly,
    studentDashboardController.getStudentDashboard
);

module.exports = router;