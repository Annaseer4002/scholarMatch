const express = require("express");
const router = express.Router();

const providerController = require("../controllers/providerController.js");
const middleware = require("../middlewares/authMiddleware.js");

//public routes
router.get("/providers", providerController.getProviders);
router.get("/providers/:id", providerController.getProviderById);

//protected routes
router.post("/providers", middleware.authenticate, middleware.adminOnly, providerController.createProvider);
router.put("/providers/:id", middleware.authenticate, middleware.adminOnly, providerController.updateProvider);
router.delete("/providers/:id", middleware.authenticate, middleware.adminOnly, providerController.deleteProvider);

module.exports = router;