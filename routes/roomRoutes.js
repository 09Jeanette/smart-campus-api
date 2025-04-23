const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const roomMiddleware = require('../middleware/roomMiddleware');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('admin'), roomMiddleware.validateRoomInput, roomController.createRoom);
router.get('/',  protect,roomController.getRooms);
router.put('/:id/availability',protect, roomMiddleware.checkRoomConflict, roomController.updateAvailability);

module.exports = router;