import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import { connectDB } from "../config/db";
import { User, UserRole } from "../models/user.model";
import { registerSchema } from "../validators/auth.validator";

const seedAdmin = async (): Promise<void> => {
  try {
    const data = registerSchema.parse({
      name: process.env.ADMIN_NAME,
      email: process.env.ADMIN_EMAIL,
      password: process.env.ADMIN_PASSWORD,
    });

    await connectDB();

    await User.init();

    const existingUser = await User.findOne({
      email: data.email,
    });

    if (existingUser) {
      if (existingUser.role !== UserRole.ADMIN) {
        throw new Error(
          "Email belongs to an existing non-admin user"
        );
      }

      console.log("Admin account already exists");
      return;
    }

    const hashedPassword = await bcrypt.hash(
      data.password,
      12
    );

    await User.create({
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: UserRole.ADMIN,
    });

    console.log("Admin account created successfully");
  } catch (error) {
    console.error("Failed to create admin:", error);

    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();