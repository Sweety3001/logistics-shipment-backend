import mongoose from "mongoose";
import { env } from "./env.js";
import logger from "../utils/logger.js";
export const connectDB = async () => {
  try {
    await mongoose.connect(env.MONGO_URI);

    logger.info("MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection failed");
    console.error(error.message);

    process.exit(1); // Fail fast in production
  }
};