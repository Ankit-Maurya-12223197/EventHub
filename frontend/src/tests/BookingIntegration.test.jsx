import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from "vitest";

import {
  render,
  screen,
  within,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { MemoryRouter } from "react-router-dom";

import EventsPage from "../pages/EventsPage";

import { eventApi } from "../api/eventApi";
import { bookingApi } from "../api/bookingApi";

vi.mock("../api/eventApi", () => ({
  eventApi: {
    getUpcomingEvents: vi.fn(),
    searchEvents: vi.fn(),
  },
}));

vi.mock("../api/bookingApi", () => ({
  bookingApi: {
    bookTickets: vi.fn(),
  },
}));

const mockEvent = {
  _id: "event123",
  eventCode: "EVT101",
  name: "Tech Innovation Summit",
  category: "Technology",
  venue: "New Delhi",
  dateTime: new Date(
    Date.now() + 86400000
  ).toISOString(),
  ticketPrice: 499,
  availableSeats: 50,
};

const mockBooking = {
  _id: "booking123",
  eventId: "event123",
  tickets: 2,
  ticketPrice: 499,
  totalPrice: 998,
  status: "CONFIRMED",
};

function createSearchResponse(event) {
  return {
    success: true,
    count: 1,
    events: [event],
    pagination: {
      page: 1,
      limit: 9,
      totalEvents: 1,
      totalPages: 1,
    },
  };
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/events"]}>
      <EventsPage />
    </MemoryRouter>
  );
}

async function openBooking(user) {
  await user.click(
    await screen.findByRole("button", {
      name: "Book Tickets",
    })
  );
}

describe("Ticket Booking Integration", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    eventApi.getUpcomingEvents.mockResolvedValue({
      events: [mockEvent],
    });

    eventApi.searchEvents.mockResolvedValue(
      createSearchResponse(mockEvent)
    );

    bookingApi.bookTickets.mockResolvedValue({
      success: true,
      booking: mockBooking,
    });
  });

  it("should open the booking modal from an event card", async () => {
    const user = userEvent.setup();

    renderPage();

    await openBooking(user);

    expect(
      screen.getByRole("dialog", {
        name: "Book Tickets",
      })
    ).toBeInTheDocument();
  });

  it("should close the booking modal without submitting", async () => {
    const user = userEvent.setup();

    renderPage();

    await openBooking(user);

    await user.click(
      screen.getByRole("button", {
        name: "Cancel",
      })
    );

    expect(
      screen.queryByRole("dialog")
    ).not.toBeInTheDocument();

    expect(
      bookingApi.bookTickets
    ).not.toHaveBeenCalled();
  });

  it("should book tickets and display confirmation", async () => {
    const user = userEvent.setup();

    renderPage();

    await openBooking(user);

    await user.click(
      screen.getByRole("button", {
        name: "Increase ticket quantity",
      })
    );

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    expect(
      await screen.findByText("Booking Confirmed!")
    ).toBeInTheDocument();

    expect(
      bookingApi.bookTickets
    ).toHaveBeenCalledWith("event123", 2);

    expect(
      screen.getByText("booking123")
    ).toBeInTheDocument();
  });

  it("should refresh events after successful booking", async () => {
    const updatedEvent = {
      ...mockEvent,
      availableSeats: 48,
    };

    eventApi.searchEvents
      .mockResolvedValueOnce(
        createSearchResponse(mockEvent)
      )
      .mockResolvedValueOnce(
        createSearchResponse(updatedEvent)
      );

    eventApi.getUpcomingEvents
      .mockResolvedValueOnce({
        events: [mockEvent],
      })
      .mockResolvedValueOnce({
        events: [updatedEvent],
      });

    const user = userEvent.setup();

    renderPage();

    await openBooking(user);

    await user.click(
      screen.getByRole("button", {
        name: "Increase ticket quantity",
      })
    );

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    await screen.findByText(
      "Booking Confirmed!"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Continue Exploring",
      })
    );

    expect(
      await screen.findByText("48 seats available")
    ).toBeInTheDocument();

    expect(
      eventApi.searchEvents
    ).toHaveBeenCalledTimes(2);

    expect(
      eventApi.getUpcomingEvents
    ).toHaveBeenCalledTimes(2);
  });

  it("should display confirmed backend price", async () => {
    bookingApi.bookTickets.mockResolvedValue({
      success: true,
      booking: {
        ...mockBooking,
        tickets: 1,
        ticketPrice: 599,
        totalPrice: 599,
      },
    });

    const user = userEvent.setup();

    renderPage();

    await openBooking(user);

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    const dialog = await screen.findByRole(
      "dialog",
      { name: "Booking Confirmation" }
    );

    expect(
      within(dialog).getByText(/₹599/)
    ).toBeInTheDocument();
  });

  it("should provide a link to My Bookings", async () => {
    const user = userEvent.setup();

    renderPage();

    await openBooking(user);

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    expect(
      await screen.findByRole("link", {
        name: "View My Bookings",
      })
    ).toHaveAttribute(
      "href",
      "/my-bookings"
    );
  });

  it("should handle concurrent booking conflicts", async () => {
    bookingApi.bookTickets.mockRejectedValue(
      Object.assign(
        new Error("Insufficient available seats"),
        { status: 409 }
      )
    );

    const user = userEvent.setup();

    renderPage();

    await openBooking(user);

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Booking",
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Insufficient available seats"
    );

    expect(
      screen.queryByText("Booking Confirmed!")
    ).not.toBeInTheDocument();

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenCalledTimes(2);
    });
  });
});