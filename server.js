// Main entry for backend

const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db.js');
const roomRoutes = require('./routes/roomRoutes');
const authRoutes =  require('./routes/authRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const moduleRoutes =  require('./routes/moduleRoutes');
const maintenanceRoutes = require('./routes/maintenanceRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const timetableRoutes = require('./routes/timetableRoutes');
const adminRoutes = require('./routes/admin');

dotenv.config();

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

app.use('/api/rooms', roomRoutes);
app.use('/api/auth',authRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/modules',moduleRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/appointments',appointmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/timetables', timetableRoutes);
app.use('/api/admin', adminRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.send('Smart Campus API is running...');
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
