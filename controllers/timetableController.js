const Timetable = require('../models/Timetable');
const Module = require('../models/Module');
const User = require('../models/User');

// Create timetable for a module (Admin only)
exports.createTimetable = async (req, res, next) => {
  try {
    const { moduleId } = req.params;
    const { sessions } = req.body;
    
    // Verify module exists
    const module = await Module.findById(moduleId);
    if (!module) {
      return res.status(404).json({ message: 'Module not found' });
    }
    
    // Create timetable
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

// Get combined timetable for a user
exports.getUserTimetable = async (req, res, next) => {
  try {
    const requestedUserId = req.params.userId;
    const currentUserId = req.user._id;
    const currentUserRole = req.user.role;

    // Authorization check
    if (requestedUserId && requestedUserId !== currentUserId.toString() && 
        currentUserRole !== 'admin' && currentUserRole !== 'lecturer') {
      return res.status(403).json({ 
        message: 'Access denied - You can only view your own timetable' 
      });
    }

    const userId = requestedUserId || currentUserId;
    
    // Get user with registered modules
    const user = await User.findById(userId).populate('modulesRegistered');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Get timetables for all registered modules
    const timetables = await Timetable.find({
      module: { $in: user.modulesRegistered }
    }).populate('module', 'moduleName subjectCode');
    
    // Combine all sessions with module info
    const combinedTimetable = timetables.flatMap(timetable => {
      return timetable.sessions.map(session => ({
        ...session.toObject(),
        moduleName: timetable.module.moduleName,
        subjectCode: timetable.module.subjectCode
      }));
    });
    
    // Sort by day and time
    const dayOrder = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    combinedTimetable.sort((a, b) => {
      if (dayOrder.indexOf(a.day) !== dayOrder.indexOf(b.day)) {
        return dayOrder.indexOf(a.day) - dayOrder.indexOf(b.day);
      }
      return a.startTime.localeCompare(b.startTime);
    });
    
    res.json({
      user: {
        name: user.name,
        surname: user.surname,
        studentNumber: user.studentNumber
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