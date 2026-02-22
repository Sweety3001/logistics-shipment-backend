import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import cors from "cors";
import healthRoutes from "./routes/health.routes.js";
import shipmentRoutes from "./routes/shipment.routes.js";
import userRoutes from "./routes/user.routes.js";
import authRoutes from "./routes/auth.routes.js";
import { globalErrorHandler } from "./middlewares/error.middleware.js";
import { requestLogger } from "./middlewares/requestLogger.js";
import { env } from "./config/env.js";
const app = express();
// Security headers
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: "*",
    credentials: true
  })
);
// Global middlewares
app.use(requestLogger);
app.use(express.json());
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use(limiter);
// Routes
app.use("/api/v1/health", healthRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/shipments", shipmentRoutes);
app.use(globalErrorHandler);
export default app;