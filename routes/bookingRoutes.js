const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const bookingMiddleware = require('../middleware/bookingMiddleware');
const { protect, authorize } = require('../middleware/auth');

// Create a new booking (Student, Lecturer)
router.post('/room/:roomId',
  protect,
  authorize('lecturer', 'student'),
  bookingMiddleware.validateBookingInput,
  bookingMiddleware.checkBookingConflict,
  bookingController.createBooking
);

// Get all bookings for current user
router.get('/my-bookings',
  protect,
  bookingController.getUserBookings
);

// Get booking details
router.get('/:bookingId',
  protect,
  bookingMiddleware.checkBookingOwnership,
  bookingController.getBookingDetails
);

// Cancel a booking
router.put('/:bookingId/cancel',
  protect,
  bookingMiddleware.checkBookingOwnership,
  bookingController.cancelBooking
);

module.exports = router;
