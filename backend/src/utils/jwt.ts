import jwt, { SignOptions } from "jsonwebtoken";

import { env } from "../config/env";
import { UserRole } from "../models/user.model";

export interface TokenPayload {
  userId: string;
  role: UserRole;
}

export const generateToken = (
  payload: TokenPayload
): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn:
      env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
    issuer: "eventhub",
    audience: "eventhub-client",
  });
};

export const verifyToken = (
  token: string
): TokenPayload => {
  const decoded = jwt.verify(token, env.JWT_SECRET, {
    algorithms: ["HS256"],
    issuer: "eventhub",
    audience: "eventhub-client",
  });

  if (
    typeof decoded === "string" ||
    typeof decoded.userId !== "string" ||
    !Object.values(UserRole).includes(decoded.role)
  ) {
    throw new Error("Invalid token payload");
  }

  return {
    userId: decoded.userId,
    role: decoded.role,
  };
};