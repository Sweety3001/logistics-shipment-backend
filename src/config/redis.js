import { createClient } from "redis";
import { env } from "./env.js";
import logger from "../utils/logger.js";
// console.log("REDIS URL:", env.REDIS_URL);
export const redisClient = createClient({
  url: env.REDIS_URL
});

redisClient.on("error", (err) => {
  logger.error("Redis Error", err);
});

export const connectRedis = async () => {
  await redisClient.connect();
  logger.info("Redis connected");
};