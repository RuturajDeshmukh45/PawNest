const router = require("express").Router();
const controller = require("../controllers/adminController");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate, authorize("admin"));

router.get("/dashboard", controller.dashboardStats);
router.get("/users", controller.listUsers);
router.patch("/users/:id/toggle-active", controller.toggleUserActive);
router.get("/vets/pending", controller.listPendingVets);
router.patch("/vets/:id/verify", controller.reviewVetVerification);

module.exports = router;
