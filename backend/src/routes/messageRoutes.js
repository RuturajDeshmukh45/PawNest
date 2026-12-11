const router = require("express").Router();
const controller = require("../controllers/messageController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);

router.get("/", controller.listConversations);
router.get("/:userId", controller.getConversation);
router.post("/", controller.sendMessage);

module.exports = router;
