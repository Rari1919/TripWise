import * as usersRepository from "../repository/usersRepository.js";
import { hashToken } from "../utils/security.js";
import { INACTIVITY_TTL_MS, verifyAccessToken } from "../utils/tokens.js";

const getBearerToken = (req) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return null;
  }
  return header.slice("Bearer ".length);
};

export const authenticate = async (req, res, next) => {
  const token = getBearerToken(req);
  if (!token) {
    return res.status(401).json({ message: "Authentication token is required." });
  }

  try {
    const payload = verifyAccessToken(token);
    const session = await usersRepository.findSessionById(payload.sessionId);
    const now = new Date();

    if (
      !session ||
      session.revokedAt ||
      session.expiresAt < now ||
      session.tokenHash !== hashToken(token)
    ) {
      return res.status(401).json({ message: "Session is invalid or expired." });
    }

    if (now.getTime() - session.lastActivityAt.getTime() > INACTIVITY_TTL_MS) {
      await usersRepository.revokeSession(session.id);
      return res.status(401).json({ message: "Session expired because of inactivity." });
    }

    const user = await usersRepository.findUserById(payload.sub);
    if (!user) {
      return res.status(401).json({ message: "Authenticated user no longer exists." });
    }

    await usersRepository.touchSession(session.id);
    req.auth = {
      sessionId: session.id,
      user: usersRepository.sanitizeUser(user),
      tokenPayload: payload
    };

    return next();
  } catch {
    return res.status(401).json({ message: "Authentication token is invalid." });
  }
};

export const requirePermission = (permission) => (req, res, next) => {
  if (!req.auth?.user?.permissions?.includes(permission)) {
    return res.status(403).json({ message: "You do not have permission for this action." });
  }
  return next();
};
