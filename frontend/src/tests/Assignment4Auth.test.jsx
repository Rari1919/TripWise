import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { authApi } from "../api/authApi";
import { renderApp } from "./test-utils";

vi.mock("socket.io-client", () => ({
  io: vi.fn(() => ({
    connect: vi.fn(),
    disconnect: vi.fn(),
    emit: vi.fn(),
    off: vi.fn(),
    on: vi.fn((event, handler) => {
      if (event === "connect") {
        handler();
      }
      if (event === "chat:history") {
        handler([]);
      }
    })
  }))
}));

vi.mock("../api/authApi", () => ({
  authApi: {
    login: vi.fn(() =>
      Promise.resolve({
        token: "secure-admin-token",
        inactivityTimeoutMs: 600000,
        user: {
          id: 1,
          username: "admin",
          displayName: "Admin User",
          roles: ["ADMIN"],
          permissions: ["TRIP_READ", "TRIP_DELETE", "CHAT_USE", "USER_MANAGE"]
        }
      })
    ),
    register: vi.fn(() =>
      Promise.resolve({
        token: "secure-user-token",
        inactivityTimeoutMs: 600000,
        user: {
          id: 3,
          username: "newuser",
          displayName: "New User",
          roles: ["USER"],
          permissions: ["TRIP_READ", "TRIP_CREATE", "TRIP_UPDATE", "CHAT_USE"]
        }
      })
    ),
    refreshActivity: vi.fn(() => Promise.resolve({ status: "active" })),
    logout: vi.fn(() => Promise.resolve(null)),
    requestPasswordRecovery: vi.fn(() =>
      Promise.resolve({
        resetToken: "reset-token-123",
        expiresAt: "2026-05-22T12:00:00.000Z"
      })
    ),
    resetPassword: vi.fn(() =>
      Promise.resolve({ message: "Password was reset successfully." })
    )
  }
}));

describe("Assignment 4 authentication UI", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  it("logs in with username, password, and MFA code", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/login", initialTrips: [] });

    await user.click(screen.getByRole("button", { name: /^login$/i }));

    expect(authApi.login).toHaveBeenCalledWith({
      username: "admin",
      password: "admin123",
      mfaCode: "123456"
    });
    expect(await screen.findByRole("heading", { name: /real-time chat/i })).toBeInTheDocument();
  });

  it("registers a new normal user account", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/register", initialTrips: [] });

    await user.type(screen.getByLabelText(/username/i), "newuser");
    await user.type(screen.getByLabelText(/display name/i), "New User");
    await user.type(screen.getByLabelText(/email/i), "newuser@tripwise.test");
    await user.type(screen.getByLabelText(/password/i), "travel123");
    await user.type(screen.getByLabelText(/mfa code/i), "111222");
    await user.click(screen.getByRole("button", { name: /create secure account/i }));

    expect(authApi.register).toHaveBeenCalledWith({
      username: "newuser",
      displayName: "New User",
      email: "newuser@tripwise.test",
      password: "travel123",
      mfaCode: "111222"
    });
    expect(await screen.findByRole("heading", { name: /^trips$/i })).toBeInTheDocument();
  });

  it("requests a reset token and resets the password", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/password-recovery", initialTrips: [] });

    await user.type(screen.getByLabelText(/email/i), "user@tripwise.test");
    await user.click(screen.getByRole("button", { name: /request reset token/i }));

    expect(authApi.requestPasswordRecovery).toHaveBeenCalledWith("user@tripwise.test");
    expect(await screen.findByDisplayValue("reset-token-123")).toBeInTheDocument();

    await user.type(screen.getByLabelText(/new password/i), "updated123");
    await user.click(screen.getByRole("button", { name: /reset password/i }));

    expect(authApi.resetPassword).toHaveBeenCalledWith({
      resetToken: "reset-token-123",
      newPassword: "updated123"
    });
    expect(await screen.findByText(/password reset successfully/i)).toBeInTheDocument();
  });
});
