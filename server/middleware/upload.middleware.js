import multer from "multer";
import { AppError } from "../utils/AppError.js";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);

const storage = multer.memoryStorage();

export const uploadImages = multer({
  storage,
  limits: {
    files: 8,
    fileSize: 6 * 1024 * 1024, // 6MB per page image
  },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(
        new AppError(
          "Only JPG, PNG, or WEBP page images are supported for image analysis.",
          400
        )
      );
    }
    cb(null, true);
  },
});
