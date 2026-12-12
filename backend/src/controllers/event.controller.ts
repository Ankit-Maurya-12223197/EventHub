import {
    Request,
    Response,
    NextFunction,
} from "express";

import { eventService } from "../services/event.service";
import { createEventSchema } from "../validators/event.validator";
import { AppError } from "../utils/AppError";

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
}

export const eventController = new EventController();