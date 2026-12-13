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

import MyBookingsPage from "../pages/MyBookingsPage";

import { bookingApi } from "../api/bookingApi";

vi.mock("../api/bookingApi", () => ({
  bookingApi: {
    getMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
}));

const now = Date.now();

const futureDate = new Date(
  now + 86400000
).toISOString();

const mockBookings = [
  {
    _id: "booking1",
    eventId: {
      _id: "event1",
      name: "Tech Innovation Summit",
      category: "Technology",
      venue: "New Delhi",
      dateTime: futureDate,
      ticketPrice: 499,
    },
    tickets: 2,
    ticketPrice: 499,
    totalPrice: 998,
    status: "CONFIRMED",
    bookingTime: new Date(now).toISOString(),
  },
  {
    _id: "booking2",
    eventId: {
      _id: "event2",
      name: "Live Music Festival",
      category: "Music",
      venue: "Mumbai",
      dateTime: futureDate,
      ticketPrice: 999,
    },
    tickets: 1,
    ticketPrice: 999,
    totalPrice: 999,
    status: "CANCELLED",
    bookingTime: new Date(now).toISOString(),
    cancelledAt: new Date(now).toISOString(),
  },
];

const cancelledBooking = {
  ...mockBookings[0],
  status: "CANCELLED",
  cancelledAt: new Date(now).toISOString(),
};

function createResponse(
  bookings = mockBookings
) {
  return {
    success: true,
    count: bookings.length,
    bookings,
  };
}

function renderPage() {
  return render(
    <MemoryRouter>
      <MyBookingsPage />
    </MemoryRouter>
  );
}

async function openCancellation(user) {
  await user.click(
    await screen.findByRole("button", {
      name: "Cancel Booking",
    })
  );
}

describe("My Bookings Page", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    bookingApi.getMyBookings.mockResolvedValue(
      createResponse()
    );

    bookingApi.cancelBooking.mockResolvedValue({
      success: true,
      booking: cancelledBooking,
    });
  });

  it("should display loading state", () => {
    bookingApi.getMyBookings.mockImplementation(
      () => new Promise(() => {})
    );

    renderPage();

    expect(
      screen.getByRole("status", {
        name: "Loading bookings",
      })
    ).toBeInTheDocument();
  });

  it("should fetch and display booking history", async () => {
    renderPage();

    expect(
      await screen.findByRole("heading", {
        name: "Tech Innovation Summit",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "Live Music Festival",
      })
    ).toBeInTheDocument();

    expect(
      bookingApi.getMyBookings
    ).toHaveBeenCalledTimes(1);
  });

  it("should display an empty booking history", async () => {
    bookingApi.getMyBookings.mockResolvedValue(
      createResponse([])
    );

    renderPage();

    expect(
      await screen.findByText("No bookings yet")
    ).toBeInTheDocument();
  });

  it("should display API errors", async () => {
    bookingApi.getMyBookings.mockRejectedValue(
      new Error("Unable to load bookings")
    );

    renderPage();

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Unable to load bookings"
    );
  });

  it("should retry after an API error", async () => {
    bookingApi.getMyBookings
      .mockRejectedValueOnce(
        new Error("Server unavailable")
      )
      .mockResolvedValueOnce(
        createResponse()
      );

    const user = userEvent.setup();

    renderPage();

    await user.click(
      await screen.findByRole("button", {
        name: "Try Again",
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Tech Innovation Summit",
      })
    ).toBeInTheDocument();
  });

  it("should display booking statistics", async () => {
    renderPage();

    const stats = await screen.findByRole(
      "region",
      {
        name: "Booking statistics",
      }
    );

    expect(
      within(stats).getByText("Total Bookings")
    ).toBeInTheDocument();

    expect(
      within(stats).getByText(/₹998/)
    ).toBeInTheDocument();
  });

  it("should filter confirmed bookings", async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByRole("heading", {
      name: "Tech Innovation Summit",
    });

    await user.click(
      screen.getByRole("button", {
        name: /^Confirmed/,
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "Tech Innovation Summit",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Live Music Festival",
      })
    ).not.toBeInTheDocument();
  });

  it("should filter cancelled bookings", async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByRole("heading", {
      name: "Live Music Festival",
    });

    await user.click(
      screen.getByRole("button", {
        name: /^Cancelled/,
      })
    );

    expect(
      screen.getByRole("heading", {
        name: "Live Music Festival",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Tech Innovation Summit",
      })
    ).not.toBeInTheDocument();
  });

  it("should display no matching bookings", async () => {
    bookingApi.getMyBookings.mockResolvedValue(
      createResponse([mockBookings[0]])
    );

    const user = userEvent.setup();

    renderPage();

    await screen.findByRole("heading", {
      name: "Tech Innovation Summit",
    });

    await user.click(
      screen.getByRole("button", {
        name: /^Cancelled/,
      })
    );

    expect(
      screen.getByText("No matching bookings")
    ).toBeInTheDocument();
  });

  it("should open the cancellation confirmation modal", async () => {
    const user = userEvent.setup();

    renderPage();

    await openCancellation(user);

    expect(
      screen.getByRole("dialog", {
        name: "Cancel Booking",
      })
    ).toBeInTheDocument();
  });

  it("should close the modal without cancelling", async () => {
    const user = userEvent.setup();

    renderPage();

    await openCancellation(user);

    await user.click(
      screen.getByRole("button", {
        name: "Keep Booking",
      })
    );

    expect(
      screen.queryByRole("dialog")
    ).not.toBeInTheDocument();

    expect(
      bookingApi.cancelBooking
    ).not.toHaveBeenCalled();
  });

  it("should cancel the selected booking", async () => {
    const user = userEvent.setup();

    renderPage();

    await openCancellation(user);

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Cancellation",
      })
    );

    expect(
      bookingApi.cancelBooking
    ).toHaveBeenCalledWith("booking1");

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog")
      ).not.toBeInTheDocument();
    });
  });

  it("should refresh booking history after cancellation", async () => {
    bookingApi.getMyBookings
      .mockResolvedValueOnce(
        createResponse()
      )
      .mockResolvedValueOnce(
        createResponse([
          cancelledBooking,
          mockBookings[1],
        ])
      );

    const user = userEvent.setup();

    renderPage();

    await openCancellation(user);

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Cancellation",
      })
    );

    await waitFor(() => {
      expect(
        bookingApi.getMyBookings
      ).toHaveBeenCalledTimes(2);
    });

    await waitFor(() => {
      expect(
        screen.getAllByText("CANCELLED")
      ).toHaveLength(2);
    });

    expect(
      screen.queryByRole("button", {
        name: "Cancel Booking",
      })
    ).not.toBeInTheDocument();
  });

  it("should prevent duplicate cancellation requests", async () => {
    bookingApi.cancelBooking.mockImplementation(
      () => new Promise(() => {})
    );

    const user = userEvent.setup();

    renderPage();

    await openCancellation(user);

    const button = screen.getByRole(
      "button",
      {
        name: "Confirm Cancellation",
      }
    );

    await user.dblClick(button);

    expect(button).toBeDisabled();

    expect(
      bookingApi.cancelBooking
    ).toHaveBeenCalledTimes(1);
  });

  it("should display cancellation errors", async () => {
    bookingApi.cancelBooking.mockRejectedValue(
      Object.assign(
        new Error("Event has already started"),
        { status: 409 }
      )
    );

    const user = userEvent.setup();

    renderPage();

    await openCancellation(user);

    await user.click(
      screen.getByRole("button", {
        name: "Confirm Cancellation",
      })
    );

    const dialog = screen.getByRole("dialog");

    expect(
      await within(dialog).findByRole("alert")
    ).toHaveTextContent(
      "Event has already started"
    );

    expect(
      within(dialog).getByRole("button", {
        name: "Confirm Cancellation",
      })
    ).toBeDisabled();
  });

  it("should refresh bookings manually", async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByRole("heading", {
      name: "Tech Innovation Summit",
    });

    await user.click(
      screen.getByRole("button", {
        name: "Refresh Bookings",
      })
    );

    await waitFor(() => {
      expect(
        bookingApi.getMyBookings
      ).toHaveBeenCalledTimes(2);
    });
  });

  it("should abort the request on unmount", () => {
    bookingApi.getMyBookings.mockImplementation(
      () => new Promise(() => {})
    );

    const { unmount } = renderPage();

    const signal =
      bookingApi.getMyBookings.mock.calls[0][0];

    expect(signal.aborted).toBe(false);

    unmount();

    expect(signal.aborted).toBe(true);
  });
});