import bcrypt from "bcryptjs";

import { User, UserRole } from "../models/user.model";

import {
  RegisterInput,
  LoginInput,
} from "../validators/auth.validator";

import { AppError } from "../utils/AppError";
import { generateToken } from "../utils/jwt";

export class AuthService {
  async register(data: RegisterInput) {
    const existingUser = await User.findOne({
      email: data.email,
    });

    if (existingUser) {
      throw new AppError(409, "Email already registered");
    }

    const hashedPassword = await bcrypt.hash(
      data.password,
      12
    );

    try {
      const user = await User.create({
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: UserRole.USER,
      });

      return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        throw new AppError(409, "Email already registered");
      }

      throw error;
    }
  }

  async login(data: LoginInput) {
  const user = await User.findOne({
    email: data.email,
  }).select("+password");

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(
    data.password,
    user.password
  );

  if (!isPasswordValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = generateToken({
    userId: user._id.toString(),
    role: user.role,
  });

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}
}

export const authService = new AuthService();