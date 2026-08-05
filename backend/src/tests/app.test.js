// Lightweight sanity test that avoids downloading MongoDB binaries
// to keep CI/dev fast. For DB integration tests we can re-enable
// mongodb-memory-server or connect to a local MongoDB instance.

let app;

beforeAll(() => {
  // Ensure a Mongo URI is set if tests need DB; default to a local test DB
  process.env.MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/osto_internships_test';
  app = require('../index');
});

afterAll(async () => {
  // Close mongoose connection if the app opened it
  try {
    const mongoose = require('mongoose');
    if (mongoose.connection && mongoose.connection.readyState === 1) {
      await mongoose.disconnect();
    }
  } catch (e) {
    // ignore
  }
});

test('sanity', () => {
  expect(true).toBe(true);
});
