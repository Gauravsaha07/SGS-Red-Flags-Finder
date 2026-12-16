import multer from "multer";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError.js";

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Something went wrong on the server.";

  if (err instanceof ZodError) {
    statusCode = 400;
    message = err.issues.map((issue) => issue.message).join(", ");
  } else if (err instanceof multer.MulterError) {
    statusCode = 400;
    if (err.code === "LIMIT_FILE_COUNT") {
      message = "Maximum 8 page images can be uploaded at once.";
    } else if (err.code === "LIMIT_FILE_SIZE") {
      message = "Each uploaded image must be under 6 MB.";
    } else {
      message = err.message;
    }
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid resource ID format.";
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "An account with this email already exists.";
  } else if (!(err instanceof AppError) && statusCode === 500) {
    console.error("Unhandled Error:", err);
    message =
      process.env.NODE_ENV === "production"
        ? "Internal server error. Please try again."
        : err.message || "Internal server error.";
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
}
