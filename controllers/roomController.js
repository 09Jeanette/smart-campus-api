const Room = require("../models/Room");
const { scheduleAvailabilityReset } = require("../utils/roomUtils");

// Create new room
exports.createRoom = async function (req, res) {
  try {
    const room = new Room(req.body);
    await room.save();
    res.status(201).json({ success: true, data: room });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// Get all rooms
exports.getRooms = async function (req, res) {
  try {
    const rooms = await Room.find();
    res.status(200).json({ success: true, data: rooms });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Update room availability
exports.updateAvailability = async function (req, res) {
  try {
    const { date, startTime, endTime, userId } = req.body;

    const startDateTime = new Date(`${date}T${startTime}:00`);
    const endDateTime = new Date(`${date}T${endTime}:00`);

    if (endDateTime <= startDateTime) {
      return res.status(400).json({
        success: false,
        message: "End time must be after start time",
      });
    }

    const room = await Room.findByIdAndUpdate(
      req.params.id,
      {
        $push: {
          availability: {
            startTime: startDateTime,
            endTime: endDateTime,
            isBooked: true,
            bookedBy: userId,
          },
        },
      },
      { new: true }
    );

    // Schedule auto-reset
    scheduleAvailabilityReset(room._id, endDateTime);

    res.status(200).json({ success: true, data: room });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
