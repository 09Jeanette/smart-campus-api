const Booking = require("../models/Booking");
const Room = require("../models/Room");
const {
  scheduleBookingCompletion,
  checkRoomAvailability,
} = require("../utils/bookingUtils");

exports.createBooking = async function (req, res) {
  try {
    const { startTime, endTime, purpose } = req.body;
    const user = req.user;
    const roomId = req.params.roomId;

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
      return res
        .status(404)
        .json({ status: "failed", message: "Room not found" });
    }

    // Check if the room is available for the specified time slot
    const isAvailable = await checkRoomAvailability(
      roomId,
      startDateTime,
      endDateTime
    );
    if (!isAvailable) {
      return res.status(400).json({
        status: "failed",
        message: "Room is already booked for this time slot",
      });
    }

    // Check if user is student
    if (req.user.role !== "student") {
      return res.status(403).json({
        status: "failed",
        message: "Only students can book rooms",
      });
    }

    // Check if room is a study-room
    if (room.type !== "study-room") {
      return res.status(400).json({
        status: "failed",
        message: "Only study-rooms can be booked by students",
      });
    }

    // Check capacity
    if (room.currentOccupancy >= room.capacity) {
      return res.status(400).json({
        status: "failed",
        message: "Room is at full capacity",
      });
    }

    // Create booking
    const booking = new Booking({
      room: roomId,
      user: user._id,
      startTime: startDateTime,
      endTime: endDateTime,
      purpose,
    });

    await booking.save();

    // Update room occupancy and availability
    await Room.findByIdAndUpdate(roomId, {
      isAvailable: room.capacity > room.currentOccupancy + 1 ? true : false,
      currentOccupancy: room.currentOccupancy + 1,
      availableFrom: null,
      availableUntil: endDateTime,
    });

    // Schedule status update
    scheduleBookingCompletion(booking._id, endDateTime, roomId);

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
      status: { $in: ["active", "completed"] },
    }).populate("room");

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
      { status: "cancelled" },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        status: "failed",
        message: "Booking not found or unauthorized",
      });
    }


     // Update room occupancy
     const room = await Room.findById(booking.room);
     if (room) {
       const newOccupancy = Math.max(0, room.currentOccupancy - 1);
       await Room.findByIdAndUpdate(booking.room, {
         currentOccupancy: newOccupancy,
         isAvailable: newOccupancy < room.capacity,
         availableFrom: new Date(),
         availableUntil: null,
       });
     }
   
    const activeBookings = await Booking.countDocuments({
      room: booking.room,
      status: "active",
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
    }).populate("room");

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
