const express = require("express");
const router = express.Router();

const institutionController = require("../controllers/institutionController.js");
const middleware = require("../middlewares/authMiddleware.js")


router
  .route("/institutions")
  .get(institutionController.getInstitutions)
  .post(middleware.authenticate, middleware.adminOnly, institutionController.createInstitution);

router
  .route("/institutions/:id")
  .get(institutionController.getInstitutionById)
  .put(middleware.authenticate, middleware.adminOnly, institutionController.updateInstitution)
  .delete(middleware.authenticate, middleware.adminOnly, institutionController.deleteInstitution);

module.exports = router;