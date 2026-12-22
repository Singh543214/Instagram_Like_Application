import { Router } from "express";
import UserRepository from "../repositories/UserRepository.js";
import AuthService from "../services/AuthService.js";
import AuthController from "../controllers/AuthController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { authRateLimiter } from "../middleware/rateLimitMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import {
  registerValidator,
  loginValidator,
  changePasswordValidator
} from "../validators/authValidator.js";

const router = Router();

const userRepository = new UserRepository();
const authService = new AuthService(userRepository);
const authController = new AuthController(authService);

router.post(
  "/register",
  authRateLimiter,
  registerValidator,
  validationMiddleware,
  authController.register
);

router.post(
  "/login",
  authRateLimiter,
  loginValidator,
  validationMiddleware,
  authController.login
);

router.post("/logout", authMiddleware, authController.logout);

router.get("/me", authMiddleware, authController.getMe);

router.patch(
  "/change-password",
  authMiddleware,
  changePasswordValidator,
  validationMiddleware,
  authController.changePassword
);

export default router;
