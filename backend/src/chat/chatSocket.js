import { Server } from "socket.io";
import * as chatStore from "./chatStore.js";
import * as usersRepository from "../repository/usersRepository.js";
import { hashToken } from "../utils/security.js";
import { INACTIVITY_TTL_MS, verifyAccessToken } from "../utils/tokens.js";

const authenticateSocket = async (token) => {
  if (!token) {
    return null;
  }

  const payload = verifyAccessToken(token);
  const session = await usersRepository.findSessionById(payload.sessionId);
  const now = new Date();

  if (
    !session ||
    session.revokedAt ||
    session.expiresAt < now ||
    session.tokenHash !== hashToken(token) ||
    now.getTime() - session.lastActivityAt.getTime() > INACTIVITY_TTL_MS
  ) {
    return null;
  }

  const user = await usersRepository.findUserById(payload.sub);
  const safeUser = usersRepository.sanitizeUser(user);
  if (!safeUser?.permissions.includes("CHAT_USE")) {
    return null;
  }

  await usersRepository.touchSession(session.id);
  return safeUser;
};

export const attachChatSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || true
    }
  });

  io.on("connection", async (socket) => {
    let user;
    try {
      user = await authenticateSocket(socket.handshake.auth?.token);
    } catch {
      user = null;
    }

    if (!user) {
      socket.emit("chat:error", "Authentication is required for chat.");
      socket.disconnect(true);
      return;
    }

    socket.emit("chat:history", await chatStore.listMessages());

    socket.on("chat:message", async (payload) => {
      if (!payload?.text?.trim()) {
        return;
      }

      const message = await chatStore.addMessage({
        userId: user.id,
        username: user.username,
        displayName: user.displayName,
        text: payload.text
      });

      io.emit("chat:message", message);
    });
  });

  return io;
};
