const Booking = require('../models/Booking');
const Room = require('../models/Room');
const schedule = require('node-schedule');

// Auto-update booking status after booking period ends
exports.scheduleBookingCompletion = function(bookingId, endTime) {
  schedule.scheduleJob(new Date(endTime), async function() {
    try {
      const booking = await Booking.findByIdAndUpdate(
        bookingId,
        { status: 'completed' },
        { new: true }
      );

      if (!booking) return;

      // Check if there are no other active bookings for this room
      const activeBookings = await Booking.countDocuments({
        room: booking.room,
        status: 'active'
      });

      if (activeBookings === 0) {
        await Room.findByIdAndUpdate(booking.room, {
          isAvailable: true,
          availableFrom: new Date(),
          availableUntil: null
        });
      }
    } catch (err) {
      console.error('Error updating booking status:', err);
    }
  });
};

// Check room availability for a time slot
exports.checkRoomAvailability = async function(roomId, startTime, endTime) {
  const conflictingBooking = await Booking.findOne({
    room: roomId,
    status: 'active',
    $or: [
      { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
    ]
  });

  return !conflictingBooking;
};