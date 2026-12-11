const { Server } = require("socket.io");
const { verifyAccessToken } = require("../utils/jwt");
const { Message } = require("../models");

let io = null;

function initSockets(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || "*",
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error("Authentication required."));
      const decoded = verifyAccessToken(token);
      socket.userId = decoded.sub;
      next();
    } catch (err) {
      next(new Error("Invalid or expired token."));
    }
  });

  io.on("connection", (socket) => {
    socket.join(`user:${socket.userId}`);

    socket.on("chat:send", async ({ receiverId, content }) => {
      if (!receiverId || !content) return;
      try {
        const conversationId = [socket.userId, receiverId].sort().join(":");
        const message = await Message.create({
          conversationId,
          senderId: socket.userId,
          receiverId,
          content,
        });
        io.to(`user:${receiverId}`).emit("message:new", message);
        io.to(`user:${socket.userId}`).emit("message:new", message);
      } catch (err) {
        socket.emit("error", { message: "Failed to send message." });
      }
    });

    socket.on("typing", ({ receiverId }) => {
      if (receiverId) io.to(`user:${receiverId}`).emit("typing", { fromUserId: socket.userId });
    });

    socket.on("disconnect", () => {
      socket.leave(`user:${socket.userId}`);
    });
  });

  return io;
}

function getIO() {
  return io;
}

module.exports = { initSockets, getIO };
