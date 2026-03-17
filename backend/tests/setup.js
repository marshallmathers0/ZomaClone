/**
 * Global test setup and teardown for Jest tests
 * Sets up mongodb-memory-server for in-memory database testing
 */

import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";

let mongoServer;

/**
 * Setup before all tests
 * - Starts in-memory MongoDB server
 * - Connects mongoose to the test database
 */
export const setupTestDB = async () => {
  // Start in-memory MongoDB server
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();

  // Connect mongoose to in-memory DB
  await mongoose.connect(mongoUri);
};

/**
 * Cleanup after all tests
 * - Closes mongoose connection
 * - Stops in-memory MongoDB server
 */
export const teardownTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
};

/**
 * Clear all collections between tests
 * Ensures test isolation
 */
export const clearTestDB = async () => {
  if (mongoose.connection.readyState !== 0) {
    const collections = mongoose.connection.collections;
    for (const key in collections) {
      await collections[key].deleteMany({});
    }
  }
};
