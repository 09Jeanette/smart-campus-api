const Booking = require("../models/Booking");
const Room = require("../models/Room");
const { scheduleBookingCompletion } = require("../utils/bookingUtils");

// Create a new booking
exports.createBooking = async function (req, res) {
  try {
    const { startTime, endTime, purpose } = req.body;
    const userId = req.user._id;
    const roomId = req.params.roomId;

    // Validate time inputs
    const startDateTime = new Date(startTime);
    const endDateTime = new Date(endTime);

    if (endDateTime <= startDateTime) {
      return res.status(400).json({
        status: "failed",
        message: "End time must be after start time",
      });
    }

    // Check if room exists and is available
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ status: "failed", message: "Room not found" });
    }

    if (!room.isAvailable) {
      return res.status(400).json({
        status: "failed",
        message: "Room is currently not available for booking",
      });
    }

    // Create the booking
    const booking = new Booking({
      room: roomId,
      user: userId,
      startTime: startDateTime,
      endTime: endDateTime,
      purpose: purpose
    });

    await booking.save();

    // Schedule automatic status update when booking ends
    scheduleBookingCompletion(booking._id, endDateTime);

    res.status(201).json({ status: "succeeded", data: booking });
  } catch (err) {
    res.status(400).json({ status: "failed", message: err.message });
  }
};

// Get all bookings for a user
exports.getUserBookings = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const bookings = await Booking.find({ 
      user: userId,
      status: { $in: ['active', 'completed'] }
    }).populate('room');

    res.status(200).json({
      status: "succeeded",
      data: bookings,
    });
  } catch (err) {
    res.status(500).json({
      status: "failed",
      message: err.message,
    });
  }
};

// Cancel a booking
exports.cancelBooking = async (req, res) => {
  try {
    const bookingId = req.params.bookingId;
    const userId = req.user._id;

    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, user: userId },
      { status: 'cancelled' },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        status: "failed",
        message: "Booking not found or you don't have permission to cancel it",
      });
    }

    res.status(200).json({ status: "succeeded", data: booking });
  } catch (err) {
    res.status(500).json({
      status: "failed",
      message: err.message,
    });
  }
};

// Get booking details
exports.getBookingDetails = async (req, res) => {
  try {
    const bookingId = req.params.bookingId;
    const userId = req.user._id;

    const booking = await Booking.findOne({
      _id: bookingId,
      user: userId
    }).populate('room');

    if (!booking) {
      return res.status(404).json({
        status: "failed",
        message: "Booking not found or you don't have permission to view it",
      });
    }

    res.status(200).json({ status: "succeeded", data: booking });
  } catch (err) {
    res.status(500).json({
      status: "failed",
      message: err.message,
    });
  }
};