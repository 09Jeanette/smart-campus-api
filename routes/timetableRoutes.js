const express = require("express");
const router = express.Router();
const timetableController = require("../controllers/timetableController");
const { protect, authorize } = require("../middleware/auth");

// Admin-only routes
router.post(
  "/modules/:moduleId",
  protect,
  authorize("admin"),
  timetableController.createTimetable
);

router.put(
  "/:timetableId",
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
  "/modules/:moduleId",
  protect,
  timetableController.getModuleTimetable
);

router.get("/myTimetable", protect, timetableController.getUserTimetable);

module.exports = router;
