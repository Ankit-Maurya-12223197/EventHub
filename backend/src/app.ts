import express from "express";
import cors from "cors";

import { errorHandler } from "./middleware/error.middleware";
import { AppError } from "./utils/AppError";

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

app.use((_req, _res, next) => {
  next(new AppError(404, "Route not found"));
});

app.use(errorHandler);

export default app;