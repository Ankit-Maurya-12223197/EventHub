import mongoose from "mongoose";
import { AppError } from "./AppError";

export const validateObjectId = (
  id: unknown
): string => {
  if (
    typeof id !== "string" ||
    !mongoose.isObjectIdOrHexString(id)
  ) {
    throw new AppError(400, "Invalid ID");
  }

  return id;
};