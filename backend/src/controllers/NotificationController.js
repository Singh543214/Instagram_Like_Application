import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

class NotificationController {
  constructor(notificationService) {
    this.notificationService = notificationService;
  }

  getNotifications = asyncHandler(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 20;
    const result = await this.notificationService.getNotifications(req.user._id, {
      page,
      limit
    });
    return new ApiResponse(200, "Notifications fetched successfully", result).send(res);
  });

  markAsRead = asyncHandler(async (req, res) => {
    const notification = await this.notificationService.markAsRead(
      req.params.id,
      req.user._id
    );
    return new ApiResponse(200, "Notification marked as read", { notification }).send(res);
  });

  markAllAsRead = asyncHandler(async (req, res) => {
    const result = await this.notificationService.markAllAsRead(req.user._id);
    return new ApiResponse(200, "All notifications marked as read", result).send(res);
  });

  deleteNotification = asyncHandler(async (req, res) => {
    const result = await this.notificationService.deleteNotification(
      req.params.id,
      req.user._id
    );
    return new ApiResponse(200, "Notification deleted successfully", result).send(res);
  });

  deleteAllNotifications = asyncHandler(async (req, res) => {
    const result = await this.notificationService.deleteAllNotifications(req.user._id);
    return new ApiResponse(200, "All notifications deleted successfully", result).send(res);
  });
}

export default NotificationController;
