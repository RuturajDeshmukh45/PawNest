const router = require("express").Router();
const controller = require("../controllers/medicalRecordController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.put("/:id", controller.updateMedicalRecord);
router.delete("/:id", controller.deleteMedicalRecord);

module.exports = router;
