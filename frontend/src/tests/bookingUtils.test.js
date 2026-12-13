import {
  describe,
  it,
  expect,
} from "vitest";

import {
  calculateTotalPrice,
  validateTicketQuantity,
  canCancelBooking,
  getBookingStats,
  filterBookings,
} from "../utils/bookingUtils";

describe("Booking utilities", () => {
  it("should calculate the total ticket price", () => {
    expect(
      calculateTotalPrice(499, 2)
    ).toBe(998);
  });

  it("should calculate decimal prices correctly", () => {
    expect(
      calculateTotalPrice(99.99, 3)
    ).toBe(299.97);
  });

  it("should support free events", () => {
    expect(
      calculateTotalPrice(0, 5)
    ).toBe(0);
  });

  it("should avoid floating-point precision errors", () => {
    expect(
      calculateTotalPrice(0.1, 3)
    ).toBe(0.3);
  });

  it("should reject invalid ticket prices", () => {
    expect(() =>
      calculateTotalPrice(-100, 2)
    ).toThrow();
  });

  it("should accept valid ticket quantities", () => {
    expect(
      validateTicketQuantity(2, 50)
    ).toBeNull();
  });

  it("should reject zero tickets", () => {
    expect(
      validateTicketQuantity(0, 50)
    ).not.toBeNull();
  });

  it("should reject negative tickets", () => {
    expect(
      validateTicketQuantity(-2, 50)
    ).not.toBeNull();
  });

  it("should reject fractional tickets", () => {
    expect(
      validateTicketQuantity(1.5, 50)
    ).not.toBeNull();
  });

  it("should reject quantities above available seats", () => {
    expect(
      validateTicketQuantity(51, 50)
    ).not.toBeNull();
  });

  it("should accept all remaining seats", () => {
    expect(
      validateTicketQuantity(50, 50)
    ).toBeNull();
  });

  it("should reject booking sold-out events", () => {
    expect(
      validateTicketQuantity(1, 0)
    ).not.toBeNull();
  });

  it("should reject non-numeric quantities", () => {
    expect(
      validateTicketQuantity("2", 50)
    ).not.toBeNull();
  });
});

describe("Booking history utilities", () => {
  const now = Date.now();

  const futureEvent = {
    dateTime: new Date(
      now + 86400000
    ).toISOString(),
  };

  const pastEvent = {
    dateTime: new Date(
      now - 86400000
    ).toISOString(),
  };

  const confirmedBooking = {
    _id: "booking1",
    status: "CONFIRMED",
    tickets: 2,
    totalPrice: 998,
    eventId: futureEvent,
  };

  const cancelledBooking = {
    _id: "booking2",
    status: "CANCELLED",
    tickets: 1,
    totalPrice: 499,
    eventId: futureEvent,
  };

  const bookings = [
    confirmedBooking,
    cancelledBooking,
  ];

  it("should allow cancellation of upcoming confirmed bookings", () => {
    expect(
      canCancelBooking(confirmedBooking, now)
    ).toBe(true);
  });

  it("should prevent cancellation of cancelled bookings", () => {
    expect(
      canCancelBooking(cancelledBooking, now)
    ).toBe(false);
  });

  it("should prevent cancellation after event starts", () => {
    expect(
      canCancelBooking(
        {
          ...confirmedBooking,
          eventId: pastEvent,
        },
        now
      )
    ).toBe(false);
  });

  it("should prevent cancellation at the exact event start time", () => {
    expect(
      canCancelBooking(
        {
          ...confirmedBooking,
          eventId: {
            dateTime: new Date(now).toISOString(),
          },
        },
        now
      )
    ).toBe(false);
  });

  it("should prevent cancellation when event details are missing", () => {
    expect(
      canCancelBooking(
        {
          ...confirmedBooking,
          eventId: null,
        },
        now
      )
    ).toBe(false);
  });

  it("should calculate booking statistics", () => {
    expect(getBookingStats(bookings)).toEqual({
      totalBookings: 2,
      confirmedBookings: 1,
      cancelledBookings: 1,
      totalAmount: 998,
    });
  });

  it("should return zero statistics for empty bookings", () => {
    expect(getBookingStats([])).toEqual({
      totalBookings: 0,
      confirmedBookings: 0,
      cancelledBookings: 0,
      totalAmount: 0,
    });
  });

  it("should exclude cancelled bookings from total amount", () => {
    expect(
      getBookingStats([cancelledBooking])
        .totalAmount
    ).toBe(0);
  });

  it("should return all bookings", () => {
    expect(
      filterBookings(bookings, "ALL")
    ).toEqual(bookings);
  });

  it("should filter confirmed bookings", () => {
    expect(
      filterBookings(bookings, "CONFIRMED")
    ).toEqual([confirmedBooking]);
  });

  it("should filter cancelled bookings", () => {
    expect(
      filterBookings(bookings, "CANCELLED")
    ).toEqual([cancelledBooking]);
  });

  it("should return an empty array when no bookings match", () => {
    expect(
      filterBookings(
        [confirmedBooking],
        "CANCELLED"
      )
    ).toEqual([]);
  });
});