const router = require("express").Router();
const controller = require("../controllers/vetController");
const reviewController = require("../controllers/reviewController");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate);

router.get("/", controller.listVets);
router.get("/me/profile", authorize("vet"), controller.getMyVetProfile);
router.put("/me/profile", authorize("vet"), controller.updateMyVetProfile);
router.get("/:id", controller.getVetById);
router.get("/:vetId/reviews", reviewController.listVetReviews);

module.exports = router;
