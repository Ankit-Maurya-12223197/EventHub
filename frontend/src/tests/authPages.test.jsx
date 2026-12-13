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

import { getToken } from "../utils/storage";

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

// Helper function to render authentication pages
function renderPage(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

// Helper function to fill login form
async function fillLogin(
  user,
  email = "user@example.com",
  password = "Password123"
) {
  await user.type(
    screen.getByLabelText("Email address"),
    email
  );

  await user.type(
    screen.getByLabelText("Password", {
      exact: true,
    }),
    password
  );
}

// Helper function to fill registration form
async function fillRegistration(
  user,
  confirmPassword = "Password123"
) {
  await user.type(
    screen.getByLabelText("Full name"),
    "Ankit"
  );

  await user.type(
    screen.getByLabelText("Email address"),
    "user@example.com"
  );

  await user.type(
    screen.getByLabelText("Password", {
      exact: true,
    }),
    "Password123"
  );

  await user.type(
    screen.getByLabelText("Confirm password"),
    confirmPassword
  );
}

describe("Authentication Pages", () => {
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

  // Test 1: Empty login form validation
  it("should validate empty login fields", async () => {
    const user = userEvent.setup();

    renderPage("/login");

    await user.click(
      screen.getByRole("button", {
        name: "Sign In",
      })
    );

    expect(
      screen.getByText("Enter a valid email address")
    ).toBeInTheDocument();

    expect(
      screen.getByText("Password is required")
    ).toBeInTheDocument();

    expect(
      authApi.login
    ).not.toHaveBeenCalled();
  });

  // Test 2: Successful user login
  it("should login successfully", async () => {
    authApi.login.mockResolvedValue({
      token: "valid-token",
      user: mockUser,
    });

    const user = userEvent.setup();

    renderPage("/login");

    await fillLogin(user);

    await user.click(
      screen.getByRole("button", {
        name: "Sign In",
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Explore upcoming events",
      })
    ).toBeInTheDocument();

    expect(authApi.login).toHaveBeenCalledWith({
      email: "user@example.com",
      password: "Password123",
    });

    expect(getToken()).toBe("valid-token");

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

  // Test 3: Invalid login credentials
  it("should display invalid credentials error", async () => {
    authApi.login.mockRejectedValue(
      new Error("Invalid email or password")
    );

    const user = userEvent.setup();

    renderPage("/login");

    await fillLogin(user);

    await user.click(
      screen.getByRole("button", {
        name: "Sign In",
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Invalid email or password"
    );

    expect(getToken()).toBeNull();

    expect(
      eventApi.getUpcomingEvents
    ).not.toHaveBeenCalled();

    expect(
      eventApi.searchEvents
    ).not.toHaveBeenCalled();

    expect(
      bookingApi.getMyBookings
    ).not.toHaveBeenCalled();
  });

  // Test 4: Redirect to originally requested page
  it("should return users to their requested page after login", async () => {
    authApi.login.mockResolvedValue({
      token: "valid-token",
      user: mockUser,
    });

    const user = userEvent.setup();

    renderPage("/my-bookings");

    expect(
      bookingApi.getMyBookings
    ).not.toHaveBeenCalled();

    await fillLogin(user);

    await user.click(
      screen.getByRole("button", {
        name: "Sign In",
      })
    );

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

    expect(getToken()).toBe("valid-token");
  });

  // Test 5: Password confirmation validation
  it("should reject mismatched passwords", async () => {
    const user = userEvent.setup();

    renderPage("/register");

    await fillRegistration(
      user,
      "DifferentPassword"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Create Account",
      })
    );

    expect(
      screen.getByText("Passwords do not match")
    ).toBeInTheDocument();

    expect(
      authApi.register
    ).not.toHaveBeenCalled();
  });

  // Test 6: Successful registration
  it("should register and redirect to login", async () => {
    authApi.register.mockResolvedValue({
      success: true,
      user: mockUser,
    });

    const user = userEvent.setup();

    renderPage("/register");

    await fillRegistration(user);

    await user.click(
      screen.getByRole("button", {
        name: "Create Account",
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();

    expect(authApi.register).toHaveBeenCalledWith({
      name: "Ankit",
      email: "user@example.com",
      password: "Password123",
    });

    expect(getToken()).toBeNull();
  });

  // Test 7: Duplicate email registration
  it("should display duplicate email errors", async () => {
    authApi.register.mockRejectedValue(
      new Error("Email already registered")
    );

    const user = userEvent.setup();

    renderPage("/register");

    await fillRegistration(user);

    await user.click(
      screen.getByRole("button", {
        name: "Create Account",
      })
    );

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Email already registered"
    );

    expect(getToken()).toBeNull();
  });

  // Test 8: Successful administrator login
  it("should redirect administrators to admin dashboard after login", async () => {
    authApi.login.mockResolvedValue({
      token: "admin-token",
      user: mockAdmin,
    });

    const user = userEvent.setup();

    renderPage("/login");

    await fillLogin(
      user,
      "admin@example.com",
      "Password123"
    );

    await user.click(
      screen.getByRole("button", {
        name: "Sign In",
      })
    );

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

    expect(authApi.login).toHaveBeenCalledWith({
      email: "admin@example.com",
      password: "Password123",
    });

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

    expect(getToken()).toBe("admin-token");
  });
});