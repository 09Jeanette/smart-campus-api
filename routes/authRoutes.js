
const express = require('express');
const router = express.Router();
const { register, login,getUserProfile, updateUserProfile,deleteUserProfile} = require('../controllers/authController');

router.post('/register', register);
router.post('/login', login);


router.get("/profile", protect, getUserProfile);
router.put("/profile", protect, updateUserProfile);
router.delete("/profile", protect, deleteUserProfile);

module.exports = router;
