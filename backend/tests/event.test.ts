import request from "supertest";
import bcrypt from "bcryptjs";

import app from "../src/app";
import { User, UserRole } from "../src/models/user.model";
import { Event } from "../src/models/event.model";

import {
  connectTestDB,
  clearTestDB,
  disconnectTestDB,
} from "./helpers/test-db";

let adminToken: string;
let userToken: string;

const validEvent = {
  eventCode: "EVT001",
  name: "Tech Innovation Summit",
  venue: "New Delhi",
  category: "Technology",
  dateTime: new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString(),
  ticketPrice: 499,
  availableSeats: 200,
};

beforeAll(async () => {
  await connectTestDB();
});

beforeEach(async () => {
  const password = "Password123";
  const hashedPassword = await bcrypt.hash(password, 4);

  await User.create([
    {
      name: "Admin User",
      email: "admin@example.com",
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
    {
      name: "Regular User",
      email: "user@example.com",
      password: hashedPassword,
      role: UserRole.USER,
    },
  ]);

  const adminResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email: "admin@example.com",
      password,
    });

  const userResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email: "user@example.com",
      password,
    });

  expect(adminResponse.status).toBe(200);
  expect(userResponse.status).toBe(200);

  adminToken = adminResponse.body.token;
  userToken = userResponse.body.token;
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("POST /api/events", () => {
  it("should allow admin to create an event", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.event.eventCode).toBe("EVT001");
    expect(response.body.event.availableSeats).toBe(200);
  });

  it("should reject event creation by regular users", async () => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${userToken}`)
      .send(validEvent);

    expect(response.status).toBe(403);
  });

  it("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .post("/api/events")
      .send(validEvent);

    expect(response.status).toBe(401);
  });

  it("should reject duplicate event codes", async () => {
    const first = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(first.status).toBe(201);

    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send(validEvent);

    expect(response.status).toBe(409);
  });

  it.each([
    { name: "" },
    { eventCode: "" },
    { venue: "" },
    { category: "" },
    { ticketPrice: -100 },
    { availableSeats: -10 },
    { availableSeats: 2.5 },
    { dateTime: "invalid-date" },
    { dateTime: "2020-01-01T10:00:00.000Z" },
  ])("should reject invalid event data: %j", async (data) => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        ...data,
      });

    expect(response.status).toBe(400);
  });
});

describe("GET /api/events", () => {
  beforeEach(async () => {
    await Event.create([
      {
        ...validEvent,
        eventCode: "FUTURE001",
        dateTime: new Date(Date.now() + 86400000),
      },
      {
        ...validEvent,
        eventCode: "FUTURE002",
        dateTime: new Date(Date.now() + 172800000),
      },
      {
        ...validEvent,
        eventCode: "PAST001",
        dateTime: new Date(Date.now() - 86400000),
      },
    ]);
  });

  it("should return upcoming events only", async () => {
    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.events).toHaveLength(2);

    expect(
      response.body.events.map(
        (event: { eventCode: string }) => event.eventCode
      )
    ).not.toContain("PAST001");
  });

  it("should return events sorted by date", async () => {
    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);

    expect(response.body.events[0].eventCode)
      .toBe("FUTURE001");

    expect(response.body.events[1].eventCode)
      .toBe("FUTURE002");
  });

  it("should allow administrators to view events", async () => {
    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
  });

  it("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .get("/api/events");

    expect(response.status).toBe(401);
  });

  it("should return an empty array when no events exist", async () => {
    await Event.deleteMany({});

    const response = await request(app)
      .get("/api/events")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });
});

describe("PUT /api/events/:id", () => {
  let eventId: string;

  beforeEach(async () => {
    const event = await Event.create(validEvent);
    eventId = event._id.toString();
  });

  it("should allow admin to update an event", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Updated Tech Summit",
        ticketPrice: 699,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.event.name).toBe(
      "Updated Tech Summit"
    );
    expect(response.body.event.ticketPrice).toBe(699);
    expect(response.body.event.availableSeats).toBe(200);

    const updatedEvent = await Event.findById(eventId);

    expect(updatedEvent?.name).toBe("Updated Tech Summit");
    expect(updatedEvent?.ticketPrice).toBe(699);
  });

  it("should reject updates by regular users", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        name: "Unauthorized Update",
      });

    expect(response.status).toBe(403);
  });

  it("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .send({
        name: "Updated Event",
      });

    expect(response.status).toBe(401);
  });

  it("should return 404 for a nonexistent event", async () => {
    const response = await request(app)
      .put("/api/events/507f1f77bcf86cd799439011")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Updated Event",
      });

    expect(response.status).toBe(404);
  });

  it("should reject an invalid event ID", async () => {
    const response = await request(app)
      .put("/api/events/invalid-id")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Updated Event",
      });

    expect(response.status).toBe(400);
  });

  it("should reject duplicate event codes", async () => {
    await Event.create({
      ...validEvent,
      eventCode: "EVT002",
    });

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        eventCode: "EVT002",
      });

    expect(response.status).toBe(409);

    const event = await Event.findById(eventId);
    expect(event?.eventCode).toBe("EVT001");
  });

  it.each([
    { name: "" },
    { ticketPrice: -100 },
    { dateTime: "invalid-date" },
    { dateTime: "2020-01-01T10:00:00.000Z" },
    { availableSeats: 500 },
    {},
  ])("should reject invalid update data: %j", async (data) => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(data);

    expect(response.status).toBe(400);
  });
});

describe("DELETE /api/events/:id", () => {
  let eventId: string;

  beforeEach(async () => {
    const event = await Event.create(validEvent);
    eventId = event._id.toString();
  });

  it("should allow admin to delete an event", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    const deletedEvent = await Event.findById(eventId);

    expect(deletedEvent).toBeNull();
  });

  it("should reject deletion by regular users", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(403);

    const event = await Event.findById(eventId);
    expect(event).not.toBeNull();
  });

  it("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`);

    expect(response.status).toBe(401);
  });

  it("should return 404 for a nonexistent event", async () => {
    const response = await request(app)
      .delete("/api/events/507f1f77bcf86cd799439011")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(404);
  });

  it("should reject an invalid event ID", async () => {
    const response = await request(app)
      .delete("/api/events/invalid-id")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(400);
  });
});

describe("POST /api/events/:id/add-seats", () => {
  let eventId: string;

  beforeEach(async () => {
    const event = await Event.create(validEvent);
    eventId = event._id.toString();
  });

  it("should allow admin to add seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        seats: 50,
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.event.availableSeats).toBe(250);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(250);
  });

  it("should reject requests from regular users", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        seats: 50,
      });

    expect(response.status).toBe(403);
  });

  it("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .send({
        seats: 50,
      });

    expect(response.status).toBe(401);
  });

  it.each([
    { seats: 0 },
    { seats: -10 },
    { seats: 2.5 },
    { seats: "50" },
    { seats: null },
    {},
  ])("should reject invalid seat values: %j", async (data) => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(data);

    expect(response.status).toBe(400);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(200);
  });

  it("should return 404 for a nonexistent event", async () => {
    const response = await request(app)
      .post("/api/events/507f1f77bcf86cd799439011/add-seats")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        seats: 50,
      });

    expect(response.status).toBe(404);
  });

  it("should reject an invalid event ID", async () => {
    const response = await request(app)
      .post("/api/events/invalid-id/add-seats")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        seats: 50,
      });

    expect(response.status).toBe(400);
  });

  it("should handle concurrent seat additions correctly", async () => {
    const responses = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 50 }),

      request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ seats: 30 }),
    ]);

    expect(responses[0].status).toBe(200);
    expect(responses[1].status).toBe(200);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(280);
  });

  it("should reject seat count overflow", async () => {
    await Event.findByIdAndUpdate(eventId, {
      availableSeats: Number.MAX_SAFE_INTEGER,
    });

    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        seats: 1,
      });

    expect(response.status).toBe(409);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(
      Number.MAX_SAFE_INTEGER
    );
  });
});