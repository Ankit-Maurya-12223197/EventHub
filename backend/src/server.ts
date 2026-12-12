import { env } from "./config/env";
import app from "./app";
import { connectDB } from "./config/db";

import { User } from "./models/user.model";
import { Event } from "./models/event.model";
import { Booking } from "./models/booking.model";

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    await User.init();
    await Event.init();
    await Booking.init();

    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();