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

import {
  setToken,
  getToken,
} from "../utils/storage";

vi.mock("../api/authApi", () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn(),
    getMe: vi.fn(),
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

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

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
  });

  it("should render the homepage", () => {
    renderApp();

    expect(
      screen.getByRole("heading", {
        name: /your next unforgettable experience/i,
      })
    ).toBeInTheDocument();
  });

  it("should render the login page", () => {
    renderApp("/login");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();
  });

  it("should render the registration page", () => {
    renderApp("/register");

    expect(
      screen.getByRole("heading", {
        name: "Create account",
      })
    ).toBeInTheDocument();
  });

  it("should render the 404 page", () => {
    renderApp("/unknown-page");

    expect(
      screen.getByRole("heading", {
        name: "Page Not Found",
      })
    ).toBeInTheDocument();
  });

  it("should redirect guests from events to login", () => {
    renderApp("/events");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();
  });

  it("should redirect guests from bookings to login", () => {
    renderApp("/my-bookings");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();
  });

  it("should redirect guests from admin to login", () => {
    renderApp("/admin");

    expect(
      screen.getByRole("heading", {
        name: "Welcome back",
      })
    ).toBeInTheDocument();
  });

  it("should allow authenticated users to access events", async () => {
    authenticate();

    renderApp("/events");

    expect(
      await screen.findByRole("heading", {
        name: "Explore Events",
      })
    ).toBeInTheDocument();
  });

  it("should allow authenticated users to access bookings", async () => {
    authenticate();

    renderApp("/my-bookings");

    expect(
      await screen.findByRole("heading", {
        name: "My Bookings",
      })
    ).toBeInTheDocument();
  });

  it("should prevent regular users from accessing admin", async () => {
    authenticate();

    renderApp("/admin");

    expect(
      await screen.findByRole("heading", {
        name: "Explore Events",
      })
    ).toBeInTheDocument();
  });

  it("should allow administrators to access admin", async () => {
    authenticate(mockAdmin);

    renderApp("/admin");

    expect(
      await screen.findByRole("heading", {
        name: "Admin Dashboard",
      })
    ).toBeInTheDocument();
  });

  it("should redirect authenticated users away from login", async () => {
    authenticate();

    renderApp("/login");

    expect(
      await screen.findByRole("heading", {
        name: "Explore Events",
      })
    ).toBeInTheDocument();
  });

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