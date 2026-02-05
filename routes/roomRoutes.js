const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');


// Create a new room (Admin only)
router.post('/',
  protect,
  authorize('admin'),
  roomController.createRoom
);

// Get all rooms
router.get('/',
  protect,
  roomController.getRooms
);

// Get available rooms by type
router.get('/available',
  protect,
  roomController.getAvailableRoomsByType
);

router.get('/:roomId/availability', protect, roomController.getRoomAvailability);

// Update room details (Admin only)
router.put('/:id',
  protect,
  authorize('admin'),
  roomController.updateRoom
);



// Delete room (Admin only)
router.delete('/:id',
  protect,
  authorize('admin'),
  roomController.deleteRoom
);

module.exports = router;