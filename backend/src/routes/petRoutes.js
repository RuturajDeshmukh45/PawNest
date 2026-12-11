const router = require("express").Router();
const controller = require("../controllers/petController");
const medicalController = require("../controllers/medicalRecordController");
const vaccinationController = require("../controllers/vaccinationController");
const prescriptionController = require("../controllers/prescriptionController");
const validate = require("../middleware/validate");
const { authenticate, authorize } = require("../middleware/auth");
const { createPetSchema, updatePetSchema } = require("../validators/petValidators");

router.use(authenticate);

router.post("/", authorize("owner", "admin"), validate(createPetSchema), controller.createPet);
router.get("/", authorize("owner", "admin"), controller.getMyPets);
router.get("/:id", controller.getPetById);
router.get("/:id/emergency", controller.getEmergencyInfo);
router.put("/:id", validate(updatePetSchema), controller.updatePet);
router.delete("/:id", controller.deletePet);

// Nested: medical records
router.post("/:petId/medical-records", medicalController.createMedicalRecord);
router.get("/:petId/medical-records", medicalController.listMedicalRecords);

// Nested: vaccinations
router.post("/:petId/vaccinations", vaccinationController.createVaccination);
router.get("/:petId/vaccinations", vaccinationController.listVaccinations);

// Nested: prescriptions
router.post("/:petId/prescriptions", prescriptionController.createPrescription);
router.get("/:petId/prescriptions", prescriptionController.listPrescriptions);

module.exports = router;
