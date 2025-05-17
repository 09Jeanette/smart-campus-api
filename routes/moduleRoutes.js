const express = require('express');
const router = express.Router();
const { protect ,authorize} = require('../middleware/auth'); 
const {
  createModule,
  registerModule,
  addContentToModule,
  viewModules,
  deleteModule,
  viewAllModulesByAdmin,
  editModule
} = require('../controllers/moduleController');

// Admin creates a module
router.post('/create', protect,  authorize('admin'), createModule);

router.delete('/:moduleId', protect, authorize('admin'), deleteModule);
// Register for a module (both lecturers and students can register)
router.post('/register', protect, registerModule);

// Lecturers add content to their modules
router.post('/add/content', protect, addContentToModule);

// View the modules that the user is registered for (students and lecturers)
router.get('/view', protect, viewModules);

router.get('/all-modules',protect,viewAllModulesByAdmin);

router.put('/edit/:moduleId', protect,editModule);

module.exports = router;
