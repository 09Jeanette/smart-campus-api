const Maintenance = require('../models/Maintenance');
const Room = require('../models/Room');


exports.submitIssue = async (req, res) => {
  try {
    const { issue, roomId, roomName } = req.body;

    if (!issue) {
      return res.status(400).json({
        status: 'failed',
        message: 'Issue description is required',
      });
    }

    if (!roomId && !roomName) {
      return res.status(400).json({
        status: 'failed',
        message: 'Either roomId or roomName is required',
      });
    }

    let resolvedRoomId = roomId || null;
    let resolvedRoomName = roomName || null;

    // Validate room existence
    if (roomId) {
      const room = await Room.findById(roomId);
      if (!room) {
        return res.status(404).json({
          status: 'failed',
          message: 'Room with provided ID not found',
        });
      }
      resolvedRoomName = room.name;
    } else if (roomName) {
      const room = await Room.findOne({ name: roomName.trim() });
      if (!room) {
        return res.status(404).json({
          status: 'failed',
          message: 'Room with provided name not found',
        });
      }
      resolvedRoomId = room._id;
    }

    const newIssue = new Maintenance({
      userId: req.user._id,
      roomId: resolvedRoomId,
      roomName: resolvedRoomName,
      issue,
      status: 'pending',
    });

    await newIssue.save();

    res.status(201).json({
      status: 'succeeded',
      data: newIssue,
    });

  } catch (err) {
    res.status(500).json({
      status: 'failed',
      message: err.message,
    });
  }
};

  
exports.updateIssueStatus = async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
  
      if (!['pending', 'in progress', 'resolved'].includes(status)) {
        return res.status(400).json({
          status: 'failed',
          message: 'Invalid status value',
        });
      }
  
      const issue = await Maintenance.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );
  
      if (!issue) {
        return res.status(404).json({
          status: 'failed',
          message: 'Issue not found',
        });
      }
  
      res.status(200).json({
        status: 'succeeded',
        data: issue,
      });
    } catch (err) {
      res.status(500).json({
        status: 'failed',
        message: err.message,
      });
    }
  };
  

  exports.getIssuesByUserId = async (req, res) => {
    try {
      const userId = req.user._id; 
  
      const issues = await Maintenance.find({ userId });
  
      if (issues.length === 0) {
        return res.status(404).json({
          status: 'failed',
          message: 'No maintenance issues found for this user.',
        });
      }
  
      res.status(200).json({
        status: 'succeeded',
        data: issues,
      });
    } catch (err) {
      res.status(500).json({
        status: 'failed',
        message: err.message,
      });
    }
  };
  

  exports.getAllIssues = async (req, res) => {
    try {
      const issues = await Maintenance.find().populate('userId', 'name email role');
  
      if (issues.length === 0) {
        return res.status(404).json({
          status: 'failed',
          message: 'No maintenance issues found.',
        });
      }
  
      res.status(200).json({
        status: 'succeeded',
        data: issues,
      });
    } catch (err) {
      res.status(500).json({
        status: 'failed',
        message: err.message,
      });
    }
  };
  