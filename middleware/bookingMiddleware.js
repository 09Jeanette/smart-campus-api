const Booking = require('../models/Booking');
const Room = require('../models/Room');


exports.validateBookingInput = (req, res, next) => {
  const { startTime, endTime, purpose } = req.body;

  if (!startTime || !endTime || !purpose) {
    return res.status(400).json({
      status: "failed",
      message: "Start time, end time, and purpose are required"
    });
  }

  if (new Date(endTime) <= new Date(startTime)) {
    return res.status(400).json({
      status: "failed",
      message: "End time must be after start time"
    });
  }

  next();
};

// Check booking conflicts
exports.checkBookingConflict = async (req, res, next) => {
  try {
    const { startTime, endTime } = req.body;
    const roomId = req.params.roomId;

    const conflictingBooking = await Booking.findOne({
      room: roomId,
      status: 'active',
      $or: [
        { startTime: { $lt: new Date(endTime) }, endTime: { $gt: new Date(startTime) } }
      ]
    });

    if (conflictingBooking) {
      return res.status(409).json({
        status: "failed",
        message: "Room is already booked for the selected time slot"
      });
    }

    next();
  } catch (err) {
    next(err);
  }
};

// Check if user owns the booking
exports.checkBookingOwnership = async (req, res, next) => {
  try {
    const bookingId = req.params.bookingId;
    const userId = req.user._id;

    const booking = await Booking.findOne({ _id: bookingId, user: userId });

    if (!booking) {
      return res.status(403).json({
        status: "failed",
        message: "You don't have permission to access this booking"
      });
    }

    req.booking = booking;
    next();
  } catch (err) {
    next(err);
  }
};

exports.verifyStudent = (req, res, next) => {
  if (req.user.role !== 'student') {
    return res.status(403).json({
      status: "failed",
      message: "Only students can book rooms"
    });
  }
  next();
};