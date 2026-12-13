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
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import { MemoryRouter } from "react-router-dom";

import EventsPage from "../pages/EventsPage";
import { eventApi } from "../api/eventApi";

vi.mock("../api/eventApi", () => ({
  eventApi: {
    getUpcomingEvents: vi.fn(),
    searchEvents: vi.fn(),
  },
}));

const futureDate = new Date(
  Date.now() + 7 * 24 * 60 * 60 * 1000
).toISOString();

const mockEvents = [
  {
    _id: "event1",
    eventCode: "EVT001",
    name: "Tech Innovation Summit",
    category: "Technology",
    venue: "New Delhi",
    dateTime: futureDate,
    ticketPrice: 499,
    availableSeats: 100,
  },
  {
    _id: "event2",
    eventCode: "EVT002",
    name: "Live Music Festival",
    category: "Music",
    venue: "Mumbai",
    dateTime: futureDate,
    ticketPrice: 999,
    availableSeats: 50,
  },
];

function createResponse(events = mockEvents) {
  return {
    success: true,
    count: events.length,
    events,
    pagination: {
      page: 1,
      limit: 9,
      totalEvents: events.length,
      totalPages: Math.ceil(events.length / 9),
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

describe("Events Dashboard", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    eventApi.getUpcomingEvents.mockResolvedValue({
      events: mockEvents,
    });

    eventApi.searchEvents.mockResolvedValue(
      createResponse()
    );
  });

  it("should display loading state while fetching events", () => {
    eventApi.searchEvents.mockImplementation(
      () => new Promise(() => {})
    );

    renderPage();

    expect(
      screen.getByRole("status", {
        name: "Loading events",
      })
    ).toBeInTheDocument();
  });

  it("should fetch and display upcoming events", async () => {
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
      eventApi.searchEvents
    ).toHaveBeenCalledTimes(1);
  });

  it("should display the number of events", async () => {
    renderPage();

    expect(
      await screen.findByText("2 events found")
    ).toBeInTheDocument();
  });

  it("should display an empty state when no events exist", async () => {
    eventApi.getUpcomingEvents.mockResolvedValue({
      events: [],
    });

    eventApi.searchEvents.mockResolvedValue(
      createResponse([])
    );

    renderPage();

    expect(
      await screen.findByText(
        "No upcoming events"
      )
    ).toBeInTheDocument();
  });

  it("should display an API error", async () => {
    eventApi.searchEvents.mockRejectedValue(
      new Error("Unable to connect to the server")
    );

    renderPage();

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Unable to connect to the server"
    );
  });

  it("should retry fetching events after an error", async () => {
    eventApi.searchEvents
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
      await screen.findByText(
        "Tech Innovation Summit"
      )
    ).toBeInTheDocument();

    expect(
      eventApi.searchEvents
    ).toHaveBeenCalledTimes(2);
  });

  it("should refresh events when the refresh button is clicked", async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByText(
      "Tech Innovation Summit"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Refresh Events",
      })
    );

    expect(
      eventApi.searchEvents
    ).toHaveBeenCalledTimes(2);

    expect(
      eventApi.getUpcomingEvents
    ).toHaveBeenCalledTimes(2);
  });

  it("should display total available seats", async () => {
    renderPage();

    const stats = await screen.findByRole(
      "region",
      {
        name: "Event statistics",
      }
    );

    expect(
      within(stats).getByText("150")
    ).toBeInTheDocument();
  });

  it("should display sold-out events with disabled booking", async () => {
    eventApi.searchEvents.mockResolvedValue(
      createResponse([
        {
          ...mockEvents[0],
          availableSeats: 0,
        },
      ])
    );

    renderPage();

    expect(
      await screen.findByRole("button", {
        name: "Sold Out",
      })
    ).toBeDisabled();
  });

  it("should cancel the request when the page unmounts", () => {
    eventApi.searchEvents.mockImplementation(
      () => new Promise(() => {})
    );

    const { unmount } = renderPage();

    const signal =
      eventApi.searchEvents.mock.calls[0][1];

    expect(signal.aborted).toBe(false);

    unmount();

    expect(signal.aborted).toBe(true);
  });
});