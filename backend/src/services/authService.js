import * as usersRepository from "../repository/usersRepository.js";
import {
  generateSecureToken,
  hashSecret,
  hashToken,
  isStrongPassword,
  verifySecret
} from "../utils/security.js";
import { createAccessToken, INACTIVITY_TTL_MS, SESSION_TTL_MS } from "../utils/tokens.js";

const RESET_TTL_MS = 15 * 60 * 1000;
const MFA_CODE_PATTERN = /^\d{6}$/;

const validateRegistration = ({ username, displayName, email, password, mfaCode }) => {
  const errors = {};
  if (!username?.trim()) {
    errors.username = "Username is required.";
  }
  if (!displayName?.trim()) {
    errors.displayName = "Display name is required.";
  }
  if (!email?.trim() || !email.includes("@")) {
    errors.email = "A valid email is required.";
  }
  if (!isStrongPassword(password)) {
    errors.password = "Password must contain at least 8 characters, letters, and numbers.";
  }
  if (!MFA_CODE_PATTERN.test(mfaCode ?? "")) {
    errors.mfaCode = "MFA code must contain exactly 6 digits.";
  }

  return errors;
};

const buildAuthenticatedResponse = async (user) => {
  const safeUser = usersRepository.sanitizeUser(user);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);
  const provisionalToken = generateSecureToken();
  const session = await usersRepository.createSession({
    userId: safeUser.id,
    tokenHash: hashToken(provisionalToken),
    expiresAt,
    lastActivityAt: now
  });
  const token = createAccessToken({ user: safeUser, sessionId: session.id, expiresAt });

  await session.update({ tokenHash: hashToken(token) });

  return {
    user: safeUser,
    token,
    expiresAt: expiresAt.toISOString(),
    inactivityTimeoutMs: INACTIVITY_TTL_MS
  };
};

export const register = async (payload) => {
  const errors = validateRegistration(payload);
  if (Object.keys(errors).length > 0) {
    return { ok: false, status: 400, errors };
  }

  const existingUsername = await usersRepository.findUserByUsername(payload.username);
  if (existingUsername) {
    return { ok: false, status: 409, message: "Username is already used." };
  }

  const existingEmail = await usersRepository.findUserByEmail(payload.email);
  if (existingEmail) {
    return { ok: false, status: 409, message: "Email is already used." };
  }

  const user = await usersRepository.createUser({
    username: payload.username.trim(),
    displayName: payload.displayName.trim(),
    email: payload.email.trim().toLowerCase(),
    passwordHash: await hashSecret(payload.password),
    mfaCodeHash: await hashSecret(payload.mfaCode)
  });

  return {
    ok: true,
    status: 201,
    auth: await buildAuthenticatedResponse(user)
  };
};

export const login = async ({ username, password, mfaCode }) => {
  if (!username || !password || !mfaCode) {
    return {
      ok: false,
      status: 400,
      message: "Username, password, and MFA code are required."
    };
  }

  const user = await usersRepository.findUserByUsername(username);
  const passwordMatches = user && (await verifySecret(password, user.passwordHash));
  const mfaMatches = user && (await verifySecret(mfaCode, user.mfaCodeHash));

  if (!user || !passwordMatches || !mfaMatches) {
    return {
      ok: false,
      status: 401,
      message: "Invalid username, password, or MFA code."
    };
  }

  return {
    ok: true,
    status: 200,
    auth: await buildAuthenticatedResponse(user)
  };
};

export const logout = async (sessionId) => {
  if (sessionId) {
    await usersRepository.revokeSession(sessionId);
  }
};

export const requestPasswordRecovery = async ({ email }) => {
  if (!email) {
    return { ok: false, status: 400, message: "Email is required." };
  }

  const user = await usersRepository.findUserByEmail(email.trim().toLowerCase());
  if (!user) {
    return { ok: false, status: 404, message: "No account exists for this email." };
  }

  const resetToken = generateSecureToken();
  const expiresAt = new Date(Date.now() + RESET_TTL_MS);
  await usersRepository.createPasswordResetToken({
    userId: user.id,
    tokenHash: hashToken(resetToken),
    expiresAt
  });

  return {
    ok: true,
    resetToken,
    expiresAt: expiresAt.toISOString()
  };
};

export const resetPassword = async ({ resetToken, newPassword }) => {
  if (!resetToken || !isStrongPassword(newPassword)) {
    return {
      ok: false,
      status: 400,
      message: "A valid reset token and strong new password are required."
    };
  }

  const record = await usersRepository.findPasswordResetToken(hashToken(resetToken));
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { ok: false, status: 401, message: "Reset token is invalid or expired." };
  }

  await usersRepository.updatePassword(record.userId, await hashSecret(newPassword));
  await usersRepository.markPasswordResetTokenUsed(record.id);
  await usersRepository.revokeUserSessions(record.userId);

  return { ok: true };
};

export const listUsers = () => usersRepository.listUsers();
