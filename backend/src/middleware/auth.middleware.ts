import {
  Request,
  Response,
  NextFunction,
} from "express";

import mongoose from "mongoose";

import { User } from "../models/user.model";
import { verifyToken } from "../utils/jwt";
import { AppError } from "../utils/AppError";

export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authorization = req.headers.authorization;

    if (
      !authorization ||
      !authorization.startsWith("Bearer ")
    ) {
      throw new AppError(401, "Authentication required");
    }

    const token = authorization.split(" ")[1];

    if (!token) {
      throw new AppError(401, "Authentication required");
    }

    let payload;

    try {
      payload = verifyToken(token);
    } catch {
      throw new AppError(401, "Invalid or expired token");
    }

    if (!mongoose.isValidObjectId(payload.userId)) {
      throw new AppError(401, "Invalid token");
    }

    const user = await User.findById(payload.userId);

    if (!user) {
      throw new AppError(401, "User no longer exists");
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};