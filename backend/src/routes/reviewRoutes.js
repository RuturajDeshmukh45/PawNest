const router = require("express").Router();
const controller = require("../controllers/reviewController");
const { authenticate, authorize } = require("../middleware/auth");

router.use(authenticate);

router.post("/", authorize("owner"), controller.createReview);

module.exports = router;
