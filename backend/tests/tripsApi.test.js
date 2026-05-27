import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../src/app.js";
import { seedTrips } from "../src/data/seedTrips.js";
import { initializeDatabase } from "../src/database/initDatabase.js";
import { addMessage, resetMessages } from "../src/chat/chatStore.js";

const validTripPayload = {
  name: "Lab Demo Trip",
  destination: "Cluj-Napoca",
  startDate: "2026-10-10",
  endDate: "2026-10-12",
  budget: 550,
  status: "ACTIVE",
  description: "Server-side validation and CRUD check."
};

const loginAsAdmin = async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ username: "admin", password: "admin123", mfaCode: "123456" });
  return response.body.token;
};

const loginAsUser = async () => {
  const response = await request(app)
    .post("/api/auth/login")
    .send({ username: "user", password: "user123", mfaCode: "654321" });
  return response.body.token;
};

describe("TripWise backend Bronze API", () => {
  beforeEach(async () => {
    await initializeDatabase({ force: true });
    await resetMessages();
  });

  it("returns health status", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body.status).toBe("ok");
  });

  it("returns paginated trips", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .get("/api/trips?page=1&limit=5")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(5);
    expect(response.body.pagination.totalItems).toBe(seedTrips.length);
    expect(response.body.pagination.page).toBe(1);
  });

  it("returns second page with server-side pagination", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .get("/api/trips?page=2&limit=2")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(2);
    expect(response.body.pagination.totalPages).toBe(3);
    expect(response.body.pagination.page).toBe(2);
  });

  it("filters trips by status and search text", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .get("/api/trips?status=ACTIVE&search=Nordic")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(1);
    expect(response.body.items[0].status).toBe("ACTIVE");
    expect(response.body.items[0].name).toBe("Nordic Workation");
  });

  it("returns one trip by id", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .get("/api/trips/1")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.id).toBe(1);
    expect(response.body.name).toBe("Spring in Lisbon");
  });

  it("returns 404 when trip is missing", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .get("/api/trips/999")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(404);
  });

  it("creates a trip with valid payload", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .post("/api/trips")
      .set("Authorization", `Bearer ${token}`)
      .send(validTripPayload);
    expect(response.status).toBe(201);
    expect(response.body.id).toBeGreaterThan(0);
    expect(response.body.name).toBe(validTripPayload.name);
  });

  it("rejects invalid trip payload", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .post("/api/trips")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...validTripPayload,
        name: " ",
        budget: -1,
        description: "short"
      });

    expect(response.status).toBe(400);
    expect(response.body.errors.name).toBeDefined();
    expect(response.body.errors.budget).toBeDefined();
    expect(response.body.errors.description).toBeDefined();
  });

  it("updates an existing trip", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .put("/api/trips/1")
      .set("Authorization", `Bearer ${token}`)
      .send({
        ...validTripPayload,
        name: "Updated backend trip"
      });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Updated backend trip");
  });

  it("returns 404 when updating a missing trip", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .put("/api/trips/999")
      .set("Authorization", `Bearer ${token}`)
      .send(validTripPayload);
    expect(response.status).toBe(404);
  });

  it("deletes a trip", async () => {
    const token = await loginAsAdmin();
    const deleteResponse = await request(app)
      .delete("/api/trips/1")
      .set("Authorization", `Bearer ${token}`);
    expect(deleteResponse.status).toBe(204);

    const getResponse = await request(app)
      .get("/api/trips/1")
      .set("Authorization", `Bearer ${token}`);
    expect(getResponse.status).toBe(404);
  });

  it("returns stats for trips", async () => {
    const token = await loginAsAdmin();
    const response = await request(app)
      .get("/api/trips/stats")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.totalTrips).toBe(seedTrips.length);
    expect(response.body.byStatus.UPCOMING).toBeGreaterThanOrEqual(0);
    expect(response.body.averageBudget).toBeGreaterThan(0);
  });

  it("logs in admin with full permissions", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ username: "admin", password: "admin123", mfaCode: "123456" });

    expect(response.status).toBe(200);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.roles).toContain("ADMIN");
    expect(response.body.user.permissions).toContain("USER_MANAGE");
    expect(response.body.user.permissions).toContain("TRIP_DELETE");
  });

  it("logs in normal user with restricted permissions", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ username: "user", password: "user123", mfaCode: "654321" });

    expect(response.status).toBe(200);
    expect(response.body.user.roles).toContain("USER");
    expect(response.body.user.permissions).toContain("CHAT_USE");
    expect(response.body.user.permissions).not.toContain("USER_MANAGE");
    expect(response.body.user.permissions).not.toContain("TRIP_DELETE");
  });

  it("rejects invalid login", async () => {
    const response = await request(app)
      .post("/api/auth/login")
      .send({ username: "admin", password: "wrong", mfaCode: "123456" });

    expect(response.status).toBe(401);
  });

  it("registers a new user with hashed credentials and user role", async () => {
    const response = await request(app).post("/api/auth/register").send({
      username: "newuser",
      displayName: "New User",
      email: "newuser@tripwise.test",
      password: "travel123",
      mfaCode: "111222"
    });

    expect(response.status).toBe(201);
    expect(response.body.token).toBeTruthy();
    expect(response.body.user.roles).toContain("USER");
    expect(response.body.user.permissions).not.toContain("TRIP_DELETE");
  });

  it("blocks normal users from deleting trips", async () => {
    const token = await loginAsUser();
    const response = await request(app)
      .delete("/api/trips/1")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
  });

  it("logs out and rejects the revoked session", async () => {
    const token = await loginAsAdmin();
    const logoutResponse = await request(app)
      .post("/api/auth/logout")
      .set("Authorization", `Bearer ${token}`);

    expect(logoutResponse.status).toBe(204);

    const protectedResponse = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);
    expect(protectedResponse.status).toBe(401);
  });

  it("supports password recovery and reset", async () => {
    const requestResponse = await request(app)
      .post("/api/auth/password-recovery/request")
      .send({ email: "user@tripwise.test" });

    expect(requestResponse.status).toBe(200);
    expect(requestResponse.body.resetToken).toBeTruthy();

    const resetResponse = await request(app)
      .post("/api/auth/password-recovery/reset")
      .send({
        resetToken: requestResponse.body.resetToken,
        newPassword: "updated123"
      });

    expect(resetResponse.status).toBe(200);

    const loginResponse = await request(app)
      .post("/api/auth/login")
      .send({ username: "user", password: "updated123", mfaCode: "654321" });
    expect(loginResponse.status).toBe(200);
  });

  it("returns persisted chat messages from the NoSQL store", async () => {
    await addMessage({
      userId: 1,
      username: "admin",
      displayName: "Admin User",
      text: "Hello from the persisted chat."
    });

    const token = await loginAsAdmin();
    const response = await request(app)
      .get("/api/chat/messages")
      .set("Authorization", `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].text).toBe("Hello from the persisted chat.");
  });
});
