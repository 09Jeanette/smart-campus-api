const express = require('express');
const router = express.Router();
const {
  getUsers,
  getAnalytics,
  updateMaintenance
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// Only allow admins
router.use(protect, adminOnly);

router.get('/users', getUsers);
router.get('/analytics', getAnalytics);
router.put('/maintenance/:id', updateMaintenance);

module.exports = router;
