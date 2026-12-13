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
  renderHook,
  act,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import AuthProvider from "../context/AuthProvider";
import { useAuth } from "../hooks/useAuth";
import { authApi } from "../api/authApi";
import { setToken, getToken } from "../utils/storage";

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

// Test component for authentication interactions
function TestComponent() {
  const {
    user,
    login,
    logout,
    loading,
    isAuthenticated,
  } = useAuth();

  if (loading) {
    return <p>Loading session</p>;
  }

  return (
    <>
      <p>
        {isAuthenticated
          ? user.name
          : "Not authenticated"}
      </p>

      <button
        onClick={async () => {
          try {
            await login({
              email: "user@example.com",
              password: "Password123",
            });
          } catch {
            // Login failures are tested separately.
          }
        }}
      >
        Login
      </button>

      <button onClick={logout}>
        Logout
      </button>
    </>
  );
}

// Render the test component with AuthProvider
function renderAuth() {
  return render(
    <AuthProvider>
      <TestComponent />
    </AuthProvider>
  );
}

describe("Authentication Context", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
  });

  // Test 1: Initial authentication state
  it("should start unauthenticated without a token", async () => {
    renderAuth();

    expect(
      await screen.findByText("Not authenticated")
    ).toBeInTheDocument();

    expect(getToken()).toBeNull();
  });

  // Test 2: Successful login
  it("should authenticate a user after login", async () => {
    authApi.login.mockResolvedValue({
      token: "sample-token",
      user: mockUser,
    });

    const user = userEvent.setup();

    renderAuth();

    await user.click(
      await screen.findByRole("button", {
        name: "Login",
      })
    );

    expect(
      await screen.findByText("Ankit")
    ).toBeInTheDocument();

    expect(getToken()).toBe("sample-token");

    expect(authApi.login).toHaveBeenCalledWith({
      email: "user@example.com",
      password: "Password123",
    });
  });

  // Test 3: Restore an existing session
  it("should restore an existing session", async () => {
    setToken("existing-token");

    authApi.getMe.mockResolvedValue({
      user: mockUser,
    });

    renderAuth();

    expect(
      await screen.findByText("Ankit")
    ).toBeInTheDocument();

    expect(authApi.getMe).toHaveBeenCalled();

    expect(getToken()).toBe("existing-token");
  });

  // Test 4: Remove an expired token
  it("should remove an expired token", async () => {
    setToken("expired-token");

    authApi.getMe.mockRejectedValue(
      Object.assign(
        new Error("Invalid or expired token"),
        { status: 401 }
      )
    );

    renderAuth();

    expect(
      await screen.findByText("Not authenticated")
    ).toBeInTheDocument();

    expect(getToken()).toBeNull();
  });

  // Test 5: Successful logout
  it("should clear authentication after logout", async () => {
    setToken("existing-token");

    authApi.getMe.mockResolvedValue({
      user: mockUser,
    });

    const user = userEvent.setup();

    renderAuth();

    await screen.findByText("Ankit");

    await user.click(
      screen.getByRole("button", {
        name: "Logout",
      })
    );

    expect(
      screen.getByText("Not authenticated")
    ).toBeInTheDocument();

    expect(getToken()).toBeNull();
  });

  // Test 6: Invalid login credentials
  it("should not authenticate after an invalid login", async () => {
    authApi.login.mockRejectedValue(
      Object.assign(
        new Error("Invalid email or password"),
        { status: 401 }
      )
    );

    const { result } = renderHook(
      () => useAuth(),
      {
        wrapper: AuthProvider,
      }
    );

    // Wait until initial authentication loading finishes
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    // Attempt login with invalid credentials
    await act(async () => {
      await expect(
        result.current.login({
          email: "wrong@example.com",
          password: "WrongPassword",
        })
      ).rejects.toThrow("Invalid email or password");
    });

    // Verify authentication state remains unchanged
    expect(result.current.isAuthenticated).toBe(false);

    expect(result.current.user).toBeNull();

    expect(getToken()).toBeNull();

    expect(authApi.login).toHaveBeenCalledWith({
      email: "wrong@example.com",
      password: "WrongPassword",
    });
  });
});