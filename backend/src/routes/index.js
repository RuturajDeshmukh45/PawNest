const router = require("express").Router();

router.use("/auth", require("./authRoutes"));
router.use("/pets", require("./petRoutes"));
router.use("/medical-records", require("./medicalRecordRoutes"));
router.use("/vaccinations", require("./vaccinationRoutes"));
router.use("/prescriptions", require("./prescriptionRoutes"));
router.use("/vets", require("./vetRoutes"));
router.use("/appointments", require("./appointmentRoutes"));
router.use("/notifications", require("./notificationRoutes"));
router.use("/messages", require("./messageRoutes"));
router.use("/reviews", require("./reviewRoutes"));
router.use("/admin", require("./adminRoutes"));
router.use("/uploads", require("./uploadRoutes"));

router.get("/health", (req, res) => res.json({ success: true, message: "PawNest API is healthy." }));

module.exports = router;
