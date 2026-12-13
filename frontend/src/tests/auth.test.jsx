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
        email: "ankit@example.com",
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

  it("should start unauthenticated without a token", async () => {
    renderAuth();

    expect(
      await screen.findByText("Not authenticated")
    ).toBeInTheDocument();
  });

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
  });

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
  });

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

  it("should not authenticate after an invalid login", async () => {
    authApi.login.mockRejectedValue(
      Object.assign(
        new Error("Invalid email or password"),
        { status: 401 }
      )
    );

    let loginAction;

    function LoginProbe() {
      const { login } = useAuth();
      loginAction = login;

      return null;
    }

    render(
      <AuthProvider>
        <LoginProbe />
      </AuthProvider>
    );

    await expect(
      loginAction({
        email: "wrong@example.com",
        password: "WrongPassword",
      })
    ).rejects.toThrow("Invalid email or password");

    await waitFor(() => {
      expect(getToken()).toBeNull();
    });
  });
});