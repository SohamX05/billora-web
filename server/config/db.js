import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { env } from './env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
let memoryServer = null;

/**
 * Connect to MongoDB using MONGODB_URI, caching the in-flight/active connection
 * across serverless function invocations.
 * In local development (when MONGODB_FALLBACK_IN_MEMORY !== "false"), falls back
 * to an embedded local MongoDB instance persisted under server/.data/mongodb.
 */
export async function connectDatabase({ uri = env.mongodbUri, allowFallback = env.mongoFallbackInMemory, persistFallback = true } = {}) {
  if (mongoose.connection.readyState === 1) {
    return { uri, mode: memoryServer ? 'embedded' : 'external' };
  }

  if (globalThis.__billoraDbPromise) {
    return globalThis.__billoraDbPromise;
  }

  const connectTask = (async () => {
    if (!uri && !allowFallback) {
      const missingErr = new Error('MONGODB_URI environment variable is not set.');
      missingErr.statusCode = 503;
      throw missingErr;
    }

    try {
      if (!uri) throw new Error('MONGODB_URI is empty');
      await mongoose.connect(uri, { serverSelectionTimeoutMS: env.isVercel ? 8000 : 2500 });
      return { uri, mode: 'external' };
    } catch (err) {
      if (!allowFallback) {
        throw err;
      }

      console.warn(`[db] Could not connect to ${uri} (${err.message}). Starting embedded dev MongoDB...`);
      const { MongoMemoryServer } = await import('mongodb-memory-server');

      const instanceOpts = { dbName: 'billora' };
      if (persistFallback) {
        const dbPath = path.resolve(__dirname, '..', '.data', 'mongodb');
        fs.mkdirSync(dbPath, { recursive: true });
        instanceOpts.dbPath = dbPath;
        instanceOpts.storageEngine = 'wiredTiger';
      }

      memoryServer = await MongoMemoryServer.create({ instance: instanceOpts });
      const memoryUri = memoryServer.getUri('billora');
      await mongoose.connect(memoryUri);
      console.log(`[db] Embedded dev MongoDB ready (${persistFallback ? 'persisted in server/.data/mongodb' : 'in-memory'})`);
      return { uri: memoryUri, mode: 'embedded' };
    }
  })();

  globalThis.__billoraDbPromise = connectTask;
  try {
    return await connectTask;
  } catch (err) {
    globalThis.__billoraDbPromise = null;
    throw err;
  }
}

export async function disconnectDatabase() {
  globalThis.__billoraDbPromise = null;
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
