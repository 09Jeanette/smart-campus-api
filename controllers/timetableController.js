const Timetable = require('../models/Timetable');
const Module = require('../models/Module');
const Room = require('../models/Room');

// Create timetable for a module (Admin only)
exports.createTimetable = async (req, res, next) => {
  try {
    const { moduleId } = req.params;
    const { sessions } = req.body;

    // 1. Check if module exists
    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }

    // 2. Validate that each roomName in sessions exists in the Room collection
    for (const session of sessions) {
      const roomExists = await Room.findOne({ name: session.roomName });
      if (!roomExists) {
        return res.status(400).json({
          message: `Room "${session.roomName}" does not exist in the system`
        });
      }
    }

    // 3. Create timetable
    const timetable = new Timetable({
      module: moduleId,
      sessions,
      createdBy: req.user._id
    });

    await timetable.save();
    res.status(201).json(timetable);

  } catch (error) {
    next(error);
  }
};

// Get timetable for a specific module
exports.getModuleTimetable = async (req, res, next) => {
  try {
    const { moduleId } = req.params;
    const userId = req.user._id;

    // Verify user is registered for this module
    const module = await Module.findOne({
      _id: moduleId,
      registeredUsers: userId
    });

    if (!module) {
      return res.status(403).json({ 
        message: 'Access denied - You are not registered for this module' 
      });
    }
    
    const timetable = await Timetable.findOne({ module: moduleId })
      .populate('module', 'moduleName subjectCode')
      .populate('createdBy', 'name surname');
      
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found for this module' });
    }
    
    res.json(timetable);
  } catch (error) {
    next(error);
  }
};

exports.getUserTimetable = async (req, res, next) => {
  try {
    const userId = req.user._id;

    
    const modules = await Module.find({ registeredUsers: userId });

    if (!modules || modules.length === 0) {
      return res.status(404).json({ message: 'You are not registered for any modules.' });
    }

    const moduleIds = modules.map(m => m._id);

    // 2. Fetch timetables for these modules
    const timetables = await Timetable.find({
      module: { $in: moduleIds }
    }).populate('module', 'moduleName subjectCode');

    // 3. Combine all sessions with module info
    const combinedTimetable = timetables.flatMap(timetable =>
      timetable.sessions.map(session => ({
        ...session.toObject(),
        moduleName: timetable.module.moduleName,
        subjectCode: timetable.module.subjectCode
      }))
    );

    // 4. Sort by day and time
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    combinedTimetable.sort((a, b) => {
      const dayDiff = dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
      return dayDiff !== 0 ? dayDiff : a.startTime.localeCompare(b.startTime);
    });

    // 5. Return response
    res.json({
      user: {
        name: req.user.name,
        surname: req.user.surname,
        studentNumber: req.user.studentNumber
      },
      timetable: combinedTimetable
    });

  } catch (error) {
    next(error);
  }
};


// Update timetable (Admin only)
exports.updateTimetable = async (req, res, next) => {
  try {
    const { timetableId } = req.params;
    const { sessions } = req.body;
    
    const timetable = await Timetable.findById(timetableId);
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }
    
    timetable.sessions = sessions;
    await timetable.save();
    
    res.json(timetable);
  } catch (error) {
    next(error);
  }
};

// Delete timetable (Admin only)
exports.deleteTimetable = async (req, res, next) => {
  try {
    const { timetableId } = req.params;
    
    const timetable = await Timetable.findByIdAndDelete(timetableId);
    if (!timetable) {
      return res.status(404).json({ message: 'Timetable not found' });
    }
    
    res.json({ message: 'Timetable deleted successfully' });
  } catch (error) {
    next(error);
  }
};