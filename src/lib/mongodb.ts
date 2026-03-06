import "server-only";

import mongoose, { type ConnectOptions, type Mongoose } from "mongoose";

import { env } from "@/lib/env";

type CachedMongoose = {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
};

declare global {
  var __mongooseCache__: CachedMongoose | undefined;
}

const cached = globalThis.__mongooseCache__ ?? {
  conn: null,
  promise: null,
};

globalThis.__mongooseCache__ = cached;

const mongooseOptions: ConnectOptions = {
  bufferCommands: false,
  maxPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
};

export async function connectToDatabase() {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose.connect(env.mongodbUri, mongooseOptions);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export async function getDatabaseHealth() {
  const startedAt = Date.now();

  try {
    const connection = await connectToDatabase();
    await connection.connection.db?.admin().ping();

    return {
      ok: connection.connection.readyState === 1,
      latencyMs: Date.now() - startedAt,
      host: connection.connection.host,
      name: connection.connection.name,
      readyState: connection.connection.readyState,
    };
  } catch (error) {
    return {
      ok: false,
      latencyMs: Date.now() - startedAt,
      error: error instanceof Error ? error.message : "Unknown MongoDB connection error",
    };
  }
}

export default connectToDatabase;
