const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { Notification } = require("../models");

const listMyNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.findAll({
    where: { userId: req.user.id },
    order: [["createdAt", "DESC"]],
    limit: 50,
  });
  return success(res, 200, "Notifications fetched successfully.", { notifications });
});

const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findByPk(req.params.id);
  if (!notification) return failure(res, 404, "Notification not found.");
  if (notification.userId !== req.user.id) return failure(res, 403, "Access denied.");
  await notification.update({ isRead: true });
  return success(res, 200, "Notification marked as read.", { notification });
});

const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.update({ isRead: true }, { where: { userId: req.user.id, isRead: false } });
  return success(res, 200, "All notifications marked as read.");
});

module.exports = { listMyNotifications, markAsRead, markAllAsRead };
