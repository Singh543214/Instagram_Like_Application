import dotenv from "dotenv";

dotenv.config({ quiet: true });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  isProduction: process.env.NODE_ENV === "production",
  mongoUri: process.env.MONGODB_URI || "",
  jwtSecret: process.env.JWT_SECRET || "",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || "",
    apiKey: process.env.CLOUDINARY_API_KEY || "",
    apiSecret: process.env.CLOUDINARY_API_SECRET || ""
  }
};

export const validateEnv = () => {
  const missing = [];
  if (!env.mongoUri) missing.push("MONGODB_URI");
  if (!env.jwtSecret) missing.push("JWT_SECRET");

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
};

const isPlaceholderValue = (value) =>
  !value || /^(your_|replace_)/i.test(value.trim());

export const isCloudinaryConfigured = () => {
  const { cloudName, apiKey, apiSecret } = env.cloudinary;
  return (
    !isPlaceholderValue(cloudName) &&
    !isPlaceholderValue(apiKey) &&
    !isPlaceholderValue(apiSecret)
  );
};

export default env;
