const Room = require("../models/Room");
const User = require("../models/User");
const { scheduleAvailabilityReset } = require("../utils/roomUtils");
const mongoose = require("mongoose");

// Create a new room
exports.createRoom = async function (req, res) {
  try {
    const room = new Room(req.body);
    await room.save();
    res.status(201).json({ status: "succeeded", data: room });
  } catch (err) {
    res.status(400).json({ status: "failed", message: err.message });
  }
};

// Get all rooms
exports.getRooms = async function (req, res) {
  try {
    const rooms = await Room.find();
    res.status(200).json({ status: "succeeded", data: rooms });
  } catch (err) {
    res.status(500).json({ status: "failed", message: err.message });
  }
};

exports.updateAvailability = async function (req, res) {
    try {
      const { date, startTime, endTime } = req.body;
      const userId = req.user._id;
  
      const startDateTime = new Date(`${date}T${startTime}:00`);
      const endDateTime = new Date(`${date}T${endTime}:00`);
  
      if (endDateTime <= startDateTime) {
        return res.status(400).json({
          status: "failed",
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
  
      if (!room) {
        return res.status(404).json({ status: "failed", message: "Room not found" });
      }
  
      scheduleAvailabilityReset(room._id, endDateTime);
  
      res.status(200).json({ status: "succeeded", data: room });
    } catch (err) {
      res.status(400).json({ status: "failed", message: err.message });
    }
  };
  

// Get available rooms within a specific date and time range
exports.getAvailableRooms = async (req, res) => {
    try {
      const { startDate, endDate } = req.query;
  
      if (!startDate || !endDate) {
        return res.status(400).json({
          status: "failed",
          message: "Please provide both startDate and endDate in the query parameters.",
        });
      }
  
      // Convert startDate and endDate to Date objects
      const startTime = new Date(startDate);
      const endTime = new Date(endDate);
  
      if (isNaN(startTime) || isNaN(endTime)) {
        return res.status(400).json({
          status: "failed",
          message: "Invalid date format. Please use a valid date-time format (e.g. YYYY-MM-DDTHH:mm:ss).",
        });
      }
  
      // Find rooms where availability doesn't conflict with the given time range
      const rooms = await Room.find({
        availability: {
          $elemMatch: {
            $or: [
              {
                isBooked: false,
                startTime: { $gte: startTime, $lte: endTime },
              },
              {
                isBooked: false,
                endTime: { $gte: startTime, $lte: endTime },
              },
              {
                isBooked: false,
                startTime: { $lte: startTime },
                endTime: { $gte: endTime },
              },
            ],
          },
        },
      });
  
      res.status(200).json({ status: "succeeded", data: rooms });
    } catch (err) {
      res.status(500).json({ status: "failed", message: err.message });
    }
  };
  

// Get all booked rooms (at least one current/future booking)
exports.getBookedRooms = async (req, res) => {
  try {
    const now = new Date();
    const rooms = await Room.find({
      availability: {
        $elemMatch: {
          endTime: { $gte: now },
          isBooked: true,
        },
      },
    });
    res.status(200).json({ status: "succeeded", data: rooms });
  } catch (err) {
    res.status(500).json({ status: "failed", message: err.message });
  }
};

// Get rooms that will soon be available (bookings ending within next hour)
exports.getSoonAvailableRooms = async (req, res) => {
  try {
    const now = new Date();
    const fifteenMinutesLater = new Date(now.getTime() + 15 * 60 * 1000);

    const rooms = await Room.find({
      availability: {
        $elemMatch: {
          endTime: { $gte: now, $lte: fifteenMinutesLater },
          isBooked: true,
        },
      },
    });

    res.status(200).json({ status: "succeeded", data: rooms });
  } catch (err) {
    res.status(500).json({ status: "failed", message: err.message });
  }
};

exports.getBookings = async (req, res) => {
    try {
      const userId = req.user.id; 
  
      // Find all rooms where the user has made bookings
      const rooms = await Room.find({
        "availability.bookedBy": userId,
      });
  
      // Filter out availability slots that are not booked by the user
      const userBookings = rooms.map(room => ({
        roomName: room.name,
        bookedSlots: room.availability.filter(availability => 
          availability.bookedBy.toString() === userId.toString()
        )
      }));
  
      if (userBookings.length === 0) {
        return res.status(404).json({
          status: "failed",
          message: "You have no bookings.",
        });
      }
  
      res.status(200).json({
        status: "succeeded",
        data: userBookings,
      });
    } catch (err) {
      res.status(500).json({
        status: "failed",
        message: err.message,
      });
    }
  };

// Get bookings by userId param
exports.getBookingsByUserId = async (req, res) => {
  try {
    const userId = req.params.userId;

    // Find all rooms where the user has made bookings
    const rooms = await Room.find({
      "availability.bookedBy": userId,
    });

    // Filter out availability slots that are not booked by the user
    const userBookings = rooms.map(room => ({
      roomName: room.name,
      bookedSlots: room.availability.filter(availability => 
        availability.bookedBy.toString() === userId.toString()
      )
    }));

    if (userBookings.length === 0) {
      return res.status(404).json({
        status: "failed",
        message: "No bookings found for this user.",
      });
    }

    res.status(200).json({
      status: "succeeded",
      data: userBookings,
    });
  } catch (err) {
    res.status(500).json({
      status: "failed",
      message: err.message,
    });
  }
};
