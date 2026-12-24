import { Router } from "express";
import LikeRepository from "../repositories/LikeRepository.js";
import PostRepository from "../repositories/PostRepository.js";
import FollowRepository from "../repositories/FollowRepository.js";
import LikeService from "../services/LikeService.js";
import LikeController from "../controllers/LikeController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import {
  validateObjectIdParam,
  validatePaginationQuery
} from "../validators/commonValidator.js";

const router = Router();

const likeRepository = new LikeRepository();
const postRepository = new PostRepository();
const followRepository = new FollowRepository();
const likeService = new LikeService(likeRepository, postRepository);
const likeController = new LikeController(likeService, followRepository);

router.post(
  "/:id/like",
  authMiddleware,
  validateObjectIdParam("id"),
  validationMiddleware,
  likeController.likePost
);

router.delete(
  "/:id/like",
  authMiddleware,
  validateObjectIdParam("id"),
  validationMiddleware,
  likeController.unlikePost
);

router.get(
  "/:id/likes",
  authMiddleware,
  validateObjectIdParam("id"),
  validatePaginationQuery,
  validationMiddleware,
  likeController.getPostLikes
);

export default router;
