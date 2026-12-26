import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";

process.env.JWT_SECRET = "test-jwt-secret-key-for-snapspace";
process.env.NODE_ENV = "test";

const { default: NotificationService } = await import("../src/services/NotificationService.js");
const { default: NotificationController } = await import(
  "../src/controllers/NotificationController.js"
);
const { default: PostService } = await import("../src/services/PostService.js");
const { default: UserService } = await import("../src/services/UserService.js");
const { createAuthMiddleware } = await import("../src/middleware/authMiddleware.js");
const { default: validationMiddleware } = await import(
  "../src/middleware/validationMiddleware.js"
);
const { default: errorMiddleware, notFoundHandler } = await import(
  "../src/middleware/errorMiddleware.js"
);
const {
  validateObjectIdParam,
  validatePaginationQuery
} = await import("../src/validators/commonValidator.js");
const { default: generateToken } = await import("../src/utils/generateToken.js");

const PRINCE_ID = "507f1f77bcf86cd799439011";
const ANANYA_ID = "507f1f77bcf86cd799439012";
const POST_ID = "607f1f77bcf86cd799439001";

describe("Notification API & Cascades (Part 4)", () => {
  let notifications;
  let seq;
  let notificationService;
  let testApp;
  let princeCookie;
  let ananyaCookie;

  beforeEach(() => {
    seq = 1;
    notifications = [];

    const users = new Map([
      [PRINCE_ID, { _id: PRINCE_ID, username: "prince.k", fullName: "Prince Kumar" }],
      [ANANYA_ID, { _id: ANANYA_ID, username: "ananya.sharma", fullName: "Ananya Sharma" }]
    ]);

    const userRepository = {
      findById: jest.fn(async (id) => (users.has(id) ? { ...users.get(id) } : null))
    };

    const notificationRepository = {
      findOne: jest.fn(async (filter) => {
        return (
          notifications.find((n) =>
            Object.entries(filter).every(([k, v]) => String(n[k]) === String(v))
          ) || null
        );
      }),
      findById: jest.fn(async (id) => notifications.find((n) => n._id === id) || null),
      create: jest.fn(async (data) => {
        const record = {
          _id: `907f1f77bcf86cd7994390${String(seq++).padStart(2, "0")}`,
          ...data,
          createdAt: new Date()
        };
        notifications.push(record);
        return record;
      }),
      findByRecipient: jest.fn(async (recipientId, { page = 1, limit = 20 }) => {
        const matched = notifications
          .filter((n) => n.recipientId === recipientId)
          .sort((a, b) => b.createdAt - a.createdAt);
        const skip = (page - 1) * limit;
        return { notifications: matched.slice(skip, skip + limit), total: matched.length };
      }),
      countUnread: jest.fn(async (recipientId) =>
        notifications.filter((n) => n.recipientId === recipientId && !n.isRead).length
      ),
      markAsRead: jest.fn(async (id) => {
        const found = notifications.find((n) => n._id === id);
        if (!found) return null;
        found.isRead = true;
        return { ...found };
      }),
      markAllAsRead: jest.fn(async (recipientId) => {
        let modifiedCount = 0;
        for (const n of notifications) {
          if (n.recipientId === recipientId && !n.isRead) {
            n.isRead = true;
            modifiedCount += 1;
          }
        }
        return { modifiedCount };
      }),
      deleteById: jest.fn(async (id) => {
        const idx = notifications.findIndex((n) => n._id === id);
        if (idx === -1) return null;
        return notifications.splice(idx, 1)[0];
      }),
      deleteAllByRecipient: jest.fn(async (recipientId) => {
        const before = notifications.length;
        notifications = notifications.filter((n) => n.recipientId !== recipientId);
        return { deletedCount: before - notifications.length };
      }),
      deleteMany: jest.fn(async (filter) => {
        const before = notifications.length;
        notifications = notifications.filter(
          (n) => !Object.entries(filter).every(([k, v]) => String(n[k]) === String(v))
        );
        return { deletedCount: before - notifications.length };
      })
    };

    notificationService = new NotificationService(notificationRepository);
    const notificationController = new NotificationController(notificationService);
    const authMiddleware = createAuthMiddleware(userRepository);

    testApp = express();
    testApp.use(express.json());
    testApp.use(cookieParser());
    testApp.get("/api/notifications", authMiddleware, validatePaginationQuery, validationMiddleware, notificationController.getNotifications);
    testApp.patch("/api/notifications/read-all", authMiddleware, notificationController.markAllAsRead);
    testApp.patch("/api/notifications/:id/read", authMiddleware, validateObjectIdParam("id"), validationMiddleware, notificationController.markAsRead);
    testApp.delete("/api/notifications", authMiddleware, notificationController.deleteAllNotifications);
    testApp.delete("/api/notifications/:id", authMiddleware, validateObjectIdParam("id"), validationMiddleware, notificationController.deleteNotification);
    testApp.use(notFoundHandler);
    testApp.use(errorMiddleware);

    princeCookie = `token=${generateToken(PRINCE_ID)}`;
    ananyaCookie = `token=${generateToken(ANANYA_ID)}`;
  });

  it("skips self-notifications and deduplicates repeated likes/follows", async () => {
    const selfNotif = await notificationService.createNotification({
      recipientId: PRINCE_ID,
      senderId: PRINCE_ID,
      type: "like",
      postId: POST_ID
    });
    expect(selfNotif).toBeNull();
    expect(notifications).toHaveLength(0);

    await notificationService.createNotification({
      recipientId: PRINCE_ID,
      senderId: ANANYA_ID,
      type: "like",
      postId: POST_ID
    });
    await notificationService.createNotification({
      recipientId: PRINCE_ID,
      senderId: ANANYA_ID,
      type: "like",
      postId: POST_ID
    });
    expect(notifications).toHaveLength(1);
    expect(notifications[0].message).toBe("liked your post");
  });

  it("lists notifications with unreadCount, enforces ownership on markAsRead, and marks all read", async () => {
    const n1 = await notificationService.createNotification({
      recipientId: PRINCE_ID,
      senderId: ANANYA_ID,
      type: "follow"
    });
    await notificationService.createNotification({
      recipientId: PRINCE_ID,
      senderId: ANANYA_ID,
      type: "like",
      postId: POST_ID
    });

    const list = await request(testApp)
      .get("/api/notifications?page=1&limit=10")
      .set("Cookie", princeCookie);
    expect(list.status).toBe(200);
    expect(list.body.data.notifications).toHaveLength(2);
    expect(list.body.data.unreadCount).toBe(2);

    const forbidden = await request(testApp)
      .patch(`/api/notifications/${n1._id}/read`)
      .set("Cookie", ananyaCookie);
    expect(forbidden.status).toBe(403);

    const markOne = await request(testApp)
      .patch(`/api/notifications/${n1._id}/read`)
      .set("Cookie", princeCookie);
    expect(markOne.status).toBe(200);
    expect(markOne.body.data.notification.isRead).toBe(true);

    const markAll = await request(testApp)
      .patch("/api/notifications/read-all")
      .set("Cookie", princeCookie);
    expect(markAll.status).toBe(200);
    expect(markAll.body.data.modifiedCount).toBe(1);
    expect(markAll.body.data.unreadCount).toBe(0);
  });

  it("removes matching notification when triggered on unlike/unfollow", async () => {
    await notificationService.createNotification({
      recipientId: PRINCE_ID,
      senderId: ANANYA_ID,
      type: "follow"
    });
    expect(notifications).toHaveLength(1);

    await notificationService.removeNotification({
      recipientId: PRINCE_ID,
      senderId: ANANYA_ID,
      type: "follow"
    });
    expect(notifications).toHaveLength(0);
  });

  it("deletes a single notification (owner only) and deletes all for current user", async () => {
    const n1 = await notificationService.createNotification({
      recipientId: PRINCE_ID,
      senderId: ANANYA_ID,
      type: "follow"
    });
    await notificationService.createNotification({
      recipientId: PRINCE_ID,
      senderId: ANANYA_ID,
      type: "like",
      postId: POST_ID
    });
    await notificationService.createNotification({
      recipientId: ANANYA_ID,
      senderId: PRINCE_ID,
      type: "follow"
    });

    const forbidden = await request(testApp)
      .delete(`/api/notifications/${n1._id}`)
      .set("Cookie", ananyaCookie);
    expect(forbidden.status).toBe(403);

    const delOne = await request(testApp)
      .delete(`/api/notifications/${n1._id}`)
      .set("Cookie", princeCookie);
    expect(delOne.status).toBe(200);
    expect(delOne.body.data.unreadCount).toBe(1);

    const missing = await request(testApp)
      .delete(`/api/notifications/${n1._id}`)
      .set("Cookie", princeCookie);
    expect(missing.status).toBe(404);

    const delAll = await request(testApp)
      .delete("/api/notifications")
      .set("Cookie", princeCookie);
    expect(delAll.status).toBe(200);
    expect(delAll.body.data).toEqual({ deletedCount: 1, unreadCount: 0 });
    // Ananya's notification remains untouched
    expect(notifications).toHaveLength(1);
    expect(notifications[0].recipientId).toBe(ANANYA_ID);
  });

  it("cascades delete across all relations and Cloudinary assets for Post and Account deletion", async () => {
    const mediaService = {
      uploadImage: jest.fn(),
      deleteImage: jest.fn(async () => ({ result: "ok" }))
    };

    const likeRepo = { deleteByPost: jest.fn(async () => {}), deleteByPostIds: jest.fn(async () => {}), deleteByUser: jest.fn(async () => {}) };
    const savedRepo = { deleteByPost: jest.fn(async () => {}), deleteByPostIds: jest.fn(async () => {}), deleteByUser: jest.fn(async () => {}) };
    const commentRepo = { deleteByPost: jest.fn(async () => {}), deleteByPostIds: jest.fn(async () => {}), deleteByUser: jest.fn(async () => {}) };
    const followRepo = { deleteByUser: jest.fn(async () => {}) };
    const storyRepo = {
      findAllByUser: jest.fn(async () => [{ _id: "s1", imagePublicId: "snapspace/stories/s1" }]),
      deleteByUser: jest.fn(async () => {})
    };
    const notifRepo = { deleteByPost: jest.fn(async () => {}), deleteByPostIds: jest.fn(async () => {}), deleteByUser: jest.fn(async () => {}) };
    const postRepo = {
      findById: jest.fn(async () => ({ _id: POST_ID, userId: PRINCE_ID, imagePublicId: "snapspace/posts/p1" })),
      deleteById: jest.fn(async () => {}),
      findAllByUser: jest.fn(async () => [{ _id: POST_ID, imagePublicId: "snapspace/posts/p1" }]),
      deleteByUser: jest.fn(async () => {})
    };
    const userRepo = {
      findById: jest.fn(async () => ({ _id: PRINCE_ID, profileImagePublicId: "snapspace/profiles/u1" })),
      deleteById: jest.fn(async () => {})
    };

    // Post cascade
    const postService = new PostService(postRepo, userRepo, mediaService, {
      likeRepository: likeRepo,
      savedPostRepository: savedRepo,
      commentRepository: commentRepo,
      notificationRepository: notifRepo
    });
    await postService.deletePost(POST_ID, PRINCE_ID);
    expect(likeRepo.deleteByPost).toHaveBeenCalledWith(POST_ID);
    expect(savedRepo.deleteByPost).toHaveBeenCalledWith(POST_ID);
    expect(commentRepo.deleteByPost).toHaveBeenCalledWith(POST_ID);
    expect(notifRepo.deleteByPost).toHaveBeenCalledWith(POST_ID);
    expect(postRepo.deleteById).toHaveBeenCalledWith(POST_ID);
    expect(mediaService.deleteImage).toHaveBeenCalledWith("snapspace/posts/p1");

    // Account cascade
    mediaService.deleteImage.mockClear();
    const userService = new UserService(userRepo, mediaService, {
      postRepository: postRepo,
      followRepository: followRepo,
      likeRepository: likeRepo,
      savedPostRepository: savedRepo,
      commentRepository: commentRepo,
      storyRepository: storyRepo,
      notificationRepository: notifRepo
    });
    await userService.deleteAccount(PRINCE_ID);
    expect(likeRepo.deleteByPostIds).toHaveBeenCalledWith([POST_ID]);
    expect(savedRepo.deleteByPostIds).toHaveBeenCalledWith([POST_ID]);
    expect(commentRepo.deleteByPostIds).toHaveBeenCalledWith([POST_ID]);
    expect(notifRepo.deleteByPostIds).toHaveBeenCalledWith([POST_ID]);
    expect(likeRepo.deleteByUser).toHaveBeenCalledWith(PRINCE_ID);
    expect(savedRepo.deleteByUser).toHaveBeenCalledWith(PRINCE_ID);
    expect(commentRepo.deleteByUser).toHaveBeenCalledWith(PRINCE_ID);
    expect(followRepo.deleteByUser).toHaveBeenCalledWith(PRINCE_ID);
    expect(notifRepo.deleteByUser).toHaveBeenCalledWith(PRINCE_ID);
    expect(storyRepo.deleteByUser).toHaveBeenCalledWith(PRINCE_ID);
    expect(postRepo.deleteByUser).toHaveBeenCalledWith(PRINCE_ID);
    expect(userRepo.deleteById).toHaveBeenCalledWith(PRINCE_ID);
    expect(mediaService.deleteImage).toHaveBeenCalledWith("snapspace/profiles/u1");
    expect(mediaService.deleteImage).toHaveBeenCalledWith("snapspace/posts/p1");
    expect(mediaService.deleteImage).toHaveBeenCalledWith("snapspace/stories/s1");
  });
});
