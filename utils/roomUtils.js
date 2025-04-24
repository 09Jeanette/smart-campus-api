const Room = require('../models/Room');
const schedule = require('node-schedule');

// Auto-reset availability after booking period ends
exports.scheduleAvailabilityReset = function(roomId, endTime) {
  schedule.scheduleJob(new Date(endTime), async function() {
    await Room.updateOne(
      { _id: roomId, 'availability.endTime': endTime },
      { $set: { 'availability.$.isBooked': false } }
    );
    console.log(`Reset availability for room ${roomId}`);
  });
};

// Check room availability
exports.checkAvailability = async function(roomId, date, startTime, endTime) {
    const start = new Date(`${date}T${startTime}:00`);
    const end = new Date(`${date}T${endTime}:00`);
  
    const room = await Room.findOne({
      _id: roomId,
      availability: {
        $elemMatch: {
          startTime: { $lte: end },
          endTime: { $gte: start },
          isBooked: true
        }
      }
    });
  
    return !room; // Returns true if room is available
  };
  