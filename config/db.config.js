import mongoose from "mongoose";

const getDBURL = () => {
  const appMode = process.env.APP_MODE?.toLowerCase();

  if (appMode === "development") {
    return process.env.LOCAL_DB_URL;
  }

  return process.env.DB_URL;
};

let cached = globalThis.mongoose;

if (!cached) {
  cached = globalThis.mongoose = {
    conn: null,
    promise: null,
  };
}

const connectDB = async () => {
  try {
    const dbURL = getDBURL();

    if (!dbURL) {
      throw new Error("Database URL not provided!");
    }

    if (cached.conn) {
      return cached.conn;
    }

    if (!cached.promise) {
      cached.promise = mongoose.connect(dbURL, {
        serverSelectionTimeoutMS: 10000,
      });
    }

    cached.conn = await cached.promise;

    console.log(`✅ MongoDB connected in ${process.env.APP_MODE} mode`);
    return cached.conn;

  } catch (error) {
    console.error("❌ Error in DB Connection:", error.message);
    throw error;
  }
};

export { connectDB };