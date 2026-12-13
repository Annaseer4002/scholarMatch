const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController.js");
const middleware = require("../middlewares/authMiddleware.js");

// Public routes
router.post("/auth/register", authController.registerUser);
router.post("/auth/login", authController.loginUser);

// Protected route
router.get("/auth/me", middleware.authenticate, authController.getCurrentUser);

module.exports = router;