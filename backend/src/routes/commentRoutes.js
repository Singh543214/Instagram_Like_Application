import { Router } from "express";
import CommentRepository from "../repositories/CommentRepository.js";
import PostRepository from "../repositories/PostRepository.js";
import NotificationRepository from "../repositories/NotificationRepository.js";
import CommentService from "../services/CommentService.js";
import NotificationService from "../services/NotificationService.js";
import CommentController from "../controllers/CommentController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { validateObjectIdParam } from "../validators/commonValidator.js";
import {
  createCommentValidator,
  getCommentsValidator,
  updateCommentValidator
} from "../validators/commentValidator.js";

const router = Router();

const commentRepository = new CommentRepository();
const postRepository = new PostRepository();
const notificationRepository = new NotificationRepository();
const notificationService = new NotificationService(notificationRepository);
const commentService = new CommentService(
  commentRepository,
  postRepository,
  notificationService
);
const commentController = new CommentController(commentService);

router.post(
  "/posts/:id/comments",
  authMiddleware,
  createCommentValidator,
  validationMiddleware,
  commentController.addComment
);

router.get(
  "/posts/:id/comments",
  authMiddleware,
  getCommentsValidator,
  validationMiddleware,
  commentController.getComments
);

router.patch(
  "/comments/:id",
  authMiddleware,
  updateCommentValidator,
  validationMiddleware,
  commentController.updateComment
);

router.delete(
  "/comments/:id",
  authMiddleware,
  validateObjectIdParam("id"),
  validationMiddleware,
  commentController.deleteComment
);

export default router;
