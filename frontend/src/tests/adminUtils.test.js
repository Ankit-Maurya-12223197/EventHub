import { describe, it, expect } from "vitest";

import {
  validateEventForm,
  validateSeats,
  buildEventPayload,
  getAdminStats,
  toDateTimeLocal,
} from "../utils/adminUtils";

const now = Date.now();

const validForm = {
  eventCode: "EVT101",
  name: "Tech Summit",
  venue: "New Delhi",
  category: "Technology",
  dateTime: toDateTimeLocal(
    new Date(now + 86400000).toISOString()
  ),
  ticketPrice: "499",
  availableSeats: "100",
};

describe("Admin utilities", () => {
  it("should accept valid event data", () => {
    expect(
      validateEventForm(validForm, false, now)
    ).toEqual({});
  });

  it("should reject an empty event code", () => {
    expect(
      validateEventForm(
        { ...validForm, eventCode: "" },
        false,
        now
      ).eventCode
    ).toBeDefined();
  });

  it("should reject an empty event name", () => {
    expect(
      validateEventForm(
        { ...validForm, name: "" },
        false,
        now
      ).name
    ).toBeDefined();
  });

  it("should reject an empty venue", () => {
    expect(
      validateEventForm(
        { ...validForm, venue: "" },
        false,
        now
      ).venue
    ).toBeDefined();
  });

  it("should reject an empty category", () => {
    expect(
      validateEventForm(
        { ...validForm, category: "" },
        false,
        now
      ).category
    ).toBeDefined();
  });

  it("should reject past event dates", () => {
    expect(
      validateEventForm(
        {
          ...validForm,
          dateTime: "2020-01-01T10:00",
        },
        false,
        now
      ).dateTime
    ).toBeDefined();
  });

  it("should reject negative prices", () => {
    expect(
      validateEventForm(
        { ...validForm, ticketPrice: "-100" },
        false,
        now
      ).ticketPrice
    ).toBeDefined();
  });

  it("should reject prices with more than two decimal places", () => {
    expect(
      validateEventForm(
        { ...validForm, ticketPrice: "10.123" },
        false,
        now
      ).ticketPrice
    ).toBeDefined();
  });

  it("should allow free events", () => {
    expect(
      validateEventForm(
        { ...validForm, ticketPrice: "0" },
        false,
        now
      )
    ).toEqual({});
  });

  it("should reject negative available seats", () => {
    expect(
      validateEventForm(
        { ...validForm, availableSeats: "-1" },
        false,
        now
      ).availableSeats
    ).toBeDefined();
  });

  it("should reject fractional seats", () => {
    expect(
      validateEventForm(
        { ...validForm, availableSeats: "1.5" },
        false,
        now
      ).availableSeats
    ).toBeDefined();
  });

  it("should allow zero available seats", () => {
    expect(
      validateEventForm(
        { ...validForm, availableSeats: "0" },
        false,
        now
      )
    ).toEqual({});
  });

  it("should normalize event payload", () => {
    const payload = buildEventPayload({
      ...validForm,
      eventCode: " evt101 ",
      name: " Tech Summit ",
    });

    expect(payload.eventCode).toBe("EVT101");
    expect(payload.name).toBe("Tech Summit");
    expect(payload.ticketPrice).toBe(499);
    expect(payload.availableSeats).toBe(100);
  });

  it("should exclude available seats from update payload", () => {
    const payload = buildEventPayload(
      validForm,
      true
    );

    expect(payload).not.toHaveProperty(
      "availableSeats"
    );
  });

  it("should accept a positive integer for additional seats", () => {
    expect(validateSeats("50")).toBeNull();
  });

  it("should reject zero additional seats", () => {
    expect(validateSeats("0")).not.toBeNull();
  });

  it("should reject negative additional seats", () => {
    expect(validateSeats("-5")).not.toBeNull();
  });

  it("should reject fractional additional seats", () => {
    expect(validateSeats("2.5")).not.toBeNull();
  });

  it("should calculate admin statistics", () => {
    expect(
      getAdminStats([
        { availableSeats: 100 },
        { availableSeats: 50 },
        { availableSeats: 0 },
      ])
    ).toEqual({
      totalEvents: 3,
      availableSeats: 150,
      soldOutEvents: 1,
    });
  });

  it("should calculate empty statistics", () => {
    expect(getAdminStats([])).toEqual({
      totalEvents: 0,
      availableSeats: 0,
      soldOutEvents: 0,
    });
  });
});