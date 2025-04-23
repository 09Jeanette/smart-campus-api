const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const roomMiddleware = require('../middleware/roomMiddleware');

router.post('/', roomMiddleware.validateRoomInput, roomController.createRoom);
router.get('/', roomController.getRooms);
router.put('/:id/availability', roomMiddleware.checkRoomConflict, roomController.updateAvailability);

module.exports = router;