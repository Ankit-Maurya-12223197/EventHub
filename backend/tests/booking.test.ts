import request from "supertest";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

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

let userToken: string;
let secondUserToken: string;

let userId: string;
let eventId: string;

beforeAll(async () => {
  await connectTestDB();
});

beforeEach(async () => {
  const password = await bcrypt.hash("Password123", 4);

  const user = await User.create({
    name: "Test User",
    email: "user@example.com",
    password,
    role: UserRole.USER,
  });

  await User.create({
    name: "Second User",
    email: "second@example.com",
    password,
    role: UserRole.USER,
  });

  userId = user._id.toString();

  const loginResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email: "user@example.com",
      password: "Password123",
    });

  expect(loginResponse.status).toBe(200);

  userToken = loginResponse.body.token;

  const secondLoginResponse = await request(app)
    .post("/api/auth/login")
    .send({
      email: "second@example.com",
      password: "Password123",
    });

  expect(secondLoginResponse.status).toBe(200);

  secondUserToken = secondLoginResponse.body.token;

  const event = await Event.create({
    eventCode: "EVT001",
    name: "Tech Innovation Summit",
    venue: "New Delhi",
    category: "Technology",
    dateTime: new Date(Date.now() + 86400000),
    ticketPrice: 499,
    availableSeats: 10,
  });

  eventId = event._id.toString();
});

afterEach(async () => {
  jest.restoreAllMocks();
  await clearTestDB();
});

afterAll(async () => {
  await disconnectTestDB();
});

describe("POST /api/events/:id/book", () => {
  it("should successfully book tickets", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 3,
      });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);

    expect(response.body.booking.tickets).toBe(3);
    expect(response.body.booking.ticketPrice).toBe(499);
    expect(response.body.booking.totalPrice).toBe(1497);

    expect(response.body.booking.status).toBe(
      BookingStatus.CONFIRMED
    );

    expect(response.body.booking.userId).toBe(userId);
    expect(response.body.booking.eventId).toBe(eventId);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(7);

    expect(await Booking.countDocuments()).toBe(1);
  });

  it("should reject booking without authentication", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .send({
        tickets: 3,
      });

    expect(response.status).toBe(401);
  });

  it("should reject booking more than available seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 11,
      });

    expect(response.status).toBe(409);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it.each([
    { tickets: 0 },
    { tickets: -1 },
    { tickets: 2.5 },
    { tickets: "3" },
    { tickets: null },
    {},
  ])("should reject invalid ticket quantity: %j", async (data) => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send(data);

    expect(response.status).toBe(400);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it("should return 404 for a nonexistent event", async () => {
    const nonexistentId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post(`/api/events/${nonexistentId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    expect(response.status).toBe(404);
  });

  it("should reject an invalid event ID", async () => {
    const response = await request(app)
      .post("/api/events/invalid-id/book")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    expect(response.status).toBe(400);
  });

  it("should reject booking for a past event", async () => {
    await Event.findByIdAndUpdate(eventId, {
      dateTime: new Date(Date.now() - 86400000),
    });

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 2,
      });

    expect(response.status).toBe(409);
    expect(await Booking.countDocuments()).toBe(0);

    const event = await Event.findById(eventId);
    expect(event?.availableSeats).toBe(10);
  });

  it("should allow booking all remaining seats", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 10,
      });

    expect(response.status).toBe(201);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(0);
  });

  it("should reject booking a sold-out event", async () => {
    await Event.findByIdAndUpdate(eventId, {
      availableSeats: 0,
    });

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 1,
      });

    expect(response.status).toBe(409);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it("should reject client-supplied ticket prices", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 3,
        ticketPrice: 1,
        totalPrice: 3,
      });

    expect(response.status).toBe(400);
    expect(await Booking.countDocuments()).toBe(0);
  });

  it("should preserve the original booking price", async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 3,
      });

    expect(response.status).toBe(201);

    const bookingId = response.body.booking._id;

    await Event.findByIdAndUpdate(eventId, {
      ticketPrice: 999,
    });

    const booking = await Booking.findById(bookingId);

    expect(booking?.ticketPrice).toBe(499);
    expect(booking?.totalPrice).toBe(1497);
  });

  it("should prevent concurrent overbooking", async () => {
    const responses = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 7 }),

      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${secondUserToken}`)
        .send({ tickets: 7 }),
    ]);

    const statuses = responses
      .map((response) => response.status)
      .sort((a, b) => a - b);

    expect(statuses).toEqual([201, 409]);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(3);
    expect(await Booking.countDocuments()).toBe(1);
  });

  it("should support concurrent valid bookings", async () => {
    const responses = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${userToken}`)
        .send({ tickets: 4 }),

      request(app)
        .post(`/api/events/${eventId}/book`)
        .set("Authorization", `Bearer ${secondUserToken}`)
        .send({ tickets: 5 }),
    ]);

    expect(responses[0].status).toBe(201);
    expect(responses[1].status).toBe(201);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(1);
    expect(await Booking.countDocuments()).toBe(2);
  });

  it("should roll back seats if booking creation fails", async () => {
    jest
      .spyOn(Booking.prototype, "save")
      .mockRejectedValueOnce(
        new Error("Simulated booking creation failure")
      );

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 3,
      });

    expect(response.status).toBe(500);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(10);
    expect(await Booking.countDocuments()).toBe(0);
  });
});

describe("GET /api/bookings/me", () => {
  it("should return authenticated user's bookings", async () => {
    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 })
      .expect(201);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.count).toBe(1);
    expect(response.body.bookings).toHaveLength(1);

    expect(response.body.bookings[0].tickets).toBe(3);
    expect(response.body.bookings[0].totalPrice).toBe(1497);
    expect(response.body.bookings[0].userId).toBe(userId);
  });

  it("should not return another user's bookings", async () => {
    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 })
      .expect(201);

    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${secondUserToken}`)
      .send({ tickets: 3 })
      .expect(201);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(response.body.bookings[0].tickets).toBe(2);
    expect(response.body.bookings[0].userId).toBe(userId);
  });

  it("should return populated event details", async () => {
    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 2 })
      .expect(201);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);

    const event = response.body.bookings[0].eventId;

    expect(event._id).toBe(eventId);
    expect(event.eventCode).toBe("EVT001");
    expect(event.name).toBe("Tech Innovation Summit");
    expect(event.venue).toBe("New Delhi");
    expect(event.category).toBe("Technology");
  });

  it("should return an empty array when user has no bookings", async () => {
    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.count).toBe(0);
    expect(response.body.bookings).toEqual([]);
  });

  it("should include cancelled bookings", async () => {
    await Booking.create({
      userId,
      eventId,
      tickets: 2,
      ticketPrice: 499,
      totalPrice: 998,
      status: BookingStatus.CANCELLED,
      cancelledAt: new Date(),
    });

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);

    expect(response.body.bookings[0].status).toBe(
      BookingStatus.CANCELLED
    );
  });

  it("should return bookings in newest-first order", async () => {
    await Booking.create([
      {
        userId,
        eventId,
        tickets: 1,
        ticketPrice: 499,
        totalPrice: 499,
        bookingTime: new Date(Date.now() - 60000),
      },
      {
        userId,
        eventId,
        tickets: 2,
        ticketPrice: 499,
        totalPrice: 998,
        bookingTime: new Date(),
      },
    ]);

    const response = await request(app)
      .get("/api/bookings/me")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(2);
    expect(response.body.bookings[0].tickets).toBe(2);
    expect(response.body.bookings[1].tickets).toBe(1);
  });

  it("should reject unauthenticated requests", async () => {
    const response = await request(app)
      .get("/api/bookings/me");

    expect(response.status).toBe(401);
  });
});

describe("POST /api/bookings/:id/cancel", () => {
  let bookingId: string;

  beforeEach(async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        tickets: 3,
      });

    expect(response.status).toBe(201);

    bookingId = response.body.booking._id;
  });

  it("should cancel a confirmed booking", async () => {
    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);

    expect(response.body.booking.status).toBe(
      BookingStatus.CANCELLED
    );

    expect(response.body.booking.cancelledAt).toBeDefined();

    const booking = await Booking.findById(bookingId);

    expect(booking?.status).toBe(
      BookingStatus.CANCELLED
    );
  });

  it("should restore available seats after cancellation", async () => {
    const eventBefore = await Event.findById(eventId);

    expect(eventBefore?.availableSeats).toBe(7);

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(200);

    const eventAfter = await Event.findById(eventId);

    expect(eventAfter?.availableSeats).toBe(10);
  });

  it("should preserve the original booking information", async () => {
    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);

    const booking = await Booking.findById(bookingId);

    expect(booking).not.toBeNull();
    expect(booking?.tickets).toBe(3);
    expect(booking?.ticketPrice).toBe(499);
    expect(booking?.totalPrice).toBe(1497);

    expect(await Booking.countDocuments()).toBe(1);
  });

  it("should reject cancellation by another user", async () => {
    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${secondUserToken}`);

    expect(response.status).toBe(403);

    const booking = await Booking.findById(bookingId);
    const event = await Event.findById(eventId);

    expect(booking?.status).toBe(
      BookingStatus.CONFIRMED
    );

    expect(event?.availableSeats).toBe(7);
  });

  it("should reject unauthenticated cancellation", async () => {
    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`);

    expect(response.status).toBe(401);
  });

  it("should reject cancellation of a nonexistent booking", async () => {
    const nonexistentId = new mongoose.Types.ObjectId();

    const response = await request(app)
      .post(`/api/bookings/${nonexistentId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(404);
  });

  it("should reject invalid booking ID", async () => {
    const response = await request(app)
      .post("/api/bookings/invalid-id/cancel")
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(400);
  });

  it("should prevent duplicate cancellation", async () => {
    await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(409);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(10);
  });

  it("should reject cancellation after event starts", async () => {
    await Event.findByIdAndUpdate(eventId, {
      dateTime: new Date(Date.now() - 60000),
    });

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(409);

    const booking = await Booking.findById(bookingId);
    const event = await Event.findById(eventId);

    expect(booking?.status).toBe(
      BookingStatus.CONFIRMED
    );

    expect(event?.availableSeats).toBe(7);
  });

  it("should prevent concurrent duplicate cancellation", async () => {
    const responses = await Promise.all([
      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`),

      request(app)
        .post(`/api/bookings/${bookingId}/cancel`)
        .set("Authorization", `Bearer ${userToken}`),
    ]);

    const statuses = responses
      .map((response) => response.status)
      .sort((a, b) => a - b);

    expect(statuses).toEqual([200, 409]);

    const event = await Event.findById(eventId);
    const booking = await Booking.findById(bookingId);

    expect(event?.availableSeats).toBe(10);

    expect(booking?.status).toBe(
      BookingStatus.CANCELLED
    );
  });

  it("should roll back restored seats if booking update fails", async () => {
    jest
      .spyOn(Booking, "findOneAndUpdate")
      .mockImplementationOnce(() => {
        throw new Error(
          "Simulated cancellation update failure"
        );
      });

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(500);

    const event = await Event.findById(eventId);
    const booking = await Booking.findById(bookingId);

    expect(event?.availableSeats).toBe(7);

    expect(booking?.status).toBe(
      BookingStatus.CONFIRMED
    );
  });

  it("should reject cancellation if associated event is missing", async () => {
    await Event.findByIdAndDelete(eventId);

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(409);

    const booking = await Booking.findById(bookingId);

    expect(booking?.status).toBe(
      BookingStatus.CONFIRMED
    );
  });

  it("should reject cancellation if restoring seats causes overflow", async () => {
    await Event.findByIdAndUpdate(eventId, {
      availableSeats: Number.MAX_SAFE_INTEGER,
    });

    const response = await request(app)
      .post(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`);

    expect(response.status).toBe(409);

    const event = await Event.findById(eventId);
    const booking = await Booking.findById(bookingId);

    expect(event?.availableSeats).toBe(
      Number.MAX_SAFE_INTEGER
    );

    expect(booking?.status).toBe(
      BookingStatus.CONFIRMED
    );
  });
});

describe("Booking lifecycle integrity", () => {
  it("should restore the original inventory after multiple cancellations", async () => {
    const firstResponse = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 })
      .expect(201);

    const secondResponse = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${secondUserToken}`)
      .send({ tickets: 4 })
      .expect(201);

    let event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(3);

    await request(app)
      .post(
        `/api/bookings/${firstResponse.body.booking._id}/cancel`
      )
      .set("Authorization", `Bearer ${userToken}`)
      .expect(200);

    await request(app)
      .post(
        `/api/bookings/${secondResponse.body.booking._id}/cancel`
      )
      .set("Authorization", `Bearer ${secondUserToken}`)
      .expect(200);

    event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(10);

    expect(
      await Booking.countDocuments({
        eventId,
        status: BookingStatus.CANCELLED,
      })
    ).toBe(2);
  });

  it("should maintain correct inventory during concurrent booking and cancellation", async () => {
    const initialBooking = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 4 })
      .expect(201);

    const bookingId = initialBooking.body.booking._id;

    const [bookingResponse, cancellationResponse] =
      await Promise.all([
        request(app)
          .post(`/api/events/${eventId}/book`)
          .set("Authorization", `Bearer ${secondUserToken}`)
          .send({ tickets: 3 }),

        request(app)
          .post(`/api/bookings/${bookingId}/cancel`)
          .set("Authorization", `Bearer ${userToken}`),
      ]);

    expect(bookingResponse.status).toBe(201);
    expect(cancellationResponse.status).toBe(200);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(7);

    expect(
      await Booking.countDocuments({
        eventId,
        status: BookingStatus.CONFIRMED,
      })
    ).toBe(1);

    expect(
      await Booking.countDocuments({
        eventId,
        status: BookingStatus.CANCELLED,
      })
    ).toBe(1);
  });

  it("should preserve inventory after a failed booking followed by a valid booking", async () => {
    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 15 })
      .expect(409);

    await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 5 })
      .expect(201);

    const event = await Event.findById(eventId);

    expect(event?.availableSeats).toBe(5);

    expect(
      await Booking.countDocuments({ eventId })
    ).toBe(1);
  });

  it("should preserve decimal ticket prices correctly", async () => {
    await Event.findByIdAndUpdate(eventId, {
      ticketPrice: 19.99,
    });

    const response = await request(app)
      .post(`/api/events/${eventId}/book`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ tickets: 3 })
      .expect(201);

    expect(response.body.booking.ticketPrice).toBe(19.99);
    expect(response.body.booking.totalPrice).toBe(59.97);
  });
});