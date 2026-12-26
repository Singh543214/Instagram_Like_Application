import multer from "multer";
import ApiError from "../utils/ApiError.js";
import env from "../config/env.js";

export const notFoundHandler = (req, _res, next) => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

const errorMiddleware = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Internal server error";
  let errors = err.errors || [];

  if (err instanceof multer.MulterError) {
    statusCode = 400;
    message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image size must not exceed 5 MB"
        : err.message;
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = `Invalid ${err.path || "identifier"}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || "field";
    message = `${duplicateField} already exists`;
  } else if (err.name === "ValidationError") {
    statusCode = 422;
    errors = Object.values(err.errors || {}).map((item) => ({
      field: item.path,
      message: item.message
    }));
    message = errors[0]?.message || "Validation error";
  } else if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Invalid or expired authentication token";
  }

  if (statusCode >= 500 && env.nodeEnv !== "test") {
    console.error(`[${statusCode}] ${err.name || "Error"}: ${err.message}`);
  }

  const response = {
    success: false,
    message: statusCode >= 500 && env.isProduction ? "Internal server error" : message
  };

  if (errors.length > 0) {
    response.errors = errors;
  }

  if (!env.isProduction && statusCode >= 500 && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};

export default errorMiddleware;
