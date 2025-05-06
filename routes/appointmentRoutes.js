const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

// Route for students to book an appointment
router.post('/book',protect,authorize('student'), appointmentController.bookAppointment);

// Route for lecturers to respond to appointments (accept/decline)
router.post('/respond',protect,authorize('lecturer'), appointmentController.respondToAppointment);

// Route for students to view their appointments
router.get('/myAppointments',protect,authorize('student,lecturer'), appointmentController.viewAppointments);

router.get('/lecturer/appointments', protect,authorize('lecturer'), appointmentController.viewLecturerAppointments);


module.exports = router;
