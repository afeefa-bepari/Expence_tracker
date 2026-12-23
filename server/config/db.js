import mongoose from 'mongoose';

let memoryServerInstance = null;

/**
 * Connects Mongoose to MONGO_URI, falling back to an in-memory MongoDB server
 * in non-production environments when local/remote MongoDB is unavailable.
 */
export async function connectDatabase() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/expense_tracker';
  const allowFallback =
    process.env.USE_MEMORY_DB_FALLBACK !== 'false' &&
    process.env.NODE_ENV !== 'production';

  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 2500 });
    console.log(`[DB] Connected to MongoDB at ${uri}`);
    return { isMemoryDb: false };
  } catch (err) {
    if (!allowFallback) {
      throw err;
    }
    console.warn(
      `[DB] Could not connect to ${uri} (${err.message}). Starting in-memory MongoDB fallback...`
    );
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServerInstance = await MongoMemoryServer.create();
    const memUri = memoryServerInstance.getUri();
    await mongoose.connect(memUri);
    console.log(`[DB] Connected to in-memory MongoDB at ${memUri}`);
    return { isMemoryDb: true };
  }
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
}
