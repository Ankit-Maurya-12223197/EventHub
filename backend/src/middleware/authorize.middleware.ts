import {
  Request,
  Response,
  NextFunction,
} from "express";

import { UserRole } from "../models/user.model";
import { AppError } from "../utils/AppError";

export const authorize = (...roles: UserRole[]) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      next(new AppError(401, "Authentication required"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new AppError(403, "Access denied"));
      return;
    }

    next();
  };
};