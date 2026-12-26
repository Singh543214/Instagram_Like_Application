import { v2 as cloudinary } from "cloudinary";
import env, { isCloudinaryConfigured } from "./env.js";
import ApiError from "../utils/ApiError.js";

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true
  });
}

const ensureConfigured = () => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(500, "Image storage service is not configured");
  }
};

export const uploadImageBuffer = (buffer, folder = "snapspace/uploads") => {
  ensureConfigured();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image"
      },
      (error, result) => {
        if (error) {
          if (!env.isProduction) {
            console.error("Cloudinary upload error:", error.message || error);
          }
          return reject(new ApiError(502, "Failed to upload image"));
        }
        return resolve({
          url: result.secure_url,
          publicId: result.public_id
        });
      }
    );

    stream.end(buffer);
  });
};

export const deleteImage = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) {
    return null;
  }

  return cloudinary.uploader.destroy(publicId, {
    resource_type: "image"
  });
};

export default cloudinary;
