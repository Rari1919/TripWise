import { API_BASE_URL } from "./config";
import { authHeaders } from "./authStorage";

const parseResponse = async (response) => {
  const body = await response.json();
  if (!response.ok) {
    throw new Error(body.message || "Authentication failed.");
  }
  return body;
};

export const authApi = {
  async register(payload) {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    return parseResponse(response);
  },

  async login(credentials) {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials)
    });

    return parseResponse(response);
  },

  async me() {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: authHeaders()
    });

    return parseResponse(response);
  },

  async logout() {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      headers: authHeaders()
    });

    if (response.status === 204) {
      return null;
    }

    return parseResponse(response);
  },

  async refreshActivity() {
    const response = await fetch(`${API_BASE_URL}/auth/activity`, {
      method: "POST",
      headers: authHeaders()
    });

    return parseResponse(response);
  },

  async requestPasswordRecovery(email) {
    const response = await fetch(`${API_BASE_URL}/auth/password-recovery/request`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    });

    return parseResponse(response);
  },

  async resetPassword(payload) {
    const response = await fetch(`${API_BASE_URL}/auth/password-recovery/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    return parseResponse(response);
  }
};
