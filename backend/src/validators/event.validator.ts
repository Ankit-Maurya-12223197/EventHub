import { z } from "zod";
import {
  isValidMoney,
  MAX_TICKET_PRICE,
} from "../utils/money";

const ticketPriceSchema = z
  .number()
  .finite()
  .min(0, "Ticket price cannot be negative")
  .max(
    MAX_TICKET_PRICE,
    "Ticket price exceeds the allowed limit"
  )
  .refine(
    isValidMoney,
    "Ticket price must have at most two decimal places"
  );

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

    ticketPrice: ticketPriceSchema,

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

const queryNumber = z
  .string()
  .trim()
  .min(1, "Number cannot be empty")
  .pipe(z.coerce.number<string>().finite());

const queryDate = z
  .union([
    z.string().date(),
    z.string().datetime({ offset: true }),
  ])
  .transform((value) => new Date(value));

export const searchEventSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1)
      .max(150)
      .optional(),

    venue: z
      .string()
      .trim()
      .min(1)
      .max(200)
      .optional(),

    category: z
      .string()
      .trim()
      .min(1)
      .max(100)
      .optional(),

    minPrice: queryNumber
      .pipe(z.number().min(0))
      .optional(),

    maxPrice: queryNumber
      .pipe(z.number().min(0))
      .optional(),

    startDate: queryDate.optional(),

    endDate: z
      .union([
        z.string().date(),
        z.string().datetime({ offset: true }),
      ])
      .transform((value) => {
        const date = new Date(value);

        if (value.length === 10) {
          date.setUTCHours(23, 59, 59, 999);
        }

        return date;
      })
      .optional(),

    page: queryNumber
      .pipe(z.number().int().min(1).max(100000))
      .optional()
      .transform((value) => value ?? 1),

    limit: queryNumber
      .pipe(z.number().int().min(1).max(100))
      .optional()
      .transform((value) => value ?? 10),
  })
  .strict()
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: "Minimum price cannot exceed maximum price",
      path: ["minPrice"],
    }
  )
  .refine(
    (data) =>
      !data.startDate ||
      !data.endDate ||
      data.startDate <= data.endDate,
    {
      message: "Start date cannot be after end date",
      path: ["startDate"],
    }
  );

export type SearchEventInput = z.infer<
  typeof searchEventSchema
>;