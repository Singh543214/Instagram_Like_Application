import multer from "multer";
import { fileTypeFromBuffer } from "file-type";
import ApiError from "../utils/ApiError.js";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

const storage = multer.memoryStorage();

const fileFilter = (_req, file, cb) => {
  if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new ApiError(400, "Only JPEG, PNG, and WebP images are allowed"));
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES
  },
  fileFilter
});

export const uploadSingleImage = upload.single("image");

export const validateImageContent = async (req, _res, next) => {
  try {
    if (!req.file) {
      return next();
    }

    const detected = await fileTypeFromBuffer(req.file.buffer);
    if (!detected || !ALLOWED_MIME_TYPES.has(detected.mime)) {
      return next(
        new ApiError(400, "Invalid image file content. Allowed formats: JPEG, PNG, WebP")
      );
    }

    req.file.detectedMime = detected.mime;
    return next();
  } catch (error) {
    return next(error);
  }
};
