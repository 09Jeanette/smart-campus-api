const express = require("express");
const router = express.Router();
const timetableController = require("../controllers/timetableController");
const { protect, authorize } = require("../middleware/auth");

// Admin-only routes
router.post(
  "/modules/:moduleId/timetable",
  protect,
  authorize("admin"),
  timetableController.createTimetable
);

router.put(
  "/timetable/:timetableId",
  protect,
  authorize("admin"),
  timetableController.updateTimetable
);

router.delete(
  "/timetable/:timetableId",
  protect,
  authorize("admin"),
  timetableController.deleteTimetable
);

// Available to all authenticated users
router.get(
  "/modules/:moduleId/timetable",
  timetableController.getModuleTimetable
);

router.get("/users/:userId/timetable", timetableController.getUserTimetable);

router.get("/me/timetable", timetableController.getUserTimetable);

module.exports = router;
