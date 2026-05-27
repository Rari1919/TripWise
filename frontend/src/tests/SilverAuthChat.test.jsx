import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import { renderApp } from "./test-utils";

const socketMocks = vi.hoisted(() => {
  const handlers = {};
  const socket = {
    connect: vi.fn(),
    disconnect: vi.fn(),
    emit: vi.fn(),
    off: vi.fn(),
    on: vi.fn((event, handler) => {
      handlers[event] = handler;
      if (event === "connect") {
        handler();
      }
      if (event === "chat:history") {
        handler([
          {
            id: "msg-1",
            userId: 2,
            username: "user",
            displayName: "Normal User",
            text: "Hello from the persisted chat.",
            createdAt: "2026-05-15T09:00:00.000Z"
          }
        ]);
      }
    })
  };

  return { socket, handlers };
});

vi.mock("socket.io-client", () => ({
  io: vi.fn(() => socketMocks.socket)
}));

vi.mock("../api/authApi", () => ({
  authApi: {
    refreshActivity: vi.fn(() => Promise.resolve({ status: "active" })),
    logout: vi.fn(() => Promise.resolve(null)),
    login: vi.fn(({ username }) =>
      Promise.resolve(
        username === "admin"
          ? {
              token: "admin-token",
              inactivityTimeoutMs: 600000,
              user: {
                id: 1,
                username: "admin",
                displayName: "Admin User",
                roles: ["ADMIN"],
                permissions: [
                  "TRIP_READ",
                  "TRIP_CREATE",
                  "TRIP_UPDATE",
                  "TRIP_DELETE",
                  "CHAT_USE",
                  "USER_MANAGE"
                ]
              }
            }
          : {
              token: "user-token",
              inactivityTimeoutMs: 600000,
              user: {
                id: 2,
                username: "user",
                displayName: "Normal User",
                roles: ["USER"],
                permissions: ["TRIP_READ", "TRIP_CREATE", "TRIP_UPDATE", "CHAT_USE"]
              }
            }
      )
    )
  }
}));

const trip = [
  {
    id: 1,
    name: "Permission Trip",
    destination: "Cluj-Napoca",
    startDate: "2026-07-01",
    endDate: "2026-07-03",
    budget: 700,
    status: "UPCOMING",
    description: "A trip used to verify restricted permissions."
  }
];

describe("Silver auth and chat", () => {
  beforeEach(() => {
    sessionStorage.clear();
    vi.clearAllMocks();
  });

  it("logs in and opens the real-time chat page", async () => {
    const user = userEvent.setup();
    renderApp({ route: "/login", initialTrips: trip });

    await user.click(screen.getByRole("button", { name: /^login$/i }));

    expect(await screen.findByRole("heading", { name: /real-time chat/i })).toBeInTheDocument();
    expect(screen.getByText(/admin user - admin/i)).toBeInTheDocument();
    expect(screen.getByText(/connected/i)).toBeInTheDocument();
    expect(screen.getByText(/hello from the persisted chat/i)).toBeInTheDocument();
  });

  it("sends chat messages through the websocket connection", async () => {
    const user = userEvent.setup();
    sessionStorage.setItem(
      "tw_auth_session",
      JSON.stringify({
        token: "admin-token",
        inactivityTimeoutMs: 600000,
        user: {
          id: 1,
          username: "admin",
          displayName: "Admin User",
          roles: ["ADMIN"],
          permissions: ["CHAT_USE", "TRIP_DELETE"]
        }
      })
    );

    renderApp({ route: "/chat", initialTrips: trip });

    await user.type(
      screen.getByRole("textbox", { name: /^message$/i }),
      "Planning from another browser"
    );
    await user.click(screen.getByRole("button", { name: /send/i }));

    expect(socketMocks.socket.emit).toHaveBeenCalledWith("chat:message", {
      text: "Planning from another browser"
    });
  });

  it("hides delete actions for a normal restricted user", () => {
    sessionStorage.setItem(
      "tw_auth_session",
      JSON.stringify({
        token: "user-token",
        inactivityTimeoutMs: 600000,
        user: {
          id: 2,
          username: "user",
          displayName: "Normal User",
          roles: ["USER"],
          permissions: ["TRIP_READ", "TRIP_CREATE", "TRIP_UPDATE", "CHAT_USE"]
        }
      })
    );

    renderApp({ route: "/trips", initialTrips: trip });

    const table = screen.getByRole("table");
    expect(within(table).queryByRole("button", { name: /delete/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /logout user/i })).toBeInTheDocument();
  });
});
