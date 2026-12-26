import ApiError from "../utils/ApiError.js";

export const NOTIFICATION_MESSAGES = {
  follow: "started following you",
  like: "liked your post",
  comment: "commented on your post"
};

const getId = (ref) => {
  if (!ref) return "";
  if (typeof ref === "object" && ref._id) {
    return ref._id.toString();
  }
  return ref.toString();
};

class NotificationService {
  constructor(notificationRepository) {
    this.notificationRepository = notificationRepository;
  }

  async createNotification({
    recipientId,
    senderId,
    type,
    postId = null,
    commentId = null,
    message = null
  }) {
    if (!recipientId || !senderId || !type) {
      return null;
    }

    // Never generate self-notifications
    if (recipientId.toString() === senderId.toString()) {
      return null;
    }

    const defaultMessage = NOTIFICATION_MESSAGES[type];
    if (!defaultMessage) {
      throw new ApiError(400, `Unsupported notification type: ${type}`);
    }

    const dedupeFilter = {
      recipientId,
      senderId,
      type
    };
    if (type === "like" && postId) {
      dedupeFilter.postId = postId;
    } else if (type === "comment" && commentId) {
      dedupeFilter.commentId = commentId;
    }

    const existing = await this.notificationRepository.findOne(dedupeFilter);
    if (existing) {
      return existing;
    }

    return this.notificationRepository.create({
      recipientId,
      senderId,
      type,
      postId: type === "follow" ? null : postId,
      commentId: type === "comment" ? commentId : null,
      message: message || defaultMessage,
      isRead: false
    });
  }

  async removeNotification({ recipientId, senderId, type, postId = null, commentId = null }) {
    if (!recipientId || !type) {
      return null;
    }

    const filter = { recipientId, type };
    if (senderId) filter.senderId = senderId;
    if (postId) filter.postId = postId;
    if (commentId) filter.commentId = commentId;

    return this.notificationRepository.deleteMany(filter);
  }

  async getNotifications(recipientId, { page = 1, limit = 20 } = {}) {
    const [{ notifications, total }, unreadCount] = await Promise.all([
      this.notificationRepository.findByRecipient(recipientId, { page, limit }),
      this.notificationRepository.countUnread(recipientId)
    ]);

    return {
      notifications,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        hasMore: page * limit < total
      }
    };
  }

  async markAsRead(notificationId, recipientId) {
    const notification = await this.notificationRepository.findById(notificationId);
    if (!notification) {
      throw new ApiError(404, "Notification not found");
    }

    if (getId(notification.recipientId) !== recipientId.toString()) {
      throw new ApiError(403, "You are not authorized to update this notification");
    }

    if (notification.isRead) {
      return typeof notification.toJSON === "function" ? notification.toJSON() : notification;
    }

    return this.notificationRepository.markAsRead(notificationId);
  }

  async markAllAsRead(recipientId) {
    const result = await this.notificationRepository.markAllAsRead(recipientId);
    return {
      modifiedCount: result?.modifiedCount ?? 0,
      unreadCount: 0
    };
  }

  async deleteNotification(notificationId, recipientId) {
    const notification = await this.notificationRepository.findById(notificationId);
    if (!notification) {
      throw new ApiError(404, "Notification not found");
    }

    if (getId(notification.recipientId) !== recipientId.toString()) {
      throw new ApiError(403, "You are not authorized to delete this notification");
    }

    await this.notificationRepository.deleteById(notificationId);
    const unreadCount = await this.notificationRepository.countUnread(recipientId);

    return { unreadCount };
  }

  async deleteAllNotifications(recipientId) {
    const result = await this.notificationRepository.deleteAllByRecipient(recipientId);
    return {
      deletedCount: result?.deletedCount ?? 0,
      unreadCount: 0
    };
  }
}

export default NotificationService;
