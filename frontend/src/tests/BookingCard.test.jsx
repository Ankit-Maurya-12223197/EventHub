import {
  describe,
  it,
  expect,
  vi,
} from "vitest";

import {
  render,
  screen,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import BookingCard from "../components/bookings/BookingCard";

const now = Date.now();

const mockBooking = {
  _id: "booking123",
  eventId: {
    _id: "event123",
    eventCode: "EVT101",
    name: "Tech Innovation Summit",
    category: "Technology",
    venue: "New Delhi",
    dateTime: new Date(
      now + 86400000
    ).toISOString(),
    ticketPrice: 599,
    availableSeats: 48,
  },
  tickets: 2,
  ticketPrice: 499,
  totalPrice: 998,
  status: "CONFIRMED",
  bookingTime: new Date(now).toISOString(),
};

function renderCard(overrides = {}) {
  const props = {
    booking: mockBooking,
    now,
    onCancel: vi.fn(),
    ...overrides,
  };

  return {
    ...render(<BookingCard {...props} />),
    props,
  };
}

describe("Booking Card", () => {
  it("should display event name and venue", () => {
    renderCard();

    expect(
      screen.getByRole("heading", {
        name: "Tech Innovation Summit",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText("New Delhi")
    ).toBeInTheDocument();
  });

  it("should display booking ID", () => {
    renderCard();

    expect(
      screen.getByText("booking123")
    ).toBeInTheDocument();
  });

  it("should display confirmed booking status", () => {
    renderCard();

    expect(
      screen.getByText("CONFIRMED")
    ).toBeInTheDocument();
  });

  it("should display the original ticket price", () => {
    renderCard();

    expect(
      screen.getByLabelText("Booked ticket price")
    ).toHaveTextContent("₹499");

    expect(
      screen.queryByText(/₹599/)
    ).not.toBeInTheDocument();
  });

  it("should display the original total amount", () => {
    renderCard();

    expect(
      screen.getByLabelText("Booking total")
    ).toHaveTextContent("₹998");
  });

  it("should display the number of tickets", () => {
    renderCard();

    expect(
      screen.getByLabelText("Booked tickets")
    ).toHaveTextContent("2");
  });

  it("should allow cancellation of upcoming confirmed bookings", () => {
    renderCard();

    expect(
      screen.getByRole("button", {
        name: "Cancel Booking",
      })
    ).toBeEnabled();
  });

  it("should prevent cancellation of cancelled bookings", () => {
    renderCard({
      booking: {
        ...mockBooking,
        status: "CANCELLED",
        cancelledAt: new Date(now).toISOString(),
      },
    });

    expect(
      screen.getByText("CANCELLED")
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Cancel Booking",
      })
    ).not.toBeInTheDocument();
  });

  it("should prevent cancellation of past events", () => {
    renderCard({
      booking: {
        ...mockBooking,
        eventId: {
          ...mockBooking.eventId,
          dateTime: new Date(
            now - 86400000
          ).toISOString(),
        },
      },
    });

    expect(
      screen.getByText("Cancellation closed")
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Cancel Booking",
      })
    ).not.toBeInTheDocument();
  });

  it("should call onCancel with the selected booking", async () => {
    const user = userEvent.setup();

    const { props } = renderCard();

    await user.click(
      screen.getByRole("button", {
        name: "Cancel Booking",
      })
    );

    expect(
      props.onCancel
    ).toHaveBeenCalledWith(mockBooking);
  });

  it("should handle missing event details", () => {
    renderCard({
      booking: {
        ...mockBooking,
        eventId: null,
      },
    });

    expect(
      screen.getByText("Event unavailable")
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Cancel Booking",
      })
    ).not.toBeInTheDocument();
  });

  it("should display free bookings", () => {
    renderCard({
      booking: {
        ...mockBooking,
        ticketPrice: 0,
        totalPrice: 0,
      },
    });

    expect(
      screen.getByLabelText("Booking total")
    ).toHaveTextContent("Free");
  });
});