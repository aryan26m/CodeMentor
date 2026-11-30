import dns from "node:dns";
import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.mongooseCache = cached;

/**
 * Returns a cached Mongoose connection so Next.js hot-reload in development
 * does not exhaust MongoDB Atlas connection limits.
 */
export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not defined. Copy .env.example to web/.env.local and set your MongoDB connection string."
    );
  }

  if (!cached.promise) {
    if (uri.startsWith("mongodb+srv://")) {
      // Fix Windows/ISP DNS SRV lookup failures (querySrv ECONNREFUSED)
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    }
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
      })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null;
    throw err;
  }

  return cached.conn;
}
