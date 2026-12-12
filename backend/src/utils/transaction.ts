import mongoose, { ClientSession } from "mongoose";

export const runInTransaction = async <T>(
  operation: (session: ClientSession) => Promise<T>
): Promise<T> => {
  const session = await mongoose.startSession();

  try {
    return await session.withTransaction(
      async () => {
        return await operation(session);
      },
      {
        readPreference: "primary",
        readConcern: {
          level: "snapshot",
        },
        writeConcern: {
          w: "majority",
        },
      }
    );
  } finally {
    await session.endSession();
  }
};