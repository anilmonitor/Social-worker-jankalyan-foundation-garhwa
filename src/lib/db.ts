import dns from 'dns';
import mongoose from 'mongoose';

function applyLocalDnsFallback() {
  if (process.env.VERCEL !== '1') {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch {
      // Ignore if environment disallows custom DNS servers
    }
  }
}

applyLocalDnsFallback();

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalForMongoose = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cached: MongooseCache = globalForMongoose.mongooseCache ?? {
  conn: null,
  promise: null,
};

if (!globalForMongoose.mongooseCache) {
  globalForMongoose.mongooseCache = cached;
}

export function isMongoConfigured(): boolean {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return false;
  if (uri.includes('your_mongodb_uri_here')) return false;
  return uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://');
}

async function dbConnect(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri || !isMongoConfigured()) {
    throw new Error('MONGODB_URI is not configured with a valid MongoDB connection string.');
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    applyLocalDnsFallback();
    const dbName = process.env.MONGODB_DB?.trim() || 'annseva';
    cached.promise = mongoose.connect(uri, {
      dbName,
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}

export default dbConnect;
