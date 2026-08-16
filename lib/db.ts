import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  // We throw lazily (inside connectDB) rather than at import time so that
  // Next.js can still build/lint without a real database configured.
  console.warn(
    "[db] MONGODB_URI is not set. Set it in .env.local before starting the app."
  );
}

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

// Reuse the connection across hot-reloads in dev and across serverless
// invocations, instead of opening a new connection per request.
declare global {
  // eslint-disable-next-line no-var
  var _scrolltrackMongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global._scrolltrackMongoose ?? {
  conn: null,
  promise: null,
};
global._scrolltrackMongoose = cached;

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) return cached.conn;

  if (!MONGODB_URI) {
    throw new Error(
      "MONGODB_URI is missing. Copy .env.local.example to .env.local and set it."
    );
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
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
