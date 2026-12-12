import express from "express";
import cors from "cors";
import adminRoutes from "./routes/admin.routes";

import authRoutes from "./routes/auth.routes";
import { errorHandler } from "./middleware/error.middleware";
import { AppError } from "./utils/AppError";
import eventRoutes from "./routes/event.routes";
import bookingRoutes from "./routes/booking.routes";

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  })
);

app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "UP",
    message: "EventHub API is running",
  });
});

// Authentication routes
app.use("/api/auth", authRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/events", eventRoutes);

app.use("/api/bookings", bookingRoutes);

// Handle unknown routes
app.use((_req, _res, next) => {
  next(new AppError(404, "Route not found"));
});

// Centralized error handler
app.use(errorHandler);

export default app;