const { Op } = require("sequelize");
const asyncHandler = require("../utils/asyncHandler");
const { success, failure } = require("../utils/apiResponse");
const { Message, User } = require("../models");

function conversationIdFor(userA, userB) {
  return [userA, userB].sort().join(":");
}

const getConversation = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const conversationId = conversationIdFor(req.user.id, userId);

  const messages = await Message.findAll({
    where: { conversationId },
    order: [["createdAt", "ASC"]],
  });

  await Message.update(
    { read: true },
    { where: { conversationId, receiverId: req.user.id, read: false } }
  );

  return success(res, 200, "Conversation fetched successfully.", { messages });
});

const listConversations = asyncHandler(async (req, res) => {
  const messages = await Message.findAll({
    where: {
      [Op.or]: [{ senderId: req.user.id }, { receiverId: req.user.id }],
    },
    order: [["createdAt", "DESC"]],
  });

  const seen = new Map();
  for (const m of messages) {
    if (!seen.has(m.conversationId)) {
      const otherUserId = m.senderId === req.user.id ? m.receiverId : m.senderId;
      seen.set(m.conversationId, { conversationId: m.conversationId, otherUserId, lastMessage: m });
    }
  }

  const conversations = Array.from(seen.values());
  const otherUserIds = conversations.map((c) => c.otherUserId);
  const users = await User.findAll({
    where: { id: { [Op.in]: otherUserIds } },
    attributes: ["id", "name", "role", "avatarUrl"],
  });
  const userMap = new Map(users.map((u) => [u.id, u]));

  const result = conversations.map((c) => ({
    ...c,
    otherUser: userMap.get(c.otherUserId) || null,
  }));

  return success(res, 200, "Conversations fetched successfully.", { conversations: result });
});

const sendMessage = asyncHandler(async (req, res) => {
  const { receiverId, content } = req.body;
  if (!receiverId || !content) return failure(res, 400, "receiverId and content are required.");

  const receiver = await User.findByPk(receiverId);
  if (!receiver) return failure(res, 404, "Recipient not found.");

  const conversationId = conversationIdFor(req.user.id, receiverId);
  const message = await Message.create({
    conversationId,
    senderId: req.user.id,
    receiverId,
    content,
  });

  const { getIO } = require("../sockets");
  const io = getIO();
  if (io) io.to(`user:${receiverId}`).emit("message:new", message);

  return success(res, 201, "Message sent successfully.", { message });
});

module.exports = { getConversation, listConversations, sendMessage };
