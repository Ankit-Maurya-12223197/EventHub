import {
  Request,
  Response,
  NextFunction,
} from "express";

import { bookingService } from "../services/booking.service";

import { bookTicketsSchema } from "../validators/booking.validator";

import { AppError } from "../utils/AppError";
import { validateObjectId } from "../utils/validateObjectId";

export class BookingController {
  async bookTickets(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError(
          401,
          "Authentication required"
        );
      }

      const eventId = validateObjectId(
        req.params.id
      );

      const result = bookTicketsSchema.safeParse(
        req.body
      );

      if (!result.success) {
        throw new AppError(
          400,
          result.error.issues[0].message
        );
      }

      const booking = await bookingService.bookTickets(
        req.user.id,
        eventId,
        result.data.tickets
      );

      res.status(201).json({
        success: true,
        message: "Tickets booked successfully",
        booking,
      });
    } catch (error) {
      next(error);
    }
  }

  async getMyBookings(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError(
          401,
          "Authentication required"
        );
      }

      const bookings = await bookingService.getMyBookings(
        req.user.id
      );

      res.status(200).json({
        success: true,
        count: bookings.length,
        bookings,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelBooking(
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    try {
      if (!req.user) {
        throw new AppError(
          401,
          "Authentication required"
        );
      }

      const bookingId = validateObjectId(
        req.params.id
      );

      const booking = await bookingService.cancelBooking(
        req.user.id,
        bookingId
      );

      res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
        booking,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const bookingController =
  new BookingController();