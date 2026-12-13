import {
  Routes,
  Route,
} from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";

import HomePage from "../pages/HomePage";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import NotFoundPage from "../pages/NotFoundPage";

import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import PublicRoute from "./PublicRoute";

function PlaceholderPage({ title }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold">
        {title}
      </h1>

      <p className="mt-4 text-slate-500">
        This page will be implemented in the
        upcoming development phase.
      </p>
    </section>
  );
}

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
            element={
              <PlaceholderPage title="Explore Events" />
            }
          />

          <Route
            path="my-bookings"
            element={
              <PlaceholderPage title="My Bookings" />
            }
          />

          {/* Administrator-only routes */}
          <Route element={<AdminRoute />}>
            <Route
              path="admin"
              element={
                <PlaceholderPage title="Admin Dashboard" />
              }
            />
          </Route>
        </Route>

        {/* Unknown routes */}
        <Route
          path="*"
          element={<NotFoundPage />}
        />
      </Route>
    </Routes>
  );
}