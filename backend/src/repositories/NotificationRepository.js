import Notification from "../models/Notification.js";

const SENDER_FIELDS = "username fullName profileImage";

class NotificationRepository {
  async create(notificationData) {
    const notification = await Notification.create(notificationData);
    return Notification.findById(notification._id)
      .select("-__v")
      .populate("senderId", SENDER_FIELDS)
      .populate("postId", "image")
      .lean();
  }

  async findOne(filter) {
    return Notification.findOne(filter).select("-__v").lean();
  }

  async findById(notificationId) {
    return Notification.findById(notificationId).select("-__v");
  }

  async findByRecipient(recipientId, { page = 1, limit = 20 } = {}) {
    const filter = { recipientId };
    const skip = (page - 1) * limit;

    const [notifications, total] = await Promise.all([
      Notification.find(filter)
        .select("-__v")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate("senderId", SENDER_FIELDS)
        .populate("postId", "image")
        .lean(),
      Notification.countDocuments(filter)
    ]);

    return { notifications, total };
  }

  async countUnread(recipientId) {
    return Notification.countDocuments({ recipientId, isRead: false });
  }

  async markAsRead(notificationId) {
    return Notification.findByIdAndUpdate(
      notificationId,
      { $set: { isRead: true } },
      { new: true }
    )
      .select("-__v")
      .populate("senderId", SENDER_FIELDS)
      .populate("postId", "image")
      .lean();
  }

  async markAllAsRead(recipientId) {
    return Notification.updateMany(
      { recipientId, isRead: false },
      { $set: { isRead: true } }
    );
  }

  async deleteById(notificationId) {
    return Notification.findByIdAndDelete(notificationId);
  }

  async deleteAllByRecipient(recipientId) {
    return Notification.deleteMany({ recipientId });
  }

  async deleteMany(filter) {
    return Notification.deleteMany(filter);
  }

  async deleteByPost(postId) {
    return Notification.deleteMany({ postId });
  }

  async deleteByPostIds(postIds) {
    if (!postIds || postIds.length === 0) return null;
    return Notification.deleteMany({ postId: { $in: postIds } });
  }

  async deleteByUser(userId) {
    return Notification.deleteMany({
      $or: [{ recipientId: userId }, { senderId: userId }]
    });
  }
}

export default NotificationRepository;
