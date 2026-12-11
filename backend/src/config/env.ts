import dotenv from "dotenv";

dotenv.config();

function requireEnv(key: string): string {
  const value = process.env[key];

  if (!value) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
}

export const env = {
  PORT: Number(process.env.PORT || 8080),

  NODE_ENV: process.env.NODE_ENV || "development",

  MONGODB_URI: requireEnv("MONGODB_URI"),

  JWT_SECRET: requireEnv("JWT_SECRET"),

  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d",

  CLIENT_URL:
    process.env.CLIENT_URL || "http://localhost:5173",
};