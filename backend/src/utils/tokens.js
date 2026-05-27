import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "tripwise-dev-secret-change-me";
export const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS || 30 * 60 * 1000);
export const INACTIVITY_TTL_MS = Number(
  process.env.INACTIVITY_TTL_MS || 10 * 60 * 1000
);

export const createAccessToken = ({ user, sessionId, expiresAt }) =>
  jwt.sign(
    {
      sessionId,
      username: user.username,
      roles: user.roles,
      permissions: user.permissions
    },
    JWT_SECRET,
    {
      subject: String(user.id),
      expiresIn: Math.floor((expiresAt.getTime() - Date.now()) / 1000)
    }
  );

export const verifyAccessToken = (token) => jwt.verify(token, JWT_SECRET);
