
const Booking = require('../models/Booking');
const Timetable = require('../models/Timetable');

exports.getRoomAvailability = async function(roomId, date) {
  const day = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][date.getDay()];
  
  // Get all bookings for this room on this date
  const startOfDay = new Date(date);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(date);
  endOfDay.setHours(23, 59, 59, 999);
  
  const bookings = await Booking.find({
    room: roomId,
    status: 'active',
    startTime: { $lt: endOfDay },
    endTime: { $gt: startOfDay }
  });
  
  // Get all timetable sessions for this room on this day
  const timetables = await Timetable.find({
    'sessions.room': roomId,
    'sessions.day': day
  });
  
  // Combine both bookings and timetable sessions
  const busySlots = [];
  
  // Add bookings
  bookings.forEach(booking => {
    busySlots.push({
      start: booking.startTime,
      end: booking.endTime,
      type: 'booking',
      purpose: booking.purpose
    });
  });
  
  // Add timetable sessions
  timetables.forEach(timetable => {
    timetable.sessions.forEach(session => {
      if (session.day === day) {
        const [startHour, startMinute] = session.startTime.split(':').map(Number);
        const [endHour, endMinute] = session.endTime.split(':').map(Number);
        
        const startTime = new Date(date);
        startTime.setHours(startHour, startMinute, 0, 0);
        
        const endTime = new Date(date);
        endTime.setHours(endHour, endMinute, 0, 0);
        
        busySlots.push({
          start: startTime,
          end: endTime,
          type: 'lecture',
          module: timetable.module
        });
      }
    });
  });
  
  // Sort by start time
  busySlots.sort((a, b) => a.start - b.start);
  
  return busySlots;
};