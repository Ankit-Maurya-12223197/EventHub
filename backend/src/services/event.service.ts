import { Event, IEvent } from "../models/event.model";

import {
  CreateEventInput,
  UpdateEventInput,
  SearchEventInput,
} from "../validators/event.validator";

import {
  Booking,
  BookingStatus,
} from "../models/booking.model";

import { runInTransaction } from "../utils/transaction";

import { AppError } from "../utils/AppError";
import { validateObjectId } from "../utils/validateObjectId";
import { isDuplicateKeyError } from "../utils/databaseError";

import type { QueryFilter } from "mongoose";
import { escapeRegex } from "../utils/escapeRegex";

export class EventService {

  // Create Event
  async createEvent(data: CreateEventInput) {
    try {
      return await Event.create(data);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new AppError(
          409,
          "Event code already exists"
        );
      }

      throw error;
    }
  }

  // Get Upcoming Events
  async getUpcomingEvents() {
    return await Event.find({
      dateTime: {
        $gt: new Date(),
      },
    }).sort({
      dateTime: 1,
      _id: 1,
    });
  }

  // Update Event
  async updateEvent(
  eventId: string,
  data: UpdateEventInput
) {
  validateObjectId(eventId);

  try {
    return await runInTransaction(async (session) => {
      const event = await Event
        .findById(eventId)
        .session(session);

      if (!event) {
        throw new AppError(
          404,
          "Event not found"
        );
      }

      const isDateChanged =
        data.dateTime !== undefined &&
        data.dateTime.getTime() !==
          event.dateTime.getTime();

      const isVenueChanged =
        data.venue !== undefined &&
        data.venue !== event.venue;

      if (isDateChanged || isVenueChanged) {
        const confirmedBooking = await Booking
          .exists({
            eventId: event._id,
            status: BookingStatus.CONFIRMED,
          })
          .session(session);

        if (confirmedBooking) {
          throw new AppError(
            409,
            "Cannot change event date or venue while confirmed bookings exist"
          );
        }
      }

      const updatedEvent = await Event.findByIdAndUpdate(
        eventId,
        {
          $set: data,
        },
        {
          new: true,
          runValidators: true,
          session,
        }
      );

      if (!updatedEvent) {
        throw new AppError(
          404,
          "Event not found"
        );
      }

      return updatedEvent;
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      throw new AppError(
        409,
        "Event code already exists"
      );
    }

    throw error;
  }
}

  // Delete Event
  async deleteEvent(eventId: string) {
  validateObjectId(eventId);

  return runInTransaction(async (session) => {
    const event = await Event
      .findById(eventId)
      .session(session);

    if (!event) {
      throw new AppError(
        404,
        "Event not found"
      );
    }

    const existingBooking = await Booking
      .exists({
        eventId: event._id,
      })
      .session(session);

    if (existingBooking) {
      throw new AppError(
        409,
        "Cannot delete an event with existing bookings"
      );
    }

    const deletedEvent = await Event.findOneAndDelete(
      {
        _id: eventId,
      },
      {
        session,
      }
    );

    if (!deletedEvent) {
      throw new AppError(
        404,
        "Event not found"
      );
    }

    return deletedEvent;
  });
}

  // Add Seats
  async addSeats(
    eventId: string,
    seats: number
  ) {
    validateObjectId(eventId);

    if (!Number.isSafeInteger(seats) || seats <= 0) {
      throw new AppError(
        400,
        "Seats must be a positive integer"
      );
    }

    const event = await Event.findOneAndUpdate(
      {
        _id: eventId,
        availableSeats: {
          $lte: Number.MAX_SAFE_INTEGER - seats,
        },
      },
      {
        $inc: {
          availableSeats: seats,
        },
      },
      {
        new: true,
      }
    );

    if (!event) {
      const eventExists = await Event.exists({
        _id: eventId,
      });

      if (!eventExists) {
        throw new AppError(404, "Event not found");
      }

      throw new AppError(
        409,
        "Seat count exceeds the allowed limit"
      );
    }

    return event;
  }

  async searchEvents(filters: SearchEventInput) {
  const query: QueryFilter<IEvent> = {};

  // Return upcoming events only
  const dateRange: {
    $gt: Date;
    $gte?: Date;
    $lte?: Date;
  } = {
    $gt: new Date(),
  };

  // Search by event name
  if (filters.name) {
    query.name = {
      $regex: escapeRegex(filters.name),
      $options: "i",
    };
  }

  // Search by venue
  if (filters.venue) {
    query.venue = {
      $regex: escapeRegex(filters.venue),
      $options: "i",
    };
  }

  // Filter by exact category (case-insensitive)
  if (filters.category) {
    query.category = {
      $regex: `^${escapeRegex(filters.category)}$`,
      $options: "i",
    };
  }

  // Filter by price range
  if (
    filters.minPrice !== undefined ||
    filters.maxPrice !== undefined
  ) {
    const priceRange: {
      $gte?: number;
      $lte?: number;
    } = {};

    if (filters.minPrice !== undefined) {
      priceRange.$gte = filters.minPrice;
    }

    if (filters.maxPrice !== undefined) {
      priceRange.$lte = filters.maxPrice;
    }

    query.ticketPrice = priceRange;
  }

  // Filter by date range
  if (filters.startDate) {
    dateRange.$gte = filters.startDate;
  }

  if (filters.endDate) {
    dateRange.$lte = filters.endDate;
  }

  query.dateTime = dateRange;

  // Pagination
  const { page, limit } = filters;

  const skip = (page - 1) * limit;

  // Execute both database queries concurrently
  const [events, totalEvents] = await Promise.all([
    Event.find(query)
      .sort({
        dateTime: 1,
        _id: 1,
      })
      .skip(skip)
      .limit(limit)
      .lean(),

    Event.countDocuments(query),
  ]);

  return {
    events,
    pagination: {
      page,
      limit,
      totalEvents,
      totalPages: Math.ceil(totalEvents / limit),
    },
  };
}
}

export const eventService = new EventService();