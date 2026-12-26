import mongoose from "mongoose";
import env from "./env.js";

let cachedConnection = null;
let cachedPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1 && cachedConnection) {
    return cachedConnection;
  }

  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(env.mongoUri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 5000,
        maxPoolSize: 10
      })
      .then((conn) => {
        cachedConnection = conn;
        console.log(`MongoDB connected: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        throw error;
      });
  }

  return cachedPromise;
};

export const disconnectDB = async () => {
  cachedConnection = null;
  cachedPromise = null;
  await mongoose.disconnect();
};

export default connectDB;
