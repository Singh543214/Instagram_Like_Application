import { rateLimit } from "express-rate-limit";

const createLimiter = (windowMs, max, message) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        success: false,
        message
      });
    }
  });

export const authRateLimiter = createLimiter(
  15 * 60 * 1000,
  20,
  "Too many authentication attempts. Please try again later."
);

export const apiRateLimiter = createLimiter(
  15 * 60 * 1000,
  300,
  "Too many requests. Please slow down and try again later."
);
