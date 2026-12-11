process.env.NODE_ENV = "test";

process.env.JWT_SECRET =
  "eventhub-test-secret-only-not-for-production";

process.env.JWT_EXPIRES_IN = "1d";

process.env.MONGODB_URI =
  "mongodb://127.0.0.1:27017/eventhub_test";