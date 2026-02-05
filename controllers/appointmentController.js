const Appointment = require("../models/Appointment");
const Notification = require("../models/Notification");
const Module = require("../models/Module");

exports.bookAppointment = async (req, res) => {
    const { lecturerId, moduleId, date } = req.body;
    const student = req.user;
  
    if (!student || !student._id) {
      return res.status(401).json({ status: 'failed', message: 'Unauthorized: User not found.' });
    }
  
    try {
        const appointmentTime = new Date(date);

        // Look for exact same time match (including seconds and milliseconds)
        const existingAppointment = await Appointment.findOne({
          student: student._id,
          date: appointmentTime,
        });
  
      if (existingAppointment) {
        return res.status(400).json({ status: 'failed', message: 'You already have an appointment at this time.' });
      }
  
      // ✅ Ensure module exists
      const moduleDoc = await Module.findById(moduleId);
      if (!moduleDoc) {
        return res.status(404).json({ status: 'failed', message: 'Module not found.' });
      }
      else{
        console.log("found",moduleId)
      }
  
      // ✅ Create appointment
      const appointment = new Appointment({
        student: student._id,
        lecturer: lecturerId,
        module: moduleId,
        date,
      });
  
      await appointment.save();
  
     
      const notificationContent = `Student ${student.studentNumber} has booked an appointment for module ${moduleDoc.moduleName} on ${date}.`;
  
      const notification = new Notification({
        user: lecturerId,
        content: notificationContent,
        module: moduleId,
      });
  
      await notification.save();
  
      res.status(201).json({
        status: 'succeeded',
        message: 'Appointment booked successfully.',
        appointment,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ status: 'failed', message: 'Server error' });
    }
  };
  

// Controller for lecturers to accept or decline appointments
exports.respondToAppointment = async (req, res) => {
  const { appointmentId, status } = req.body;
  const user = req.user; // User object from middleware (authenticated user)

  if (!["accepted", "declined"].includes(status)) {
    return res
      .status(400)
      .json({ status: "failed", message: "Invalid status." });
  }

  try {
    // Find the appointment by ID
    const appointment = await Appointment.findById(appointmentId);

    if (!appointment) {
      return res
        .status(404)
        .json({ status: "failed", message: "Appointment not found." });
    }

    // Ensure the user is the lecturer for the appointment
    if (appointment.lecturer.toString() !== user._id.toString()) {
      return res
        .status(403)
        .json({
          status: "failed",
          message: "You can only respond to appointments for your modules.",
        });
    }

    // Update the appointment status
    appointment.status = status;
    await appointment.save();

    // Notify the student
    const notificationContent = `Your appointment with ${user.name} for module ${appointment.module} has been ${status}.`;
    const notification = new Notification({
      user: appointment.student,
      content: notificationContent,
      module: appointment.module._id
    });

    await notification.save();

    res
      .status(200)
      .json({
        status: "succeeded",
        message: `Appointment ${status} successfully.`,
      });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};

// Controller for students to view their appointments
exports.viewAppointments = async (req, res) => {
  const user = req.user; // User object from middleware (authenticated user)

  try {
    // Find appointments for the student
    const appointments = await Appointment.find({ student: user._id })
      .populate("lecturer")
      .populate("module");

    if (appointments.length === 0) {
      return res
        .status(404)
        .json({ status: "failed", message: "No appointments found." });
    }

    res.status(200).json({ status: "succeeded", appointments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};

// Controller for lecturers to view all appointments booked for their modules
exports.viewLecturerAppointments = async (req, res) => {
  const lecturer = req.user; // Authenticated lecturer

  try {
    const appointments = await Appointment.find({ lecturer: lecturer._id })
      .populate("student") // Get student details
      .populate("module"); // Get module details

    if (appointments.length === 0) {
      return res
        .status(404)
        .json({
          status: "failed",
          message: "No appointments found for your modules.",
        });
    }

    res.status(200).json({ status: "succeeded", appointments });
  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "failed", message: "Server error" });
  }
};
