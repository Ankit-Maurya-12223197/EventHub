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
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

import App from "../App";
import AuthProvider from "../context/AuthProvider";

// API imports
import { authApi } from "../api/authApi";
import { eventApi } from "../api/eventApi";
import { bookingApi } from "../api/bookingApi";

import {
  setToken,
  getToken,
} from "../utils/storage";

// Mock authentication API
vi.mock("../api/authApi", () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    getMe: vi.fn(),
  },
}));

// Mock event API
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

// Mock booking API
vi.mock("../api/bookingApi", () => ({
  bookingApi: {
    bookTickets: vi.fn(),
    getMyBookings: vi.fn(),
    cancelBooking: vi.fn(),
  },
}));

const mockUser = {
  id: "user123",
  name: "Ankit",
  email: "user@example.com",
  role: "USER",
};

const mockAdmin = {
  id: "admin123",
  name: "Admin",
  email: "admin@example.com",
  role: "ADMIN",
};

// Helper function to render application
function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

// Helper function to authenticate user
function authenticate(user = mockUser) {
  setToken("sample-token");

  authApi.getMe.mockResolvedValue({
    user,
  });
}

describe("EventHub Application", () => {
  beforeEach(() => {
    vi.resetAllMocks();

    localStorage.clear();

    // Mock upcoming events API
    eventApi.getUpcomingEvents.mockResolvedValue({
      success: true,
      count: 0,
      events: [],
    });

    // Mock event search API
    eventApi.searchEvents.mockResolvedValue({
      success: true,
      count: 0,
      events: [],
      pagination: {
        page: 1,
        limit: 9,
        totalEvents: 0,
        totalPages: 0,
      },
    });

    // Mock booking history API
    bookingApi.getMyBookings.mockResolvedValue({
      success: true,
      count: 0,
      bookings: [],
    });
  });

  // Test 1: Homepage
  it("should render the homepage", () => {
    renderApp();

    expect(
      screen.getByRole("heading", {
        name: /your next unforgettable experience/i,
      })
    ).toBeInTheDocument();
  });

  // Test 2: Login page
  it("should render the login page", () => {
    renderApp("/login");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();
  });

  // Test 3: Registration page
  it("should render the registration page", () => {
    renderApp("/register");

    expect(
      screen.getByRole("heading", {
        name: "Create account",
      })
    ).toBeInTheDocument();
  });

  // Test 4: Not found page
  it("should render the 404 page", () => {
    renderApp("/unknown-page");

    expect(
      screen.getByRole("heading", {
        name: "Page Not Found",
      })
    ).toBeInTheDocument();
  });

  // Test 5: Guest cannot access events
  it("should redirect guests from events to login", () => {
    renderApp("/events");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();

    expect(
      eventApi.getUpcomingEvents
    ).not.toHaveBeenCalled();

    expect(
      eventApi.searchEvents
    ).not.toHaveBeenCalled();
  });

  // Test 6: Guest cannot access bookings
  it("should redirect guests from bookings to login", () => {
    renderApp("/my-bookings");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();

    expect(
      bookingApi.getMyBookings
    ).not.toHaveBeenCalled();
  });

  // Test 7: Guest cannot access admin dashboard
  it("should redirect guests from admin to login", () => {
    renderApp("/admin");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();

    expect(
      eventApi.getUpcomingEvents
    ).not.toHaveBeenCalled();

    expect(
      eventApi.searchEvents
    ).not.toHaveBeenCalled();

    expect(
      screen.queryByRole("button", {
        name: "Create Event",
      })
    ).not.toBeInTheDocument();
  });

  // Test 8: Authenticated user can access events
  it("should allow authenticated users to access events", async () => {
    authenticate();

    renderApp("/events");

    expect(
      await screen.findByRole("heading", {
        name: "Explore upcoming events",
      })
    ).toBeInTheDocument();

    expect(
      await screen.findByText("No upcoming events")
    ).toBeInTheDocument();

    expect(
      eventApi.getUpcomingEvents
    ).toHaveBeenCalled();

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

  // Test 9: Authenticated user can access bookings
  it("should allow authenticated users to access bookings", async () => {
    authenticate();

    renderApp("/my-bookings");

    expect(
      await screen.findByRole("heading", {
        name: "My Bookings",
        level: 1,
      })
    ).toBeInTheDocument();

    expect(
      await screen.findByText("No bookings yet")
    ).toBeInTheDocument();

    expect(
      bookingApi.getMyBookings
    ).toHaveBeenCalled();

    expect(
      bookingApi.getMyBookings
    ).toHaveBeenCalledWith(
      expect.anything()
    );
  });

  // Test 10: Regular user cannot access admin
  it("should prevent regular users from accessing admin", async () => {
    authenticate();

    renderApp("/admin");

    expect(
      await screen.findByRole("heading", {
        name: "Explore upcoming events",
      })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", {
        name: "Admin Dashboard",
      })
    ).not.toBeInTheDocument();

    expect(
      screen.queryByRole("button", {
        name: "Create Event",
      })
    ).not.toBeInTheDocument();
  });

  // Test 11: Administrator can access admin
  it("should allow administrators to access admin", async () => {
    authenticate(mockAdmin);

    renderApp("/admin");

    expect(
      await screen.findByRole("heading", {
        name: "Admin Dashboard",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: "Create Event",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", {
        name: "Manage Events",
      })
    ).toBeInTheDocument();

    expect(
      await screen.findByText("No events found")
    ).toBeInTheDocument();

    expect(
      eventApi.getUpcomingEvents
    ).toHaveBeenCalled();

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

  // Test 12: Authenticated user cannot access login
  it("should redirect authenticated users away from login", async () => {
    authenticate();

    renderApp("/login");

    expect(
      await screen.findByRole("heading", {
        name: "Explore upcoming events",
      })
    ).toBeInTheDocument();
  });

  // Test 13: Mobile navigation
  it("should open and close the mobile menu", async () => {
    const user = userEvent.setup();

    renderApp();

    await user.click(
      screen.getByRole("button", {
        name: "Open menu",
      })
    );

    expect(
      screen.getByRole("button", {
        name: "Close menu",
      })
    ).toHaveAttribute("aria-expanded", "true");

    await user.click(
      screen.getByRole("button", {
        name: "Close menu",
      })
    );

    expect(
      screen.getByRole("button", {
        name: "Open menu",
      })
    ).toHaveAttribute("aria-expanded", "false");
  });

  // Test 14: Logout
  it("should logout an authenticated user", async () => {
    authenticate();

    const user = userEvent.setup();

    renderApp("/events");

    await user.click(
      await screen.findByRole("button", {
        name: "Logout",
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();

    expect(getToken()).toBeNull();
  });
});