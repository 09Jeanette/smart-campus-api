const express = require("express");
const router = express.Router();
const {
  register,
  login,
  verifyToken,
  getAllAccounts,
  getOwnAccount,
  editAccount,
  deleteAccount,
  setAccountStatus,
} = require("../controllers/authController");
const { protect, authorize } = require('../middleware/auth');

router.post("/register", register);
router.post("/login", login);
router.get("/verify-token", verifyToken);

router.get('/me', protect, getOwnAccount);
router.put('/edit/:id', protect, editAccount);
router.delete('/delete/:id', protect, deleteAccount);
router.patch('/status/:id', protect, setAccountStatus);

// Admin only
router.get('/all', protect, getAllAccounts);

module.exports = router;
