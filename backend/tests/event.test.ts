import request from "supertest";
import bcrypt from "bcryptjs";

import app from "../src/app";
import { User, UserRole } from "../src/models/user.model";
import { Event } from "../src/models/event.model";

import {
  Booking,
  BookingStatus,
} from "../src/models/booking.model";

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

describe("GET /api/events/search", () => {
  beforeEach(async () => {
    await Event.create([
      {
        ...validEvent,
        eventCode: "TECH001",
        name: "Tech Innovation Summit",
        venue: "New Delhi",
        category: "Technology",
        ticketPrice: 499,
        dateTime: new Date(Date.now() + 86400000),
      },
      {
        ...validEvent,
        eventCode: "TECH002",
        name: "AI Developer Conference",
        venue: "Bangalore",
        category: "Technology",
        ticketPrice: 999,
        dateTime: new Date(Date.now() + 172800000),
      },
      {
        ...validEvent,
        eventCode: "MUSIC001",
        name: "Music Festival",
        venue: "Mumbai",
        category: "Music",
        ticketPrice: 1499,
        dateTime: new Date(Date.now() + 259200000),
      },
      {
        ...validEvent,
        eventCode: "SPORT001",
        name: "Cricket Championship",
        venue: "New Delhi",
        category: "Sports",
        ticketPrice: 799,
        dateTime: new Date(Date.now() + 345600000),
      },
      {
        ...validEvent,
        eventCode: "PAST001",
        name: "Past Tech Conference",
        venue: "New Delhi",
        category: "Technology",
        ticketPrice: 299,
        dateTime: new Date(Date.now() - 86400000),
      },
    ]);
  });

  it("should return upcoming events without filters", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.events).toHaveLength(4);
  });

  it("should search by event name", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "innovation" })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe("TECH001");
  });

  it("should perform case-insensitive search", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "TECH" })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe("TECH001");
  });

  it("should search by venue", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ venue: "Delhi" })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(2);
  });

  it("should filter by category", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ category: "technology" })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(2);
  });

  it("should filter by ticket price range", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        minPrice: 500,
        maxPrice: 1000,
      })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(2);
  });

  it("should filter by date range", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        startDate: new Date(
          Date.now() + 43200000
        ).toISOString(),
        endDate: new Date(
          Date.now() + 216000000
        ).toISOString(),
      })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(2);
  });

  it("should support multiple filters together", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        venue: "Delhi",
        category: "Technology",
        maxPrice: 500,
      })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(1);
    expect(response.body.events[0].eventCode).toBe("TECH001");
  });

  it("should return an empty array when no events match", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ name: "Nonexistent Event" })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  it("should support pagination", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({
        page: 2,
        limit: 2,
      })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toHaveLength(2);
    expect(response.body.events[0].eventCode).toBe("MUSIC001");

    expect(response.body.pagination).toEqual({
      page: 2,
      limit: 2,
      totalEvents: 4,
      totalPages: 2,
    });
  });

  it("should treat regex characters as literal text", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .query({ name: ".*" })
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  it("should allow administrators to search events", async () => {
    const response = await request(app)
      .get("/api/events/search")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
  });

  it("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .get("/api/events/search");

    expect(response.status).toBe(401);
  });

  it.each([
    { minPrice: -100 },
    { maxPrice: -500 },
    { minPrice: 1000, maxPrice: 500 },
    { minPrice: "abc" },
    { minPrice: "" },
    { startDate: "invalid-date" },
    { startDate: "2027-02-30" },
    {
      startDate: "2027-12-31",
      endDate: "2027-01-01",
    },
    { page: 0 },
    { page: -1 },
    { page: 1.5 },
    { limit: 0 },
    { limit: 101 },
    { limit: "abc" },
    { unknownFilter: "value" },
  ])("should reject invalid filters: %j", async (query) => {
    const response = await request(app)
      .get("/api/events/search")
      .query(query)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });
});

describe("Event deletion integrity", () => {
  let eventId: string;

  beforeEach(async () => {
    const event = await Event.create({
      ...validEvent,
      dateTime: new Date(Date.now() + 86400000),
      availableSeats: 10,
    });

    eventId = event._id.toString();
  });

  it("should allow deleting an event without bookings", async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(200);

    const event = await Event.findById(eventId);

    expect(event).toBeNull();
  });

  it("should prevent deleting an event with confirmed bookings", async () => {
    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 })
      .expect(201);

    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(409);

    const event = await Event.findById(eventId);

    expect(event).not.toBeNull();
    expect(event?.availableSeats).toBe(7);

    expect(
      await Booking.countDocuments({ eventId })
    ).toBe(1);
  });

  it("should prevent deleting an event with cancelled bookings", async () => {
    const bookingResponse = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 })
      .expect(201);

    const bookingId = bookingResponse.body.booking._id;

    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);

    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(response.status).toBe(409);

    const event = await Event.findById(eventId);
    const booking = await Booking.findById(bookingId);

    expect(event).not.toBeNull();
    expect(event?.availableSeats).toBe(10);

    expect(booking?.status).toBe(
      BookingStatus.CANCELLED
    );
  });

  it("should prevent orphaned bookings during concurrent deletion and booking", async () => {
    const [bookingResponse, deletionResponse] =
      await Promise.all([
        request(app)
          .post(`/api/events/${eventId}/book`)
          .set("Authorization", `Bearer ${userToken}`)
          .send({ tickets: 3 }),

        request(app)
          .delete(`/api/events/${eventId}`)
          .set("Authorization", `Bearer ${adminToken}`),
      ]);

    const event = await Event.findById(eventId);

    const bookings = await Booking.find({
      eventId,
    });

    if (bookingResponse.status === 201) {
      expect(deletionResponse.status).toBe(409);

      expect(event).not.toBeNull();
      expect(event?.availableSeats).toBe(7);
      expect(bookings).toHaveLength(1);
    } else {
      expect(bookingResponse.status).toBe(404);
      expect(deletionResponse.status).toBe(200);

      expect(event).toBeNull();
      expect(bookings).toHaveLength(0);
    }
  });
});

describe("Event update integrity", () => {
  let eventId: string;
  let bookingId: string;

  beforeEach(async () => {
    const event = await Event.create({
      ...validEvent,
      dateTime: new Date(Date.now() + 86400000),
      ticketPrice: 499,
      availableSeats: 10,
    });

    eventId = event._id.toString();

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 })
      .expect(201);

    bookingId = response.body.booking._id;
  });

  it("should prevent rescheduling an event with confirmed bookings", async () => {
    const originalEvent = await Event.findById(eventId);

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        dateTime: new Date(
          Date.now() + 172800000
        ).toISOString(),
      });

    expect(response.status).toBe(409);

    const updatedEvent = await Event.findById(eventId);

    expect(updatedEvent?.dateTime.getTime()).toBe(
      originalEvent?.dateTime.getTime()
    );
  });

  it("should prevent changing venue with confirmed bookings", async () => {
    const originalEvent = await Event.findById(eventId);

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        venue: "Mumbai",
      });

    expect(response.status).toBe(409);

    const event = await Event.findById(eventId);

    expect(event?.venue).toBe(originalEvent?.venue);
  });

  it("should allow updating ticket price without changing booking price", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ticketPrice: 799,
      });

    expect(response.status).toBe(200);

    const event = await Event.findById(eventId);
    const booking = await Booking.findById(bookingId);

    expect(event?.ticketPrice).toBe(799);
    expect(booking?.ticketPrice).toBe(499);
    expect(booking?.totalPrice).toBe(1497);
  });

  it("should allow rescheduling when all bookings are cancelled", async () => {
    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);

    const newDate = new Date(
      Date.now() + 172800000
    ).toISOString();

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        dateTime: newDate,
      });

    expect(response.status).toBe(200);

    const event = await Event.findById(eventId);

    expect(event?.dateTime.toISOString()).toBe(newDate);
  });

  it("should allow updating the event name", async () => {
    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Updated Tech Summit",
      });

    expect(response.status).toBe(200);

    const event = await Event.findById(eventId);

    expect(event?.name).toBe("Updated Tech Summit");
  });

  it("should allow submitting the existing event date", async () => {
    const event = await Event.findById(eventId);

    const response = await request(app)
      .put(`/api/events/${eventId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        dateTime: event!.dateTime.toISOString(),
      });

    expect(response.status).toBe(200);
  });
});

describe("Event ticket price validation", () => {
  it.each([
    499.999,
    0.001,
    100.123,
    Number.MAX_SAFE_INTEGER,
  ])("should reject invalid ticket price: %s", async (price) => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        ticketPrice: price,
      });

    expect(response.status).toBe(400);
  });

  it.each([
    0,
    499,
    499.5,
    499.99,
  ])("should accept valid ticket price: %s", async (price) => {
    const response = await request(app)
      .post("/api/events")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ...validEvent,
        ticketPrice: price,
      });

    expect(response.status).toBe(201);

    expect(response.body.event.ticketPrice).toBe(price);
  });

  it("should reject invalid ticket price during update", async () => {
    const event = await Event.create(validEvent);

    const response = await request(app)
      .put(`/api/events/${event._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        ticketPrice: 499.999,
      });

    expect(response.status).toBe(400);

    const updatedEvent = await Event.findById(event._id);

    expect(updatedEvent?.ticketPrice).toBe(
      validEvent.ticketPrice
    );
  });
});