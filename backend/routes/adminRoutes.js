const express = require("express");
const router = express.Router();

const adminController = require("../controllers/adminController.js");
const middleware = require("../middlewares/authMiddleware.js");


// User management routes
router.get(
	"/admin/users",
	middleware.authenticate,
	middleware.adminOnly,
	adminController.getUsers
);
router.get(
	"/admin/users/:id",
	middleware.authenticate,
	middleware.adminOnly,
	adminController.getUserById
);
router.put(
	"/admin/users/:id/status",
	middleware.authenticate,
	middleware.adminOnly,
	adminController.updateUserStatus
);

// Dashboard statistics route
router.get(
	"/admin/dashboard",
	middleware.authenticate,
	middleware.adminOnly,
	adminController.getDashboardStats
);

module.exports = router;