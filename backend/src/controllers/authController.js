import * as authService from "../services/authService.js";

export const register = async (req, res) => {
  const result = await authService.register(req.body);
  if (!result.ok) {
    return res.status(result.status).json({
      message: result.message || "Registration failed.",
      errors: result.errors
    });
  }

  return res.status(result.status).json(result.auth);
};

export const login = async (req, res) => {
  const result = await authService.login(req.body);
  if (!result.ok) {
    return res.status(result.status).json({ message: result.message });
  }

  return res.status(200).json(result.auth);
};

export const me = (req, res) => {
  res.status(200).json(req.auth.user);
};

export const logout = async (req, res) => {
  await authService.logout(req.auth.sessionId);
  res.status(204).send();
};

export const refreshActivity = (_req, res) => {
  res.status(200).json({ status: "active" });
};

export const requestPasswordRecovery = async (req, res) => {
  const result = await authService.requestPasswordRecovery(req.body);
  if (!result.ok) {
    return res.status(result.status).json({ message: result.message });
  }

  res.status(200).json({
    message: "Password reset token generated for lab demo.",
    resetToken: result.resetToken,
    expiresAt: result.expiresAt
  });
};

export const resetPassword = async (req, res) => {
  const result = await authService.resetPassword(req.body);
  if (!result.ok) {
    return res.status(result.status).json({ message: result.message });
  }

  res.status(200).json({ message: "Password was reset successfully." });
};

export const listUsers = async (_req, res) => {
  const users = await authService.listUsers();
  res.status(200).json(users);
};
