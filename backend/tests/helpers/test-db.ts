import mongoose from "mongoose";
import { MongoMemoryReplSet } from "mongodb-memory-server";

import { User } from "../../src/models/user.model";
import { Event } from "../../src/models/event.model";
import { Booking } from "../../src/models/booking.model";

let mongoServer: MongoMemoryReplSet | undefined;

export const connectTestDB = async (): Promise<void> => {
  mongoServer = await MongoMemoryReplSet.create({
    replSet: {
      count: 1,
      storageEngine: "wiredTiger",
    },
    instanceOpts: [
      {
        launchTimeout: 60000,
      },
    ],
  });

  await mongoose.connect(mongoServer.getUri());

await User.init();
await Event.init();
await Booking.init();

  console.log("Test MongoDB replica set connected");
};

export const clearTestDB = async (): Promise<void> => {
  if (mongoose.connection.readyState !== 1) {
    return;
  }

  const collections = mongoose.connection.collections;

  for (const collection of Object.values(collections)) {
    await collection.deleteMany({});
  }
};

export const disconnectTestDB = async (): Promise<void> => {
  await mongoose.disconnect();

  if (mongoServer) {
    await mongoServer.stop();
  }
};