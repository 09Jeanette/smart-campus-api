const Room = require('../models/Room');

exports.validateRoomInput = function(req, res, next) {
  const { name, capacity, building } = req.body;
  
  if (!name || !capacity || !building) {
    return res.status(400).json({ 
      success: false,
      message: 'Name, capacity and building are required' 
    });
  }

  if (capacity < 1) {
    return res.status(400).json({
      success: false,
      message: 'Capacity must be at least 1'
    });
  }

  next();
};

exports.checkRoomConflict = async function(req, res, next) {
    try {
      const { date, startTime, endTime } = req.body;
  
      const start = new Date(`${date}T${startTime}:00`);
      const end = new Date(`${date}T${endTime}:00`);
  
      const room = await Room.findOne({
        _id: req.params.id,
        'availability': {
          $elemMatch: {
            startTime: { $lte: end },
            endTime: { $gte: start },
            isBooked: true
          }
        }
      });
  
      if (room) {
        return res.status(409).json({
          success: false,
          message: 'Room is already booked for the selected time slot'
        });
      }
  
      next();
    } catch (err) {
      next(err);
    }
  };
  