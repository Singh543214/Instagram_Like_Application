import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import { AUTH_COOKIE_NAME, verifyToken } from "../utils/generateToken.js";
import UserRepository from "../repositories/UserRepository.js";

export const createAuthMiddleware = (userRepository) =>
  asyncHandler(async (req, _res, next) => {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token) {
      throw new ApiError(401, "Authentication required");
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      throw new ApiError(401, "Invalid or expired authentication token");
    }

    const user = await userRepository.findById(decoded.userId);
    if (!user) {
      throw new ApiError(401, "User associated with this token no longer exists");
    }

    req.user = user;
    return next();
  });

const authMiddleware = createAuthMiddleware(new UserRepository());

export default authMiddleware;
