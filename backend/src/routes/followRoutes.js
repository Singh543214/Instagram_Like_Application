import { Router } from "express";
import FollowRepository from "../repositories/FollowRepository.js";
import UserRepository from "../repositories/UserRepository.js";
import NotificationRepository from "../repositories/NotificationRepository.js";
import FollowService from "../services/FollowService.js";
import NotificationService from "../services/NotificationService.js";
import FollowController from "../controllers/FollowController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import {
  followUserParamValidator,
  followListValidator
} from "../validators/followValidator.js";

const router = Router();

const followRepository = new FollowRepository();
const userRepository = new UserRepository();
const notificationRepository = new NotificationRepository();
const notificationService = new NotificationService(notificationRepository);
const followService = new FollowService(
  followRepository,
  userRepository,
  notificationService
);
const followController = new FollowController(followService);

router.post(
  "/:id/follow",
  authMiddleware,
  followUserParamValidator,
  validationMiddleware,
  followController.followUser
);

router.delete(
  "/:id/follow",
  authMiddleware,
  followUserParamValidator,
  validationMiddleware,
  followController.unfollowUser
);

router.get(
  "/:id/followers",
  authMiddleware,
  followListValidator,
  validationMiddleware,
  followController.getFollowers
);

router.get(
  "/:id/following",
  authMiddleware,
  followListValidator,
  validationMiddleware,
  followController.getFollowing
);

router.get(
  "/:id/follow-status",
  authMiddleware,
  followUserParamValidator,
  validationMiddleware,
  followController.getFollowStatus
);

export default router;
