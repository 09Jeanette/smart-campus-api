const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const roomMiddleware = require('../middleware/roomMiddleware');
const { protect, authorize } = require('../middleware/auth');

// Create a new room (Admin only)
router.post('/', protect, authorize('admin'), roomMiddleware.validateRoomInput, roomController.createRoom);

// Get all rooms (for all users)
router.get('/', protect, roomController.getRooms);

// Get available rooms (for all users)
router.get('/available', protect, roomController.getAvailableRooms);

// Get booked rooms (for all users)
router.get('/booked', protect, roomController.getBookedRooms);

// Get rooms that will soon be available (for all users)
router.get('/soon-available', protect, roomController.getSoonAvailableRooms);

// book a room (student, Lecturer only)
router.put('/:id/availability', protect, authorize('lecture', 'student'), roomMiddleware.checkRoomConflict, roomController.updateAvailability);

router.get('/my-bookings', protect, roomController.getBookings);

//get booking by user id
router.get('/bookings/:userId', protect, roomController.getBookingsByUserId);

module.exports = router;
