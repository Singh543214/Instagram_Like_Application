import { Router } from "express";
import UserRepository from "../repositories/UserRepository.js";
import PostRepository from "../repositories/PostRepository.js";
import FollowRepository from "../repositories/FollowRepository.js";
import LikeRepository from "../repositories/LikeRepository.js";
import SavedPostRepository from "../repositories/SavedPostRepository.js";
import CommentRepository from "../repositories/CommentRepository.js";
import StoryRepository from "../repositories/StoryRepository.js";
import NotificationRepository from "../repositories/NotificationRepository.js";
import UserService from "../services/UserService.js";
import UserController from "../controllers/UserController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { uploadSingleImage, validateImageContent } from "../middleware/uploadMiddleware.js";
import {
  validateObjectIdParam,
  validatePaginationQuery
} from "../validators/commonValidator.js";
import {
  updateProfileValidator,
  usernameParamValidator,
  searchUsersValidator
} from "../validators/userValidator.js";

const router = Router();

const userRepository = new UserRepository();
const postRepository = new PostRepository();
const followRepository = new FollowRepository();
const likeRepository = new LikeRepository();
const savedPostRepository = new SavedPostRepository();
const commentRepository = new CommentRepository();
const storyRepository = new StoryRepository();
const notificationRepository = new NotificationRepository();
const userService = new UserService(userRepository, undefined, {
  postRepository,
  followRepository,
  likeRepository,
  savedPostRepository,
  commentRepository,
  storyRepository,
  notificationRepository
});
const userController = new UserController(userService);

router.use(authMiddleware);

router.get("/search", searchUsersValidator, validationMiddleware, userController.searchUsers);

router.get("/suggestions", userController.getSuggestions);

router.get(
  "/me/saved-posts",
  validatePaginationQuery,
  validationMiddleware,
  userController.getSavedPosts
);

router.get(
  "/me/liked-posts",
  validatePaginationQuery,
  validationMiddleware,
  userController.getLikedPosts
);

router.get(
  "/username/:username",
  usernameParamValidator,
  validationMiddleware,
  userController.getProfileByUsername
);

router.patch(
  "/profile",
  updateProfileValidator,
  validationMiddleware,
  userController.updateProfile
);

router.patch(
  "/profile-image",
  uploadSingleImage,
  validateImageContent,
  userController.updateProfileImage
);

router.delete("/account", userController.deleteAccount);

router.get("/:id", validateObjectIdParam("id"), validationMiddleware, userController.getProfileById);

export default router;
