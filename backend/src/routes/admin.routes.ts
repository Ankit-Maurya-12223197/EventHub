import { Router } from "express";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize.middleware";
import { UserRole } from "../models/user.model";

const router = Router();

router.get(
  "/dashboard",
  authenticate,
  authorize(UserRole.ADMIN),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to the admin dashboard",
    });
  }
);

export default router;