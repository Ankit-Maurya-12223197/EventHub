import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import Loader from "../components/common/Loader";

export default function PublicRoute() {
  const {
    isAuthenticated,
    isAdmin,
    loading,
  } = useAuth();

  const location = useLocation();

  if (loading) {
    return <Loader message="Checking session..." />;
  }

  if (isAuthenticated) {
    const from = location.state?.from;

    const destination =
      typeof from === "string" &&
      from.startsWith("/") &&
      !from.startsWith("//") &&
      !["/login", "/register"].includes(
        from.split("?")[0]
      )
        ? from
        : isAdmin
          ? "/admin"
          : "/events";

    return (
      <Navigate
        to={destination}
        replace
      />
    );
  }

  return <Outlet />;
}