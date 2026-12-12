import { Router } from "express";

import { eventController } from "../controllers/event.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize.middleware";
import { UserRole } from "../models/user.model";

const router = Router();

router.use(authenticate);

router.get(
  "/",
  eventController.getUpcomingEvents
);

router.post(
  "/",
  authorize(UserRole.ADMIN),
  eventController.createEvent
);

router.put(
  "/:id",
  authorize(UserRole.ADMIN),
  eventController.updateEvent
);

router.delete(
  "/:id",
  authorize(UserRole.ADMIN),
  eventController.deleteEvent
);

router.post(
  "/:id/add-seats",
  authorize(UserRole.ADMIN),
  eventController.addSeats
);

export default router;