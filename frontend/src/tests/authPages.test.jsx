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
import { getToken } from "../utils/storage";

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

function renderPage(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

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
  });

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

    expect(authApi.login).not.toHaveBeenCalled();
  });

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
        name: "Explore Events",
      })
    ).toBeInTheDocument();

    expect(getToken()).toBe("valid-token");
  });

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
    ).toHaveTextContent("Invalid email or password");

    expect(getToken()).toBeNull();
  });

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
  });

  it("should reject mismatched passwords", async () => {
    const user = userEvent.setup();

    renderPage("/register");

    await fillRegistration(user, "DifferentPassword");

    await user.click(
      screen.getByRole("button", {
        name: "Create Account",
      })
    );

    expect(
      screen.getByText("Passwords do not match")
    ).toBeInTheDocument();

    expect(authApi.register).not.toHaveBeenCalled();
  });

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
  });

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
    ).toHaveTextContent("Email already registered");
  });
});