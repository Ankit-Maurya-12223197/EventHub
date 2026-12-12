import { Event } from "../models/event.model";

import {
  CreateEventInput,
  UpdateEventInput,
} from "../validators/event.validator";

import { AppError } from "../utils/AppError";
import { validateObjectId } from "../utils/validateObjectId";
import { isDuplicateKeyError } from "../utils/databaseError";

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
      const event = await Event.findByIdAndUpdate(
        eventId,
        {
          $set: data,
        },
        {
          new: true,
          runValidators: true,
        }
      );

      if (!event) {
        throw new AppError(404, "Event not found");
      }

      return event;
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

  // Delete Event
  async deleteEvent(eventId: string): Promise<void> {
    validateObjectId(eventId);

    const event = await Event.findByIdAndDelete(
      eventId
    );

    if (!event) {
      throw new AppError(404, "Event not found");
    }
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
}

export const eventService = new EventService();