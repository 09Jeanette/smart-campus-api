const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { protect, authorize } = require('../middleware/auth');

// Route to send a notification (general or module-specific)
router.post('/sendNotification',protect,authorize('lecturer','admin'), notificationController.sendNotification);

// Route to get notifications for a user (optionally filter by module)
router.get('/getNotifications',protect, notificationController.getNotifications);

// Route to mark a notification as read
router.patch('/markAsRead/:id',protect, notificationController.markAsRead);

router.put('/updateNotification',protect, notificationController.editNotification);

router.get('/all', notificationController.getAllNotifications);

module.exports = router;
