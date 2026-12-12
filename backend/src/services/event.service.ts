import { Event } from "../models/event.model";
import { CreateEventInput, UpdateEventInput, } from "../validators/event.validator";
import { AppError } from "../utils/AppError";
import { validateObjectId } from "../utils/validateObjectId";

export class EventService {
    async createEvent(data: CreateEventInput) {
        try {
            const event = await Event.create(data);

            return event;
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

    async getUpcomingEvents() {
        const events = await Event.find({
            dateTime: {
                $gt: new Date(),
            },
        }).sort({
            dateTime: 1,
            _id: 1,
        });

        return events;
    }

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

    async deleteEvent(eventId: string): Promise<void> {
  validateObjectId(eventId);

  const event = await Event.findByIdAndDelete(eventId);

  if (!event) {
    throw new AppError(404, "Event not found");
  }
}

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