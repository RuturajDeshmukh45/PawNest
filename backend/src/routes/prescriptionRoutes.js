const router = require("express").Router();
const controller = require("../controllers/prescriptionController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.put("/:id", controller.updatePrescription);

module.exports = router;
