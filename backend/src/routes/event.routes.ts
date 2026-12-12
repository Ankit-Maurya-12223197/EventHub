import { Router } from "express";

import { eventController } from "../controllers/event.controller";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize.middleware";

import { UserRole } from "../models/user.model";

const router = Router();

// All event routes require authentication
router.use(authenticate);

// Search and filter events
router.get(
  "/search",
  eventController.searchEvents
);

// Get upcoming events
router.get(
  "/",
  eventController.getUpcomingEvents
);

// Create event
router.post(
  "/",
  authorize(UserRole.ADMIN),
  eventController.createEvent
);

// Update event
router.put(
  "/:id",
  authorize(UserRole.ADMIN),
  eventController.updateEvent
);

// Delete event
router.delete(
  "/:id",
  authorize(UserRole.ADMIN),
  eventController.deleteEvent
);

// Add seats
router.post(
  "/:id/add-seats",
  authorize(UserRole.ADMIN),
  eventController.addSeats
);

export default router;