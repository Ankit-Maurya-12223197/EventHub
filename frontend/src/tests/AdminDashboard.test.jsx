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

import AdminDashboard from "../pages/admin/AdminDashboard";

import { eventApi } from "../api/eventApi";

import {
  toDateTimeLocal,
} from "../utils/adminUtils";

vi.mock("../api/eventApi", () => ({
  eventApi: {
    getUpcomingEvents: vi.fn(),
    searchEvents: vi.fn(),
    createEvent: vi.fn(),
    updateEvent: vi.fn(),
    deleteEvent: vi.fn(),
    addSeats: vi.fn(),
  },
}));

const futureDate = new Date(
  Date.now() + 86400000
).toISOString();

const mockEvents = [
  {
    _id: "event1",
    eventCode: "EVT101",
    name: "Tech Summit",
    category: "Technology",
    venue: "New Delhi",
    dateTime: futureDate,
    ticketPrice: 499,
    availableSeats: 100,
  },
  {
    _id: "event2",
    eventCode: "EVT102",
    name: "Music Festival",
    category: "Music",
    venue: "Mumbai",
    dateTime: futureDate,
    ticketPrice: 999,
    availableSeats: 0,
  },
];

function searchResponse(events = mockEvents) {
  return {
    success: true,
    count: events.length,
    events,
    pagination: {
      page: 1,
      limit: 9,
      totalEvents: events.length,
      totalPages: events.length ? 1 : 0,
    },
  };
}

function renderDashboard() {
  return render(
    <MemoryRouter>
      <AdminDashboard />
    </MemoryRouter>
  );
}

async function openModal(user, buttonName) {
  await user.click(
    await screen.findByRole("button", {
      name: buttonName,
    })
  );

  return screen.getByRole("dialog");
}

async function fillEventForm(user, dialog) {
  const form = within(dialog);

  await user.type(
    form.getByLabelText("Event code"),
    "EVT103"
  );

  await user.type(
    form.getByLabelText("Event name"),
    "Developer Conference"
  );

  await user.type(
    form.getByLabelText("Venue"),
    "Bengaluru"
  );

  await user.type(
    form.getByLabelText("Category"),
    "Technology"
  );

  await user.type(
    form.getByLabelText("Event date and time"),
    toDateTimeLocal(futureDate)
  );

  await user.type(
    form.getByLabelText("Ticket price (₹)"),
    "599"
  );

  await user.type(
    form.getByLabelText("Available seats"),
    "50"
  );
}

describe("Admin Dashboard", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    eventApi.getUpcomingEvents.mockResolvedValue({
      success: true,
      events: mockEvents,
    });

    eventApi.searchEvents.mockResolvedValue(
      searchResponse()
    );

    eventApi.createEvent.mockResolvedValue({
      success: true,
      event: mockEvents[0],
    });

    eventApi.updateEvent.mockResolvedValue({
      success: true,
      event: mockEvents[0],
    });

    eventApi.deleteEvent.mockResolvedValue({
      success: true,
    });

    eventApi.addSeats.mockResolvedValue({
      success: true,
      event: {
        ...mockEvents[0],
        availableSeats: 150,
      },
    });
  });

  it("should display the admin dashboard", () => {
    renderDashboard();

    expect(
      screen.getByRole("heading", {
        name: "Admin Dashboard",
      })
    ).toBeInTheDocument();
  });

  it("should display the event management table", async () => {
    renderDashboard();

    expect(
      await screen.findByText("Tech Summit")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Music Festival")
    ).toBeInTheDocument();
  });

  it("should display admin statistics", async () => {
    renderDashboard();

    const stats = await screen.findByRole(
      "region",
      { name: "Admin statistics" }
    );

    expect(
      within(stats).getByText("Available Seats")
    ).toBeInTheDocument();

    expect(
      within(stats).getByText("100")
    ).toBeInTheDocument();
  });

  it("should display loading state", () => {
    eventApi.searchEvents.mockImplementation(
      () => new Promise(() => {})
    );

    renderDashboard();

    expect(
      screen.getByRole("status", {
        name: "Loading admin events",
      })
    ).toBeInTheDocument();
  });

  it("should display empty state", async () => {
    eventApi.searchEvents.mockResolvedValue(
      searchResponse([])
    );

    renderDashboard();

    expect(
      await screen.findByText("No events found")
    ).toBeInTheDocument();
  });

  it("should display API errors", async () => {
    eventApi.searchEvents.mockRejectedValue(
      new Error("Server unavailable")
    );

    renderDashboard();

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Server unavailable");
  });

  it("should open create event modal", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Create Event"
    );

    expect(dialog).toHaveAccessibleName(
      "Create Event"
    );
  });

  it("should validate empty event fields", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Create Event"
    );

    await user.click(
      within(dialog).getByRole("button", {
        name: "Create Event",
      })
    );

    expect(
      within(dialog).getByText("Event code is required")
    ).toBeInTheDocument();

    expect(
      eventApi.createEvent
    ).not.toHaveBeenCalled();
  });

  it("should create an event successfully", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Create Event"
    );

    await fillEventForm(user, dialog);

    await user.click(
      within(dialog).getByRole("button", {
        name: "Create Event",
      })
    );

    expect(
      eventApi.createEvent
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        eventCode: "EVT103",
        name: "Developer Conference",
        ticketPrice: 599,
        availableSeats: 50,
      })
    );

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog")
      ).not.toBeInTheDocument();
    });
  });

  it("should display duplicate event code errors", async () => {
    eventApi.createEvent.mockRejectedValue(
      Object.assign(
        new Error("Event code already exists"),
        { status: 409 }
      )
    );

    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Create Event"
    );

    await fillEventForm(user, dialog);

    await user.click(
      within(dialog).getByRole("button", {
        name: "Create Event",
      })
    );

    expect(
      await within(dialog).findByRole("alert")
    ).toHaveTextContent(
      "Event code already exists"
    );
  });

  it("should populate existing event details when editing", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Edit Tech Summit"
    );

    expect(
      within(dialog).getByLabelText("Event name")
    ).toHaveValue("Tech Summit");

    expect(
      within(dialog).queryByLabelText("Available seats")
    ).not.toBeInTheDocument();
  });

  it("should update event details without modifying seats", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Edit Tech Summit"
    );

    const input =
      within(dialog).getByLabelText("Event name");

    await user.clear(input);
    await user.type(input, "Updated Tech Summit");

    await user.click(
      within(dialog).getByRole("button", {
        name: "Save Changes",
      })
    );

    expect(
      eventApi.updateEvent
    ).toHaveBeenCalledWith(
      "event1",
      { name: "Updated Tech Summit" }
    );
  });

  it("should add seats successfully", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Add seats to Tech Summit"
    );

    await user.type(
      within(dialog).getByLabelText("Additional seats"),
      "50"
    );

    await user.click(
      within(dialog).getByRole("button", {
        name: "Add Seats",
      })
    );

    expect(
      eventApi.addSeats
    ).toHaveBeenCalledWith("event1", 50);
  });

  it("should reject invalid additional seats", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Add seats to Tech Summit"
    );

    await user.type(
      within(dialog).getByLabelText("Additional seats"),
      "0"
    );

    await user.click(
      within(dialog).getByRole("button", {
        name: "Add Seats",
      })
    );

    expect(
      within(dialog).getByText(
        "Seats must be a positive integer"
      )
    ).toBeInTheDocument();

    expect(
      eventApi.addSeats
    ).not.toHaveBeenCalled();
  });

  it("should prevent duplicate seat requests", async () => {
    eventApi.addSeats.mockImplementation(
      () => new Promise(() => {})
    );

    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Add seats to Tech Summit"
    );

    await user.type(
      within(dialog).getByLabelText("Additional seats"),
      "50"
    );

    const button = within(dialog).getByRole(
      "button",
      { name: "Add Seats" }
    );

    await user.dblClick(button);

    expect(button).toBeDisabled();

    expect(
      eventApi.addSeats
    ).toHaveBeenCalledTimes(1);
  });

  it("should delete an event after confirmation", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Delete Tech Summit"
    );

    await user.click(
      within(dialog).getByRole("button", {
        name: "Confirm Delete",
      })
    );

    expect(
      eventApi.deleteEvent
    ).toHaveBeenCalledWith("event1");
  });

  it("should not delete when confirmation is dismissed", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Delete Tech Summit"
    );

    await user.click(
      within(dialog).getByRole("button", {
        name: "Keep Event",
      })
    );

    expect(
      eventApi.deleteEvent
    ).not.toHaveBeenCalled();

    expect(
      screen.queryByRole("dialog")
    ).not.toBeInTheDocument();
  });

  it("should display deletion conflict errors", async () => {
    eventApi.deleteEvent.mockRejectedValue(
      Object.assign(
        new Error("Event has existing bookings"),
        { status: 409 }
      )
    );

    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Delete Tech Summit"
    );

    await user.click(
      within(dialog).getByRole("button", {
        name: "Confirm Delete",
      })
    );

    expect(
      await within(dialog).findByRole("alert")
    ).toHaveTextContent(
      "Event has existing bookings"
    );
  });

  it("should refresh events after a successful mutation", async () => {
    const user = userEvent.setup();

    renderDashboard();

    const dialog = await openModal(
      user,
      "Delete Tech Summit"
    );

    await user.click(
      within(dialog).getByRole("button", {
        name: "Confirm Delete",
      })
    );

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenCalledTimes(2);

      expect(
        eventApi.getUpcomingEvents
      ).toHaveBeenCalledTimes(2);
    });
  });

  it("should search events by name", async () => {
    const user = userEvent.setup();

    renderDashboard();

    await screen.findByText("Tech Summit");

    await user.type(
      screen.getByRole("searchbox", {
        name: "Search events by name",
      }),
      "Music"
    );

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenLastCalledWith(
        expect.objectContaining({
          name: "Music",
          page: 1,
        }),
        expect.anything()
      );
    });
  });
});