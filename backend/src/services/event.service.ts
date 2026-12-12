import { Event } from "../models/event.model";
import { CreateEventInput } from "../validators/event.validator";
import { AppError } from "../utils/AppError";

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
}

export const eventService = new EventService();