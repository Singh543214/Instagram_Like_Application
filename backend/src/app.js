import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import env from "./config/env.js";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import likeRoutes from "./routes/likeRoutes.js";
import savedPostRoutes from "./routes/savedPostRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import followRoutes from "./routes/followRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import { apiRateLimiter } from "./middleware/rateLimitMiddleware.js";
import errorMiddleware, { notFoundHandler } from "./middleware/errorMiddleware.js";

const app = express();

if (env.isProduction) {
  // Required behind Render / Railway reverse proxies for accurate rate-limit IPs
  app.set("trust proxy", 1);
}

const allowedOrigins = env.frontendUrl
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true
  })
);

if (env.nodeEnv !== "test") {
  app.use(morgan(env.isProduction ? "combined" : "dev"));
}

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// Reuse cached MongoDB connection on serverless runtimes (skips in unit tests)
app.use(async (req, _res, next) => {
  if (env.nodeEnv === "test" || req.path === "/api/health") {
    return next();
  }
  try {
    await connectDB();
    return next();
  } catch (error) {
    return next(error);
  }
});

app.use("/api", apiRateLimiter);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "snapspace API is running",
    data: {
      environment: env.nodeEnv,
      part: 4
    }
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/users", followRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/posts", likeRoutes);
app.use("/api/posts", savedPostRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api", commentRoutes);

app.use(notFoundHandler);
app.use(errorMiddleware);

export default app;
