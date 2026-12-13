import {
  describe,
  it,
  expect,
} from "vitest";

import {
  calculateTotalPrice,
  validateTicketQuantity,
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
