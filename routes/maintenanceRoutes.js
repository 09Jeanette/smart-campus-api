const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const maintenanceController = require('../controllers/maintenanceController');

router.post('/submit', protect, authorize('student', 'lecturer'), maintenanceController.submitIssue);
router.get('/my-issues', protect, maintenanceController.getIssuesByUserId);
router.put('/status/:id', protect, authorize('admin'), maintenanceController.updateIssueStatus);
router.get('/all', protect, authorize('admin'), maintenanceController.getAllIssues);

module.exports = router;