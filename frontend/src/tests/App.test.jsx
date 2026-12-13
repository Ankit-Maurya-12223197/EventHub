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

import { authApi } from "../api/authApi";
import { eventApi } from "../api/eventApi";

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
  },
}));

// Mock regular user
const mockUser = {
  id: "user123",
  name: "Ankit",
  email: "user@example.com",
  role: "USER",
};

// Mock administrator
const mockAdmin = {
  id: "admin123",
  name: "Admin",
  email: "admin@example.com",
  role: "ADMIN",
};

// Render application with required providers
function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

// Simulate an authenticated session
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

    eventApi.getUpcomingEvents.mockResolvedValue({
      success: true,
      count: 0,
      events: [],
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
  });

  // Test 6: Guest cannot access bookings
  it("should redirect guests from bookings to login", () => {
    renderApp("/my-bookings");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();
  });

  // Test 7: Guest cannot access admin dashboard
  it("should redirect guests from admin to login", () => {
    renderApp("/admin");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();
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
  });

  // Test 9: Authenticated user can access bookings
  it("should allow authenticated users to access bookings", async () => {
    authenticate();

    renderApp("/my-bookings");

    expect(
      await screen.findByRole("heading", {
        name: "My Bookings",
      })
    ).toBeInTheDocument();
  });

  // Test 10: Regular user cannot access admin dashboard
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
  });

  // Test 11: Administrator can access admin dashboard
  it("should allow administrators to access admin", async () => {
    authenticate(mockAdmin);

    renderApp("/admin");

    expect(
      await screen.findByRole("heading", {
        name: "Admin Dashboard",
      })
    ).toBeInTheDocument();
  });

  // Test 12: Authenticated user cannot access login page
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