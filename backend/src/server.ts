import { env } from "./config/env";
import app from "./app";
import { connectDB } from "./config/db";

import { User } from "./models/user.model";
import { Event } from "./models/event.model";


const startServer = async (): Promise<void> => {
  try {
    await connectDB();

// Initialize database indexes
    await User.init();
    await Event.init();

    app.listen(env.PORT, () => {
      console.log(
        `EventHub server running on http://localhost:${env.PORT}`
      );
    });
  } catch (error) {
    console.error("Failed to start server:", error);

    process.exit(1);
  }
};

startServer();