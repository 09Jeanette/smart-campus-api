const User = require('../models/User');
const Booking = require('../models/Booking');
const Maintenance = require('../models/Maintenance');

// GET /api/admin/users
const getUsers = async (req, res) => {
  const users = await User.find();
  res.json(users);
};

// GET /api/admin/analytics
const getAnalytics = async (req, res) => {
  const bookings = await Booking.find();
  const count = bookings.length;
  // add more stats 
  res.json({ totalBookings: count });
};

// PUT /api/admin/maintenance/:id
const updateMaintenance = async (req, res) => {
  const { status, assignedTo } = req.body;
  const maintenance = await Maintenance.findById(req.params.id);

  if (!maintenance) {
    return res.status(404).json({ message: 'Maintenance request not found' });
  }

  maintenance.status = status || maintenance.status;
  maintenance.assignedTo = assignedTo || maintenance.assignedTo;

  const updated = await maintenance.save();
  res.json(updated);
};

module.exports = { getUsers, getAnalytics, updateMaintenance };
