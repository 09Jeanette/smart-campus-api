const User = require("../models/User");
const Module = require("../models/Module");
const Appointment = require("../models/Appointment");
const Notification = require("../models/Notification");

exports.getAdminStats = async (req, res) => {
  try {
    const [studentCount, lecturerCount, moduleCount, appointmentCount, notificationCount] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "lecturer" }),
      Module.countDocuments(),
      Appointment.countDocuments(),
      Notification.countDocuments()
    ]);

    res.status(200).json({
      status: "succeeded",
      stats: {
        students: studentCount,
        lecturers: lecturerCount,
        modules: moduleCount,
        appointments: appointmentCount,
        notifications: notificationCount
      }
    });
  } catch (err) {
    console.error("Admin Stats Error:", err);
    res.status(500).json({ status: "failed", message: "Server error while fetching stats." });
  }
};
