import crypto from "node:crypto";
import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export const hashSecret = (value) => bcrypt.hash(value, SALT_ROUNDS);

export const verifySecret = (value, hash) => bcrypt.compare(value, hash);

export const hashToken = (token) =>
  crypto.createHash("sha256").update(token).digest("hex");

export const generateSecureToken = (bytes = 32) =>
  crypto.randomBytes(bytes).toString("hex");

export const isStrongPassword = (password) =>
  typeof password === "string" &&
  password.length >= 8 &&
  /[A-Za-z]/.test(password) &&
  /\d/.test(password);
