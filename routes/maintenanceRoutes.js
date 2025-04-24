const express = require('express');
const router = express.Router();
const maintenanceController = require('../controllers/maintenanceController');
const { protect } = require('../middleware/auth');

// Submit a new maintenance issue
router.post('/', protect, maintenanceController.submitIssue);

// Get maintenance issues by userId
router.get('/:userId', protect, maintenanceController.getIssuesByUserId);

module.exports = router;
