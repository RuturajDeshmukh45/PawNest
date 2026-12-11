const router = require("express").Router();
const controller = require("../controllers/notificationController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/", controller.listMyNotifications);
router.patch("/:id/read", controller.markAsRead);
router.patch("/read-all", controller.markAllAsRead);

module.exports = router;
