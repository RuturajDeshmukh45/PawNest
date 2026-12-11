const router = require("express").Router();
const controller = require("../controllers/vaccinationController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/upcoming", controller.listUpcomingForOwner);
router.put("/:id", controller.updateVaccination);
router.delete("/:id", controller.deleteVaccination);

module.exports = router;
