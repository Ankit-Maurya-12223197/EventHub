import mongoose, {
  Schema,
  Document,
  Types,
} from "mongoose";

export enum BookingStatus {
  CONFIRMED = "CONFIRMED",
  CANCELLED = "CANCELLED",
}

export interface IBooking extends Document {
  userId: Types.ObjectId;
  eventId: Types.ObjectId;

  tickets: number;
  ticketPrice: number;
  totalPrice: number;

  status: BookingStatus;

  bookingTime: Date;
  cancelledAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
      immutable: true,
    },

    tickets: {
      type: Number,
      required: true,
      min: 1,
      immutable: true,
      validate: {
        validator: Number.isSafeInteger,
        message: "Tickets must be a positive integer",
      },
    },

    ticketPrice: {
      type: Number,
      required: true,
      min: 0,
      immutable: true,
      validate: Number.isFinite,
    },

    totalPrice: {
      type: Number,
      required: true,
      min: 0,
      immutable: true,
      validate: Number.isFinite,
    },

    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.CONFIRMED,
      required: true,
    },

    bookingTime: {
      type: Date,
      default: Date.now,
      required: true,
      immutable: true,
    },

    cancelledAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Retrieve user's booking history efficiently
bookingSchema.index({
  userId: 1,
  bookingTime: -1,
  _id: -1,
});

// Find bookings associated with an event
bookingSchema.index({
  eventId: 1,
  status: 1,
});

export const Booking = mongoose.model<IBooking>(
  "Booking",
  bookingSchema
);