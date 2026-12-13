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
  },
}));

// Mock authenticated user
const mockUser = {
  id: "user123",
  name: "Ankit",
  email: "user@example.com",
  role: "USER",
};

// Render application with required providers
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
async function fillLogin(user) {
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

    // Prevent real backend requests after login
    eventApi.getUpcomingEvents.mockResolvedValue({
      success: true,
      count: 0,
      events: [],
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

  // Test 2: Successful login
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

    // Updated dashboard heading
    expect(
      await screen.findByRole("heading", {
        name: "Explore upcoming events",
      })
    ).toBeInTheDocument();

    // Verify login credentials
    expect(authApi.login).toHaveBeenCalledWith({
      email: "user@example.com",
      password: "Password123",
    });

    // Verify JWT storage
    expect(getToken()).toBe("valid-token");

    // Verify dashboard API integration
    expect(
      await screen.findByText("No upcoming events")
    ).toBeInTheDocument();

    expect(
      eventApi.getUpcomingEvents
    ).toHaveBeenCalled();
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
  });

  // Test 4: Redirect to originally requested page
  it("should return users to their requested page after login", async () => {
    authApi.login.mockResolvedValue({
      token: "valid-token",
      user: mockUser,
    });

    const user = userEvent.setup();

    renderPage("/my-bookings");

    await fillLogin(user);

    await user.click(
      screen.getByRole("button", {
        name: "Sign In",
      })
    );

    expect(
      await screen.findByRole("heading", {
        name: "My Bookings",
      })
    ).toBeInTheDocument();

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

    // Verify registration request body
    expect(authApi.register).toHaveBeenCalledWith({
      name: "Ankit",
      email: "user@example.com",
      password: "Password123",
    });

    // Registration should not automatically log in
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
});