const Room = require("../models/Room");
const Booking = require("../models/Booking");
const { getRoomAvailability } = require('../utils/roomUtils');

// Create a new room (Admin only)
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

// Get available rooms by type
exports.getAvailableRoomsByType = async (req, res) => {
  try {
    const { type } = req.query;
    
    const query = { isAvailable: true };
    if (type) {
      query.type = type;
    }

    const rooms = await Room.find(query);
    res.status(200).json({ status: "succeeded", data: rooms });
  } catch (err) {
    res.status(500).json({ status: "failed", message: err.message });
  }
};

// Update room details (Admin only)
exports.updateRoom = async (req, res) => {
  try {
    const { 
      name, 
      capacity, 
      type, 
      building, 
      isAvailable, 
      availableFrom, 
      availableUntil, 
      imageUrl, 
      equipment 
    } = req.body;
    
    const roomId = req.params.id;

    const updateData = {
      ...(name && { name }),
      ...(capacity && { capacity }),
      ...(type && { type }),
      ...(building && { building }),
      ...(isAvailable !== undefined && { isAvailable }),
      ...(availableFrom && { availableFrom: new Date(availableFrom) }),
      ...(availableUntil && { availableUntil: new Date(availableUntil) }),
      ...(imageUrl && { imageUrl }),
      ...(equipment && { equipment })
    };

    const room = await Room.findByIdAndUpdate(
      roomId,
      updateData,
      { new: true, runValidators: true }
    );

    if (!room) {
      return res.status(404).json({ 
        status: "failed", 
        message: "Room not found" 
      });
    }

    res.status(200).json({ 
      status: "succeeded", 
      data: room,
      message: "Room updated successfully"
    });
  } catch (err) {
    res.status(400).json({ 
      status: "failed", 
      message: err.message 
    });
  }
};

// Delete a room (Admin only) - Updated version
exports.deleteRoom = async (req, res) => {
  try {
    const roomId = req.params.id;
    
    // Check for ANY bookings (active or past) for this room
    const hasAnyBookings = await Booking.exists({ room: roomId });

    if (hasAnyBookings) {
      return res.status(400).json({
        status: "failed",
        message: "Cannot delete room with existing booking history"
      });
    }

    const deletedRoom = await Room.findByIdAndDelete(roomId);

    if (!deletedRoom) {
      return res.status(404).json({ 
        status: "failed", 
        message: "Room not found" 
      });
    }

    res.status(200).json({ 
      status: "succeeded", 
      message: "Room deleted successfully",
      data: deletedRoom
    });
  } catch (err) {
    res.status(500).json({ 
      status: "failed", 
      message: err.message 
    });
  }
};

exports.getRoomAvailability = async (req, res) => {
  try {
    const { roomId } = req.params;
    const { date } = req.query;
    
    const checkDate = date ? new Date(date) : new Date();
    
    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ status: "failed", message: "Room not found" });
    }
    
    const availability = await getRoomAvailability(roomId, checkDate);
    
    return res.status(200).json({
      status: "succeeded",
      data: {
        room,
        date: checkDate,
        availability
      }
    });
  } catch (err) {
    return res.status(500).json({
      status: "failed",
      message: err.message
    });
  }
};