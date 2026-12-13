import {
  Routes,
  Route,
} from "react-router-dom";

import MainLayout from "../components/layout/MainLayout";
import HomePage from "../pages/HomePage";
import NotFoundPage from "../pages/NotFoundPage";

function PlaceholderPage({ title }) {
  return (
    <section
      className="
        mx-auto max-w-7xl
        px-4 py-16 text-center
      "
    >
      <h1 className="text-3xl font-bold">
        {title}
      </h1>

      <p className="mt-4 text-slate-500">
        This page will be implemented
        in the upcoming development phase.
      </p>
    </section>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route
          index
          element={<HomePage />}
        />

        <Route
          path="events"
          element={
            <PlaceholderPage title="Explore Events" />
          }
        />

        <Route
          path="login"
          element={
            <PlaceholderPage title="Login" />
          }
        />

        <Route
          path="register"
          element={
            <PlaceholderPage title="Register" />
          }
        />

        <Route
          path="my-bookings"
          element={
            <PlaceholderPage title="My Bookings" />
          }
        />

        <Route
          path="admin"
          element={
            <PlaceholderPage title="Admin Dashboard" />
          }
        />

        <Route
          path="*"
          element={<NotFoundPage />}
        />
      </Route>
    </Routes>
  );
}