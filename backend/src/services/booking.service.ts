import {
  Booking,
  BookingStatus,
} from "../models/booking.model";

import { Event } from "../models/event.model";

import { AppError } from "../utils/AppError";
import { validateObjectId } from "../utils/validateObjectId";
import { runInTransaction } from "../utils/transaction";

export class BookingService {
  async bookTickets(
    userId: string,
    eventId: string,
    tickets: number
  ) {
    validateObjectId(userId);
    validateObjectId(eventId);

    if (
      !Number.isSafeInteger(tickets) ||
      tickets <= 0
    ) {
      throw new AppError(
        400,
        "Tickets must be a positive integer"
      );
    }

    return runInTransaction(async (session) => {
      const now = new Date();

      // Atomically deduct seats
      const event = await Event.findOneAndUpdate(
        {
          _id: eventId,

          dateTime: {
            $gt: now,
          },

          availableSeats: {
            $gte: tickets,
          },
        },
        {
          $inc: {
            availableSeats: -tickets,
          },
        },
        {
          new: true,
          session,
        }
      );

      // Determine why the booking failed
      if (!event) {
        const existingEvent = await Event
          .findById(eventId)
          .session(session);

        if (!existingEvent) {
          throw new AppError(
            404,
            "Event not found"
          );
        }

        if (
          existingEvent.dateTime.getTime() <=
          now.getTime()
        ) {
          throw new AppError(
            409,
            "Cannot book tickets for an event that has started"
          );
        }

        throw new AppError(
          409,
          "Not enough available seats"
        );
      }

      // Calculate price using integer paise
      const unitPriceInPaise = Math.round(
        event.ticketPrice * 100
      );

      const totalInPaise =
        unitPriceInPaise * tickets;

      if (
        !Number.isSafeInteger(unitPriceInPaise) ||
        !Number.isSafeInteger(totalInPaise)
      ) {
        throw new AppError(
          400,
          "Booking amount exceeds the allowed limit"
        );
      }

      const totalPrice = totalInPaise / 100;

      // Create booking within the same transaction
      const booking = new Booking({
        userId,
        eventId,

        tickets,
        ticketPrice: unitPriceInPaise / 100,
        totalPrice,

        status: BookingStatus.CONFIRMED,
        bookingTime: now,
      });

      await booking.save({
        session,
      });

      return booking;
    });
  }

  async getMyBookings(userId: string) {
  validateObjectId(userId);

  const bookings = await Booking.find({
    userId,
  })
    .populate(
      "eventId",
      "eventCode name venue category dateTime ticketPrice availableSeats"
    )
    .sort({
      bookingTime: -1,
      _id: -1,
    })
    .lean();

  return bookings;
}
}

export const bookingService = new BookingService();