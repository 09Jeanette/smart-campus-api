const Booking = require("../models/Booking");
const Room = require("../models/Room");

exports.scheduleBookingCompletion = function (bookingId, endTime, roomId) {
  const triggerTime = new Date(endTime);

  // Log the current time and the trigger time for testing
  const currentTime = new Date(); // Get the current time
  currentTime.setHours(currentTime.getHours() + 2); // Add 2 hours

  console.log("Current Time:", currentTime.toISOString());
  console.log("Scheduled Time for Completion:", triggerTime.toISOString());

  // Check if the scheduled time is in the past
  if (triggerTime <= currentTime) {
    console.error(
      "Error: The scheduled time is already in the past. Booking cannot be scheduled."
    );
    throw new Error("The scheduled time cannot be in the past.");
  }

  const delay = triggerTime - currentTime; // Calculate delay in milliseconds

  console.log(`Scheduling job in ${delay / 1000} seconds...`);

  setTimeout(async function () {
    try {
      console.log("Time is up! Job started at:", new Date().toISOString());

      const booking = await Booking.findByIdAndUpdate(
        bookingId,
        { status: "completed" },
        { new: true }
      );

      if (!booking) {
        console.log("No booking found");
        return;
      }

      console.log("Booking updated:", booking);

      // Check if there are no other active bookings for this room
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
        console.log("Room marked as available");
      }

      // Update room occupancy
      const room = await Room.findById(roomId);
      if (room) {
        const newOccupancy = Math.max(0, room.currentOccupancy - 1);
        await Room.findByIdAndUpdate(roomId, {
          currentOccupancy: newOccupancy,
          isAvailable: newOccupancy < room.capacity,
          availableFrom: new Date(),
          availableUntil: null,
        });
        console.log("Room occupancy updated");
      }
    } catch (err) {
      console.error("Error updating booking status:", err);
    }
  }, delay);
};

// Check if time slot overlaps any existing active bookings
exports.checkRoomAvailability = async function (roomId, startTime, endTime) {
  const conflict = await Booking.findOne({
    room: roomId,
    status: "active",
    startTime: { $lt: new Date(endTime) },
    endTime: { $gt: new Date(startTime) },
  });

  return !conflict;
};
