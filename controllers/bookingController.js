const Booking = require("../models/Booking");
const Room = require("../models/Room");
const { scheduleBookingCompletion , checkRoomAvailability} = require("../utils/bookingUtils");


// Create a new booking — only lecturers allowed
exports.createBooking = async function (req, res) {
  try {
    const { startTime, endTime, purpose } = req.body;
    const user = req.user;
    const roomId = req.params.roomId;

    // ✅ Only lecturers can book
    if (user.role !== "lecturer") {
      return res.status(403).json({
        status: "failed",
        message: "Only lecturers are allowed to book rooms.",
      });
    }

    // ✅ Validate time inputs
    const startDateTime = new Date(startTime);
    const endDateTime = new Date(endTime);

    if (isNaN(startDateTime) || isNaN(endDateTime)) {
      return res.status(400).json({
        status: "failed",
        message: "Invalid date format.",
      });
    }

    if (endDateTime <= startDateTime) {
      return res.status(400).json({
        status: "failed",
        message: "End time must be after start time",
      });
    }

    // ✅ Check if room exists and is available
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ status: "failed", message: "Room not found" });
    }

// Check if the room is available for the specified time slot
const isAvailable = await checkRoomAvailability(roomId, startDateTime, endDateTime);
if (!isAvailable) {
  return res.status(400).json({
    status: "failed",
    message: "Room is already booked for this time slot",
  });
}


    // ✅ Create booking
    const booking = new Booking({
      room: roomId,
      user: user._id,
      startTime: startDateTime,
      endTime: endDateTime,
      purpose,
    });

    await booking.save();

    // ✅ Mark room as unavailable
    await Room.findByIdAndUpdate(roomId, {
      isAvailable: false,
      availableFrom: null,
      availableUntil: endDateTime,
    });

    // ✅ Schedule status update
    scheduleBookingCompletion(booking._id, endDateTime);

    return res.status(201).json({ status: "succeeded", data: booking });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ status: "failed", message: err.message });
  }
};

// Get all bookings for a user
exports.getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({
      user: req.user._id,
      status: { $in: ['active', 'completed'] },
    }).populate('room');

    return res.status(200).json({
      status: "succeeded",
      data: bookings,
    });
  } catch (err) {
    return res.status(500).json({
      status: "failed",
      message: err.message,
    });
  }
};

// Cancel a booking
exports.cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findOneAndUpdate(
      { _id: bookingId, user: req.user._id },
      { status: 'cancelled' },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        status: "failed",
        message: "Booking not found or unauthorized",
      });
    }

    // ✅ Optionally update room availability if no more active bookings
    const activeBookings = await Booking.countDocuments({
      room: booking.room,
      status: 'active',
    });

    if (activeBookings === 0) {
      await Room.findByIdAndUpdate(booking.room, {
        isAvailable: true,
        availableFrom: new Date(),
        availableUntil: null,
      });
    }

    return res.status(200).json({ status: "succeeded", data: booking });
  } catch (err) {
    return res.status(500).json({
      status: "failed",
      message: err.message,
    });
  }
};

// Get booking details
exports.getBookingDetails = async (req, res) => {
  try {
    const booking = await Booking.findOne({
      _id: req.params.bookingId,
      user: req.user._id,
    }).populate('room');

    if (!booking) {
      return res.status(404).json({
        status: "failed",
        message: "Booking not found or unauthorized",
      });
    }

    return res.status(200).json({ status: "succeeded", data: booking });
  } catch (err) {
    return res.status(500).json({
      status: "failed",
      message: err.message,
    });
  }
};
