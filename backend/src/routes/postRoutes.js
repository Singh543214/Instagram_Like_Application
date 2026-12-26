import { Router } from "express";
import PostRepository from "../repositories/PostRepository.js";
import UserRepository from "../repositories/UserRepository.js";
import FollowRepository from "../repositories/FollowRepository.js";
import LikeRepository from "../repositories/LikeRepository.js";
import SavedPostRepository from "../repositories/SavedPostRepository.js";
import CommentRepository from "../repositories/CommentRepository.js";
import NotificationRepository from "../repositories/NotificationRepository.js";
import PostService from "../services/PostService.js";
import PostController from "../controllers/PostController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { uploadSingleImage, validateImageContent } from "../middleware/uploadMiddleware.js";
import {
  validateObjectIdParam,
  validatePaginationQuery
} from "../validators/commonValidator.js";
import {
  createPostValidator,
  updatePostValidator,
  explorePostsValidator,
  userPostsValidator
} from "../validators/postValidator.js";

const router = Router();

const postRepository = new PostRepository();
const userRepository = new UserRepository();
const followRepository = new FollowRepository();
const likeRepository = new LikeRepository();
const savedPostRepository = new SavedPostRepository();
const commentRepository = new CommentRepository();
const notificationRepository = new NotificationRepository();
const postService = new PostService(postRepository, userRepository, undefined, {
  followRepository,
  likeRepository,
  savedPostRepository,
  commentRepository,
  notificationRepository
});
const postController = new PostController(postService);

router.use(authMiddleware);

router.post(
  "/",
  uploadSingleImage,
  validateImageContent,
  createPostValidator,
  validationMiddleware,
  postController.createPost
);

router.get(
  "/feed",
  validatePaginationQuery,
  validationMiddleware,
  postController.getHomeFeed
);

router.get(
  "/explore",
  explorePostsValidator,
  validationMiddleware,
  postController.explorePosts
);

router.get(
  "/user/:userId",
  userPostsValidator,
  validationMiddleware,
  postController.getUserPosts
);

router.get(
  "/:id",
  validateObjectIdParam("id"),
  validationMiddleware,
  postController.getPostById
);

router.patch(
  "/:id",
  updatePostValidator,
  validationMiddleware,
  postController.updatePost
);

router.delete(
  "/:id",
  validateObjectIdParam("id"),
  validationMiddleware,
  postController.deletePost
);

export default router;
