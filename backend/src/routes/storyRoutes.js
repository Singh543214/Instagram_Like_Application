import { Router } from "express";
import StoryRepository from "../repositories/StoryRepository.js";
import FollowRepository from "../repositories/FollowRepository.js";
import StoryService from "../services/StoryService.js";
import StoryController from "../controllers/StoryController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import { uploadSingleImage, validateImageContent } from "../middleware/uploadMiddleware.js";
import { validateObjectIdParam } from "../validators/commonValidator.js";

const router = Router();

const storyRepository = new StoryRepository();
const followRepository = new FollowRepository();
const storyService = new StoryService(storyRepository, followRepository);
const storyController = new StoryController(storyService);

router.post(
  "/",
  authMiddleware,
  uploadSingleImage,
  validateImageContent,
  storyController.createStory
);

router.get("/feed", authMiddleware, storyController.getStoriesFeed);

router.delete(
  "/:id",
  authMiddleware,
  validateObjectIdParam("id"),
  validationMiddleware,
  storyController.deleteStory
);

export default router;
