import { io } from "socket.io-client";

let socket = null;

export function connectSocket() {
  const token = localStorage.getItem("pawnest_access_token");
  if (!token) return null;

  if (socket && socket.connected) return socket;

  socket = io("/", {
    path: "/socket.io",
    auth: { token },
    transports: ["websocket", "polling"],
  });

  return socket;
}

export function getSocket() {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
