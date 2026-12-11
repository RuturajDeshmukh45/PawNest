const router = require("express").Router();
const controller = require("../controllers/appointmentController");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/auth");
const {
  createAppointmentSchema,
  updateAppointmentStatusSchema,
} = require("../validators/appointmentValidators");

router.use(authenticate);

router.post(
  "/",
  authorize("owner", "admin"),
  validate(createAppointmentSchema),
  controller.createAppointment
);
router.get("/", controller.listMyAppointments);
router.get("/availability", controller.getVetAvailability);
router.get("/:id", controller.getAppointmentById);
router.patch(
  "/:id/status",
  validate(updateAppointmentStatusSchema),
  controller.updateAppointmentStatus
);

module.exports = router;
