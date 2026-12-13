const express = require("express");
const router = express.Router();

const savedScholarshipController = require("../controllers/savedScholarshipController.js");
const middleware = require("../middlewares/authMiddleware.js");



router
  .route("/saved-scholarships")
  .get(
    middleware.authenticate,
    middleware.studentOnly,
    savedScholarshipController.getSavedScholarships
  )
  .post(
    middleware.authenticate,
    middleware.studentOnly,
    savedScholarshipController.saveScholarship
  );

router
  .route("/saved-scholarships/:id")
  .get(
    middleware.authenticate,
    middleware.studentOnly,
    savedScholarshipController.getSavedScholarshipById
  )
  .put(
    middleware.authenticate,
    middleware.studentOnly,
    savedScholarshipController.updateSavedScholarship
  )
  .delete(
    middleware.authenticate,
    middleware.studentOnly,
    savedScholarshipController.removeSavedScholarship
  );

module.exports = router;