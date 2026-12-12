import { Router } from "express";

import { bookingController } from "../controllers/booking.controller";

import { authenticate } from "../middleware/auth.middleware";

const router = Router();

// All booking routes require authentication
router.use(authenticate);

// Get authenticated user's bookings
router.get(
  "/me",
  bookingController.getMyBookings
);

export default router;