import { Request, Response, NextFunction } from "express";

import { authService } from "../services/auth.service";
import { registerSchema, loginSchema } from "../validators/auth.validator";
import { AppError } from "../utils/AppError";

export class AuthController {
  async register(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = registerSchema.safeParse(req.body);

      if (!result.success) {
        throw new AppError(
          400,
          result.error.issues[0].message
        );
      }

      const user = await authService.register(result.data);

      res.status(201).json({
        success: true,
        message: "User registered successfully",
        user,
      });
    } catch (error) {
      next(error);
    }
  }

  async login(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      const result = loginSchema.safeParse(req.body);

      if (!result.success) {
        throw new AppError(
          400,
          result.error.issues[0].message
        );
      }

      const data = await authService.login(result.data);

      res.status(200).json({
        success: true,
        message: "Login successful",
        token: data.token,
        user: data.user,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMe(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError(401, "Authentication required");
      }

      res.status(200).json({
        success: true,
        user: req.user,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();