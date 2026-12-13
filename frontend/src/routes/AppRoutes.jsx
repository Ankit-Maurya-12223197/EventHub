import {
  Routes,
  Route,
} from "react-router-dom";

// Layout
import MainLayout from "../components/layout/MainLayout";

// Public pages
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import NotFoundPage from "../pages/NotFoundPage";

// User pages
import EventsPage from "../pages/EventsPage";
import MyBookingsPage from "../pages/MyBookingsPage";

// Admin pages
import AdminDashboard from "../pages/admin/AdminDashboard";

// Route guards
import PublicRoute from "./PublicRoute";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>

        {/* Public homepage */}
        <Route index element={<HomePage />} />

        {/* Guest-only routes */}
        <Route element={<PublicRoute />}>
          <Route
            path="login"
            element={<LoginPage />}
          />

          <Route
            path="register"
            element={<RegisterPage />}
          />
        </Route>

        {/* Authenticated routes */}
        <Route element={<ProtectedRoute />}>

          <Route
            path="events"
            element={<EventsPage />}
          />

          <Route
            path="my-bookings"
            element={<MyBookingsPage />}
          />

          {/* Administrator-only routes */}
          <Route element={<AdminRoute />}>
            <Route
              path="admin"
              element={<AdminDashboard />}
            />
          </Route>

        </Route>

        {/* Not found */}
        <Route
          path="*"
          element={<NotFoundPage />}
        />

      </Route>
    </Routes>
  );
}