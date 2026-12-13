import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import Loader from "../components/common/Loader";
import ErrorMessage from "../components/common/ErrorMessage";

export default function ProtectedRoute() {
  const {
    isAuthenticated,
    loading,
    sessionError,
    retrySession,
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return <Loader message="Verifying your session..." />;
  }

  if (sessionError) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12">
        <ErrorMessage
          message={sessionError}
          onRetry={retrySession}
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location.pathname + location.search,
        }}
        replace
      />
    );
  }

  return <Outlet />;
}