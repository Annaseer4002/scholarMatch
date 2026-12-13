const express = require('express');
const router = express.Router();
const scholarshipController = require('../controllers/scholarshipController.js');
const middleware = require('../middlewares/authMiddleware.js');

router.get('/scholarships', scholarshipController.getScholarships)
router.get('/scholarships/:id', scholarshipController.getScholarshipById)
router.get('/admin/scholarships', middleware.authenticate, middleware.adminOnly, scholarshipController.getAdminScholarships)

router.post('/scholarships', middleware.authenticate, middleware.adminOnly, scholarshipController.createScholarship)
router.delete('/scholarships/:id', middleware.authenticate, middleware.adminOnly, scholarshipController.deleteScholarship)
router.put('/scholarships/:id', middleware.authenticate, middleware.adminOnly, scholarshipController.updateScholarship)

module.exports = router;