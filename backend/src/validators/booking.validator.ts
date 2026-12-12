import { z } from "zod";

export const bookTicketsSchema = z
  .object({
    tickets: z
      .number()
      .int("Tickets must be an integer")
      .positive("At least one ticket must be booked")
      .max(Number.MAX_SAFE_INTEGER),
  })
  .strict();

export type BookTicketsInput = z.infer<
  typeof bookTicketsSchema
>;