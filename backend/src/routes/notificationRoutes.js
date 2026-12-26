import { Router } from "express";
import NotificationRepository from "../repositories/NotificationRepository.js";
import NotificationService from "../services/NotificationService.js";
import NotificationController from "../controllers/NotificationController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import validationMiddleware from "../middleware/validationMiddleware.js";
import {
  validateObjectIdParam,
  validatePaginationQuery
} from "../validators/commonValidator.js";

const router = Router();

const notificationRepository = new NotificationRepository();
const notificationService = new NotificationService(notificationRepository);
const notificationController = new NotificationController(notificationService);

router.get(
  "/",
  authMiddleware,
  validatePaginationQuery,
  validationMiddleware,
  notificationController.getNotifications
);

// Must come BEFORE /:id/read so "read-all" is never matched as an :id parameter
router.patch("/read-all", authMiddleware, notificationController.markAllAsRead);

router.patch(
  "/:id/read",
  authMiddleware,
  validateObjectIdParam("id"),
  validationMiddleware,
  notificationController.markAsRead
);

router.delete("/", authMiddleware, notificationController.deleteAllNotifications);

router.delete(
  "/:id",
  authMiddleware,
  validateObjectIdParam("id"),
  validationMiddleware,
  notificationController.deleteNotification
);

export default router;
