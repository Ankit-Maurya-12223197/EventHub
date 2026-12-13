import {
  useState,
  useEffect,
  useCallback,
} from "react";

import { AuthContext } from "./AuthContext";
import { authApi } from "../api/authApi";
import toast from "react-hot-toast";

import {
  getToken,
  setToken,
  removeToken,
} from "../utils/storage";

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(
    () => Boolean(getToken())
  );

  const [sessionError, setSessionError] =
    useState(null);

  const [sessionAttempt, setSessionAttempt] =
    useState(0);

  // Restore authentication after browser refresh
  useEffect(() => {
    let active = true;

    async function restoreSession() {
      const token = getToken();

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await authApi.getMe();

        if (active && getToken() === token) {
          setUser(response.user);
          setSessionError(null);
        }
      } catch (error) {
        if (!active || getToken() !== token) {
          return;
        }

        if (error.status === 401) {
          removeToken();
          setUser(null);
        } else {
          setSessionError(error.message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      active = false;
    };
  }, [sessionAttempt]);

  // Login
  const login = useCallback(async (credentials) => {
    const response = await authApi.login(credentials);

    setToken(response.token);
    setUser(response.user);
    setSessionError(null);

    return response.user;
  }, []);

  // Register
  const register = useCallback(async (data) => {
    return authApi.register(data);
  }, []);

  // Logout
  const logout = useCallback(() => {
    removeToken();
    setUser(null);
    setSessionError(null);
    setLoading(false);
  }, []);

  useEffect(() => {
  function handleSessionExpired() {
    logout();

    toast.error(
      "Your session has expired. Please sign in again.",
      {
        id: "session-expired",
      }
    );
  }

  window.addEventListener(
    "eventhub:session-expired",
    handleSessionExpired
  );

  return () => {
    window.removeEventListener(
      "eventhub:session-expired",
      handleSessionExpired
    );
  };
}, [logout]);

  // Retry session restoration after a network failure
  const retrySession = useCallback(() => {
    setLoading(true);
    setSessionError(null);
    setSessionAttempt((previous) => previous + 1);
  }, []);

  const value = {
    user,
    loading,
    sessionError,
    retrySession,
    login,
    register,
    logout,

    isAuthenticated: Boolean(user),
    isAdmin: user?.role === "ADMIN",
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}