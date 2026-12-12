import {
    Request,
    Response,
    NextFunction,
} from "express";

import { eventService } from "../services/event.service";
import { createEventSchema, updateEventSchema, addSeatsSchema, searchEventSchema,} from "../validators/event.validator";
import { AppError } from "../utils/AppError";
import { validateObjectId } from "../utils/validateObjectId";

export class EventController {
    async createEvent(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const result = createEventSchema.safeParse(req.body);

            if (!result.success) {
                throw new AppError(
                    400,
                    result.error.issues[0].message
                );
            }

            const event = await eventService.createEvent(
                result.data
            );

            res.status(201).json({
                success: true,
                message: "Event created successfully",
                event,
            });
        } catch (error) {
            next(error);
        }
    }

    async getUpcomingEvents(
        _req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const events = await eventService.getUpcomingEvents();

            res.status(200).json({
                success: true,
                count: events.length,
                events,
            });
        } catch (error) {
            next(error);
        }
    }

    async updateEvent(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const eventId = validateObjectId(req.params.id);

            const result = updateEventSchema.safeParse(
                req.body
            );

            if (!result.success) {
                throw new AppError(
                    400,
                    result.error.issues[0].message
                );
            }

            const event = await eventService.updateEvent(
                eventId,
                result.data
            );

            res.status(200).json({
                success: true,
                message: "Event updated successfully",
                event,
            });
        } catch (error) {
            next(error);
        }
    }

    async deleteEvent(
        req: Request,
        res: Response,
        next: NextFunction
    ): Promise<void> {
        try {
            const eventId = validateObjectId(req.params.id);

            await eventService.deleteEvent(eventId);

            res.status(200).json({
                success: true,
                message: "Event deleted successfully",
            });
        } catch (error) {
            next(error);
        }
    }

    async addSeats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const eventId = validateObjectId(req.params.id);

    const result = addSeatsSchema.safeParse(req.body);

    if (!result.success) {
      throw new AppError(
        400,
        result.error.issues[0].message
      );
    }

    const event = await eventService.addSeats(
      eventId,
      result.data.seats
    );

    res.status(200).json({
      success: true,
      message: "Seats added successfully",
      event,
    });
  } catch (error) {
    next(error);
  }
}

async searchEvents(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = searchEventSchema.safeParse(
      req.query
    );

    if (!result.success) {
      throw new AppError(
        400,
        result.error.issues[0].message
      );
    }

    const data = await eventService.searchEvents(
      result.data
    );

    res.status(200).json({
      success: true,
      count: data.events.length,
      events: data.events,
      pagination: data.pagination,
    });
  } catch (error) {
    next(error);
  }
}
}

export const eventController = new EventController();