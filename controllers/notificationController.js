const Notification = require('../models/Notification');
const User = require('../models/User');  // Assuming you have a User model to get registered users
const Module = require('../models/Module'); // Assuming you have a Module model

exports.sendNotification = async (req, res) => {
    const { content, module } = req.body;
  
    try {
      // If a module is provided, find all users registered for that module
      let usersToNotify = [];
  
      if (module) {
        // Find the module by its ID and populate the registeredUsers field
        const moduleData = await Module.findById(module).populate('registeredUsers');
        if (!moduleData) {
          return res.status(404).json({ status: 'failed', message: 'Module not found' });
        }
  
        // Populate the registered users
        usersToNotify = moduleData.registeredUsers; // Access the populated users array
      } else {
        // Send a general notification to all users if no module is provided
        usersToNotify = await User.find({});
      }
  
      // Create notifications for all users
      const notifications = [];
      for (let user of usersToNotify) {
        const notification = new Notification({
          user: user._id,
          content,
          module,  // Optional module information
        });
  
        await notification.save();
        notifications.push(notification);
      }
  
      res.status(201).json({
        status: 'succeeded',
        message: 'Notifications sent successfully to all users.',
        notifications,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ status: 'failed', message: 'Server error' });
    }
  };
  

// Controller to get notifications for a user, optionally filtered by module
exports.getNotifications = async (req, res) => {
  const userId = req.user._id; // Assuming user information is added via authentication middleware
  const { module } = req.query; // Optional query parameter to filter notifications by module

  try {
    let query = { user: userId };

    // If a module is provided, filter notifications by module
    if (module) {
      query.module = module;
    }

    const notifications = await Notification.find(query).sort({ createdAt: -1 });

    if (notifications.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'No notifications found.' });
    }

    res.status(200).json({ status: 'succeeded', notifications });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'failed', message: 'Server error' });
  }
};

// Controller to mark a notification as read
exports.markAsRead = async (req, res) => {
  const notificationId = req.params.id;

  try {
    const notification = await Notification.findById(notificationId);

    if (!notification) {
      return res.status(404).json({ status: 'failed', message: 'Notification not found' });
    }

    // Mark the notification as read
    notification.read = true;
    await notification.save();

    res.status(200).json({ status: 'succeeded', message: 'Notification marked as read' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'failed', message: 'Server error' });
  }
};

// Controller to edit a notification
exports.editNotification = async (req, res) => {
  const { notificationId,newContent } = req.body;

  try {
    const notification = await Notification.findById(notificationId);

    if (!notification) {
      return res.status(404).json({ status: 'failed', message: 'Notification not found' });
    }

    // Update the notification content
    notification.content = newContent;
    await notification.save();

    res.status(200).json({
      status: 'succeeded',
      message: 'Notification updated successfully.',
      notification,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'failed', message: 'Server error' });
  }
};


exports.getAllNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({})
      .populate('user', 'name email') 
      .populate('module', 'name')    
      .sort({ createdAt: -1 });       

    if (notifications.length === 0) {
      return res.status(404).json({ status: 'failed', message: 'No notifications found.' });
    }

    res.status(200).json({
      status: 'succeeded',
      notifications,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: 'failed', message: 'Server error' });
  }
};


