import { Router } from "express";
import SavedPostRepository from "../repositories/SavedPostRepository.js";
import PostRepository from "../repositories/PostRepository.js";
import SavedPostService from "../services/SavedPostService.js";
import SavedPostController from "../controllers/SavedPostController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { validateObjectIdParam } from "../validators/commonValidator.js";

const router = Router();

const savedPostRepository = new SavedPostRepository();
const postRepository = new PostRepository();
const savedPostService = new SavedPostService(savedPostRepository, postRepository);
const savedPostController = new SavedPostController(savedPostService);

router.post(
  "/:id/save",
  authMiddleware,
  validateObjectIdParam("id"),
  validationMiddleware,
  savedPostController.savePost
);

router.delete(
  "/:id/save",
  authMiddleware,
  validateObjectIdParam("id"),
  validationMiddleware,
  savedPostController.unsavePost
);

export default router;
