import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";

process.env.JWT_SECRET = "test-jwt-secret-key-for-snapspace";
process.env.NODE_ENV = "test";

const { default: LikeService } = await import("../src/services/LikeService.js");
const { default: LikeController } = await import("../src/controllers/LikeController.js");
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

const createStores = () => {
  const users = new Map([
    [PRINCE_ID, { _id: PRINCE_ID, username: "prince.k", fullName: "Prince Kumar", profileImage: "" }],
    [ANANYA_ID, { _id: ANANYA_ID, username: "ananya.sharma", fullName: "Ananya Sharma", profileImage: "" }]
  ]);

  const posts = new Map([
    [POST_ID, { _id: POST_ID, userId: ANANYA_ID, caption: "Hello" }]
  ]);

  const likes = [];

  const userRepository = {
    findById: jest.fn(async (id) => (users.has(id) ? { ...users.get(id) } : null))
  };

  const postRepository = {
    findById: jest.fn(async (id) => (posts.has(id) ? { ...posts.get(id) } : null))
  };

  const likeRepository = {
    findOne: jest.fn(async ({ postId, userId }) =>
      likes.find((l) => l.postId === postId && l.userId === userId) || null
    ),
    create: jest.fn(async ({ postId, userId }) => {
      const record = { postId, userId, createdAt: new Date() };
      likes.push(record);
      return record;
    }),
    delete: jest.fn(async ({ postId, userId }) => {
      const idx = likes.findIndex((l) => l.postId === postId && l.userId === userId);
      if (idx === -1) return null;
      return likes.splice(idx, 1)[0];
    }),
    countByPost: jest.fn(async (postId) => likes.filter((l) => l.postId === postId).length),
    findLatestLiker: jest.fn(async (postId) => {
      const matching = likes.filter((l) => l.postId === postId);
      if (matching.length === 0) return null;
      const latest = matching[matching.length - 1];
      return users.get(latest.userId)?.username || null;
    }),
    findLikersByPost: jest.fn(async (postId, { page = 1, limit = 20 }) => {
      const matching = likes
        .filter((l) => l.postId === postId)
        .map((l) => ({ userId: users.get(l.userId) }));
      const skip = (page - 1) * limit;
      return { likes: matching.slice(skip, skip + limit), total: matching.length };
    })
  };

  const followRepository = {
    getFollowStatusSet: jest.fn(async (_followerId, targetIds) => {
      return new Set(targetIds.filter((id) => id === ANANYA_ID));
    })
  };

  return { userRepository, postRepository, likeRepository, followRepository, likes };
};

describe("Like API (Part 3)", () => {
  let stores;
  let notificationService;
  let testApp;
  let princeCookie;
  let ananyaCookie;

  beforeEach(() => {
    stores = createStores();
    notificationService = {
      createNotification: jest.fn(async () => ({})),
      removeNotification: jest.fn(async () => ({}))
    };

    const likeService = new LikeService(
      stores.likeRepository,
      stores.postRepository,
      notificationService
    );
    const likeController = new LikeController(likeService, stores.followRepository);
    const authMiddleware = createAuthMiddleware(stores.userRepository);

    testApp = express();
    testApp.use(express.json());
    testApp.use(cookieParser());
    testApp.post("/api/posts/:id/like", authMiddleware, validateObjectIdParam("id"), validationMiddleware, likeController.likePost);
    testApp.delete("/api/posts/:id/like", authMiddleware, validateObjectIdParam("id"), validationMiddleware, likeController.unlikePost);
    testApp.get("/api/posts/:id/likes", authMiddleware, validateObjectIdParam("id"), validatePaginationQuery, validationMiddleware, likeController.getPostLikes);
    testApp.use(notFoundHandler);
    testApp.use(errorMiddleware);

    princeCookie = `token=${generateToken(PRINCE_ID)}`;
    ananyaCookie = `token=${generateToken(ANANYA_ID)}`;
  });

  it("likes a post, prevents duplicates, and triggers notification hook for other user", async () => {
    const res = await request(testApp)
      .post(`/api/posts/${POST_ID}/like`)
      .set("Cookie", princeCookie);

    expect(res.status).toBe(201);
    expect(res.body.data).toEqual({
      likeCount: 1,
      isLiked: true,
      likedByPreview: "prince.k"
    });
    expect(notificationService.createNotification).toHaveBeenCalledWith({
      recipientId: ANANYA_ID,
      senderId: PRINCE_ID,
      type: "like",
      postId: POST_ID
    });

    const dup = await request(testApp)
      .post(`/api/posts/${POST_ID}/like`)
      .set("Cookie", princeCookie);
    expect(dup.status).toBe(409);
  });

  it("does not trigger self-notification when author likes own post", async () => {
    const res = await request(testApp)
      .post(`/api/posts/${POST_ID}/like`)
      .set("Cookie", ananyaCookie);

    expect(res.status).toBe(201);
    expect(notificationService.createNotification).not.toHaveBeenCalled();
  });

  it("unlikes a post, cleans notification, and returns 404 when not liked", async () => {
    const missing = await request(testApp)
      .delete(`/api/posts/${POST_ID}/like`)
      .set("Cookie", princeCookie);
    expect(missing.status).toBe(404);

    await request(testApp).post(`/api/posts/${POST_ID}/like`).set("Cookie", princeCookie);

    const unlike = await request(testApp)
      .delete(`/api/posts/${POST_ID}/like`)
      .set("Cookie", princeCookie);
    expect(unlike.status).toBe(200);
    expect(unlike.body.data).toEqual({
      likeCount: 0,
      isLiked: false,
      likedByPreview: null
    });
    expect(notificationService.removeNotification).toHaveBeenCalled();
  });

  it("lists post likers with pagination and follow status", async () => {
    await request(testApp).post(`/api/posts/${POST_ID}/like`).set("Cookie", ananyaCookie);

    const res = await request(testApp)
      .get(`/api/posts/${POST_ID}/likes?page=1&limit=10`)
      .set("Cookie", princeCookie);

    expect(res.status).toBe(200);
    expect(res.body.data.users).toHaveLength(1);
    expect(res.body.data.users[0].username).toBe("ananya.sharma");
    expect(res.body.data.users[0].isFollowing).toBe(true);
    expect(res.body.data.pagination.total).toBe(1);
  });

  it("returns 404 for unknown post", async () => {
    const res = await request(testApp)
      .post("/api/posts/607f1f77bcf86cd799439999/like")
      .set("Cookie", princeCookie);
    expect(res.status).toBe(404);
  });
});
