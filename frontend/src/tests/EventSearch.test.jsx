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
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  MemoryRouter,
  useLocation,
} from "react-router-dom";

import EventsPage from "../pages/EventsPage";
import { eventApi } from "../api/eventApi";

vi.mock("../api/eventApi", () => ({
  eventApi: {
    getUpcomingEvents: vi.fn(),
    searchEvents: vi.fn(),
  },
}));

const mockEvents = [
  {
    _id: "event1",
    eventCode: "EVT001",
    name: "Tech Innovation Summit",
    category: "Technology",
    venue: "New Delhi",
    dateTime: new Date(
      Date.now() + 86400000
    ).toISOString(),
    ticketPrice: 499,
    availableSeats: 100,
  },
  {
    _id: "event2",
    eventCode: "EVT002",
    name: "Live Music Festival",
    category: "Music",
    venue: "Mumbai",
    dateTime: new Date(
      Date.now() + 172800000
    ).toISOString(),
    ticketPrice: 999,
    availableSeats: 50,
  },
];

function searchResponse(
  events = mockEvents,
  page = 1,
  totalEvents = events.length
) {
  return {
    success: true,
    count: events.length,
    events,
    pagination: {
      page,
      limit: 9,
      totalEvents,
      totalPages: Math.ceil(totalEvents / 9),
    },
  };
}

function LocationProbe() {
  const location = useLocation();

  return (
    <output data-testid="location">
      {location.search}
    </output>
  );
}

function renderPage(path = "/events") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <EventsPage />
      <LocationProbe />
    </MemoryRouter>
  );
}

describe("Event search and filtering", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    eventApi.getUpcomingEvents.mockResolvedValue({
      events: mockEvents,
    });

    eventApi.searchEvents.mockResolvedValue(
      searchResponse()
    );
  });

  it("should fetch the first page of events", async () => {
    renderPage();

    await screen.findByText(
      "Tech Innovation Summit"
    );

    expect(
      eventApi.searchEvents
    ).toHaveBeenCalledWith(
      expect.objectContaining({
        page: 1,
        limit: 9,
      }),
      expect.anything()
    );
  });

  it("should search events by name", async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByText(
      "Tech Innovation Summit"
    );

    await user.type(
      screen.getByRole("searchbox", {
        name: "Search events by name",
      }),
      "Tech"
    );

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenLastCalledWith(
        expect.objectContaining({
          name: "Tech",
          page: 1,
        }),
        expect.anything()
      );
    });
  });

  it("should debounce rapid search input", async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByText(
      "Tech Innovation Summit"
    );

    await user.type(
      screen.getByRole("searchbox"),
      "Music"
    );

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenLastCalledWith(
        expect.objectContaining({
          name: "Music",
        }),
        expect.anything()
      );
    });

    expect(
      eventApi.searchEvents
    ).toHaveBeenCalledTimes(2);
  });

  it("should apply a category filter", async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByRole("option", {
      name: "Technology",
    });

    await user.selectOptions(
      screen.getByLabelText("Category"),
      "Technology"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Apply Filters",
      })
    );

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenLastCalledWith(
        expect.objectContaining({
          category: "Technology",
        }),
        expect.anything()
      );
    });
  });

  it("should apply a venue filter", async () => {
    const user = userEvent.setup();

    renderPage();

    await user.type(
      screen.getByLabelText("Venue"),
      "Delhi"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Apply Filters",
      })
    );

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenLastCalledWith(
        expect.objectContaining({
          venue: "Delhi",
        }),
        expect.anything()
      );
    });
  });

  it("should reject an invalid price range", async () => {
    const user = userEvent.setup();

    renderPage();

    await screen.findByText(
      "Tech Innovation Summit"
    );

    await user.type(
      screen.getByLabelText("Minimum price"),
      "1000"
    );

    await user.type(
      screen.getByLabelText("Maximum price"),
      "100"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Apply Filters",
      })
    );

    expect(
      screen.getByText(
        "Maximum price must be greater than or equal to minimum price"
      )
    ).toBeInTheDocument();

    expect(
      eventApi.searchEvents
    ).toHaveBeenCalledTimes(1);
  });

  it("should restore filters from URL parameters", async () => {
    renderPage(
      "/events?name=Tech&category=Technology&page=2"
    );

    expect(
      screen.getByRole("searchbox")
    ).toHaveValue("Tech");

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Tech",
          category: "Technology",
          page: 2,
        }),
        expect.anything()
      );
    });
  });

  it("should update the URL after applying filters", async () => {
    const user = userEvent.setup();

    renderPage();

    await user.type(
      screen.getByLabelText("Venue"),
      "Mumbai"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Apply Filters",
      })
    );

    expect(
      screen.getByTestId("location")
    ).toHaveTextContent("venue=Mumbai");
  });

  it("should clear all filters", async () => {
    const user = userEvent.setup();

    renderPage(
      "/events?name=Tech&venue=Delhi"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Clear Filters",
      })
    );

    expect(
      screen.getByRole("searchbox")
    ).toHaveValue("");

    expect(
      screen.getByLabelText("Venue")
    ).toHaveValue("");

    expect(
      screen.getByTestId("location")
    ).toBeEmptyDOMElement();
  });

  it("should display no matching events", async () => {
    eventApi.searchEvents.mockResolvedValue(
      searchResponse([])
    );

    renderPage("/events?name=Unknown");

    expect(
      await screen.findByText(
        "No matching events"
      )
    ).toBeInTheDocument();
  });

  it("should navigate to the next page", async () => {
    eventApi.searchEvents
      .mockResolvedValueOnce(
        searchResponse(mockEvents, 1, 20)
      )
      .mockResolvedValueOnce(
        searchResponse(mockEvents, 2, 20)
      );

    const user = userEvent.setup();

    renderPage();

    await user.click(
      await screen.findByRole("button", {
        name: "Next page",
      })
    );

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenLastCalledWith(
        expect.objectContaining({
          page: 2,
          limit: 9,
        }),
        expect.anything()
      );
    });

    expect(
      screen.getByTestId("location")
    ).toHaveTextContent("page=2");
  });

  it("should reset pagination when filters change", async () => {
    eventApi.searchEvents.mockResolvedValue(
      searchResponse(mockEvents, 3, 30)
    );

    const user = userEvent.setup();

    renderPage("/events?page=3");

    await user.type(
      screen.getByLabelText("Venue"),
      "Delhi"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Apply Filters",
      })
    );

    await waitFor(() => {
      expect(
        eventApi.searchEvents
      ).toHaveBeenLastCalledWith(
        expect.objectContaining({
          venue: "Delhi",
          page: 1,
        }),
        expect.anything()
      );
    });
  });
});