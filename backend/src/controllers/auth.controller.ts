import { Request, Response, NextFunction } from "express";

import { authService } from "../services/auth.service";
import { registerSchema } from "../validators/auth.validator";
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
}

export const authController = new AuthController();