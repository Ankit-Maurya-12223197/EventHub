import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { User } from "../../src/models/user.model";
import { Event } from "../../src/models/event.model";

let mongoServer: MongoMemoryServer | undefined;

export const connectTestDB = async (): Promise<void> => {
  mongoServer = await MongoMemoryServer.create({
    instance: {
      launchTimeout: 60000,
    },
  });

  await mongoose.connect(mongoServer.getUri());

  await User.init();
  await Event.init();

  console.log("Test MongoDB connected successfully");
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