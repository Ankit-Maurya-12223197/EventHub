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

import EventCard from "../components/events/EventCard";

const now = Date.now();

const mockEvent = {
  _id: "event123",
  eventCode: "EVT001",
  name: "Tech Innovation Summit",
  venue: "New Delhi",
  category: "Technology",
  dateTime: new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString(),
  ticketPrice: 499,
  availableSeats: 100,
};

describe("EventCard", () => {
  it("should display event information", () => {
    render(<EventCard event={mockEvent} />);

    expect(
      screen.getByText("Tech Innovation Summit")
    ).toBeInTheDocument();

    expect(
      screen.getByText("New Delhi")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Technology")
    ).toBeInTheDocument();

    expect(
      screen.getByText(/₹499/)
    ).toBeInTheDocument();
  });

  it("should display available seats", () => {
    render(<EventCard event={mockEvent} />);

    expect(
      screen.getByText("100 seats available")
    ).toBeInTheDocument();
  });

  it("should enable booking for available events", () => {
    render(
      <EventCard
        event={mockEvent}
        onBook={vi.fn()}
        now={now}
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Book Tickets",
      })
    ).toBeEnabled();
  });

  it("should disable booking for sold-out events", () => {
    render(
      <EventCard
        event={{
          ...mockEvent,
          availableSeats: 0,
        }}
        onBook={vi.fn()}
        now={now}
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Sold Out",
      })
    ).toBeDisabled();
  });

  it("should disable booking for past events", () => {
    render(
      <EventCard
        event={{
          ...mockEvent,
          dateTime: "2020-01-01T10:00:00.000Z",
        }}
        onBook={vi.fn()}
        now={now}
      />
    );

    expect(
      screen.getByRole("button", {
        name: "Event Started",
      })
    ).toBeDisabled();
  });

  it("should display limited seat availability", () => {
    render(
      <EventCard
        event={{
          ...mockEvent,
          availableSeats: 5,
        }}
      />
    );

    expect(
      screen.getByText("Only 5 seats left!")
    ).toBeInTheDocument();
  });

  it("should display free events correctly", () => {
    render(
      <EventCard
        event={{
          ...mockEvent,
          ticketPrice: 0,
        }}
      />
    );

    expect(
      screen.getByText("Free")
    ).toBeInTheDocument();
  });

  it("should call the booking handler with the selected event", async () => {
    const onBook = vi.fn();
    const user = userEvent.setup();

    render(
      <EventCard
        event={mockEvent}
        onBook={onBook}
        now={now}
      />
    );

    await user.click(
      screen.getByRole("button", {
        name: "Book Tickets",
      })
    );

    expect(onBook).toHaveBeenCalledWith(mockEvent);
  });

  it("should support unknown categories", () => {
    render(
      <EventCard
        event={{
          ...mockEvent,
          category: "Adventure",
        }}
      />
    );

    expect(
      screen.getByText("Adventure")
    ).toBeInTheDocument();
  });
});