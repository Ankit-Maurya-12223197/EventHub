import { z } from "zod";

export const createEventSchema = z
  .object({
    eventCode: z
      .string()
      .trim()
      .toUpperCase()
      .min(1, "Event code is required")
      .max(30),

    name: z
      .string()
      .trim()
      .min(1, "Event name is required")
      .max(150),

    venue: z
      .string()
      .trim()
      .min(1, "Venue is required")
      .max(200),

    category: z
      .string()
      .trim()
      .min(1, "Category is required")
      .max(100),

    dateTime: z
      .string()
      .datetime({ offset: true })
      .transform((value) => new Date(value))
      .refine(
        (date) => date.getTime() > Date.now(),
        "Event date must be in the future"
      ),

    ticketPrice: z
      .number()
      .finite()
      .min(0, "Ticket price cannot be negative"),

    availableSeats: z
      .number()
      .int("Available seats must be an integer")
      .min(0, "Available seats cannot be negative")
      .max(Number.MAX_SAFE_INTEGER),
  })
  .strict();

export type CreateEventInput = z.infer<
  typeof createEventSchema
>;

export const updateEventSchema = createEventSchema
  .omit({
    availableSeats: true,
  })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    "At least one field must be provided"
  );

export type UpdateEventInput = z.infer<
  typeof updateEventSchema
>;

export const addSeatsSchema = z
  .object({
    seats: z
      .number()
      .int("Seats must be an integer")
      .positive("Seats must be greater than zero")
      .max(Number.MAX_SAFE_INTEGER),
  })
  .strict();

export type AddSeatsInput = z.infer<
  typeof addSeatsSchema
>;