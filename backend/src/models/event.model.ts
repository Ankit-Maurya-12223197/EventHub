import mongoose, { Schema, Document } from "mongoose";
import { isValidMoney } from "../utils/money";

export interface IEvent extends Document {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  availableSeats: number;
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    eventCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    venue: {
      type: String,
      required: true,
      trim: true,
    },

    category: {
      type: String,
      required: true,
      trim: true,
    },

    dateTime: {
      type: Date,
      required: true,
    },

    ticketPrice: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: isValidMoney,
        message: "Invalid ticket price",
      },
    },

    availableSeats: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isSafeInteger,
        message: "Available seats must be an integer",
      },
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({
  dateTime: 1,
  _id: 1,
});

export const Event = mongoose.model<IEvent>(
  "Event",
  eventSchema
);