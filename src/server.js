import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import logger from "./utils/logger.js";
let server;

const startServer = async () => {
  try {
    await connectDB();
    await connectRedis();

    server = app.listen(env.PORT, () => {
      logger.info(`Server running on port ${env.PORT}`);
    });
  } catch (error) {
    logger.error("Server failed to start", error);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on("SIGTERM", async () => {
  logger.info("SIGTERM received. Shutting down gracefully...");
  await redisClient.quit();
  server.close(() => {
    logger.info("Process terminated");
    process.exit(0);
  });
});