import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";

process.env.JWT_SECRET = "test-jwt-secret-key-for-snapspace";
process.env.NODE_ENV = "test";

const { default: FollowService } = await import("../src/services/FollowService.js");
const { default: FollowController } = await import("../src/controllers/FollowController.js");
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
  followUserParamValidator,
  followListValidator
} = await import("../src/validators/followValidator.js");
const { default: generateToken } = await import("../src/utils/generateToken.js");

const PRINCE_ID = "507f1f77bcf86cd799439011";
const ANANYA_ID = "507f1f77bcf86cd799439012";
const RAHUL_ID = "507f1f77bcf86cd799439013";

describe("Follow API & Enrichment (Part 3)", () => {
  let follows;
  let notificationService;
  let testApp;
  let princeCookie;
  let userRepository;
  let followRepository;
  let postRepository;

  beforeEach(() => {
    follows = [];
    const users = new Map([
      [PRINCE_ID, { _id: PRINCE_ID, username: "prince.k", fullName: "Prince Kumar", profileImage: "" }],
      [ANANYA_ID, { _id: ANANYA_ID, username: "ananya.sharma", fullName: "Ananya Sharma", profileImage: "" }],
      [RAHUL_ID, { _id: RAHUL_ID, username: "rahul.verma", fullName: "Rahul Verma", profileImage: "" }]
    ]);

    const posts = [
      { _id: "607f1f77bcf86cd799439001", userId: users.get(PRINCE_ID), caption: "Mine" },
      { _id: "607f1f77bcf86cd799439002", userId: users.get(ANANYA_ID), caption: "Ananya post" },
      { _id: "607f1f77bcf86cd799439003", userId: users.get(RAHUL_ID), caption: "Rahul post" }
    ];

    userRepository = {
      findById: jest.fn(async (id) => (users.has(id) ? { ...users.get(id) } : null)),
      findSuggestions: jest.fn(async ({ excludeUserIds = [], limit = 5 }) => {
        const excludeSet = new Set(excludeUserIds);
        return Array.from(users.values())
          .filter((u) => !excludeSet.has(u._id))
          .slice(0, limit);
      })
    };

    postRepository = {
      countByUser: jest.fn(async (userId) => posts.filter((p) => p.userId._id === userId).length),
      findFeed: jest.fn(async (authorIds) => {
        const idSet = new Set(authorIds);
        const matched = posts.filter((p) => idSet.has(p.userId._id));
        return { posts: matched, total: matched.length };
      })
    };

    followRepository = {
      findOne: jest.fn(async ({ followerId, followingId }) =>
        follows.find((f) => f.followerId === followerId && f.followingId === followingId) || null
      ),
      create: jest.fn(async ({ followerId, followingId }) => {
        const record = { followerId, followingId };
        follows.push(record);
        return record;
      }),
      delete: jest.fn(async ({ followerId, followingId }) => {
        const idx = follows.findIndex((f) => f.followerId === followerId && f.followingId === followingId);
        if (idx === -1) return null;
        return follows.splice(idx, 1)[0];
      }),
      getFollowingIds: jest.fn(async (followerId) =>
        follows.filter((f) => f.followerId === followerId).map((f) => f.followingId)
      ),
      countFollowers: jest.fn(async (userId) =>
        follows.filter((f) => f.followingId === userId).length
      ),
      countFollowing: jest.fn(async (userId) =>
        follows.filter((f) => f.followerId === userId).length
      ),
      findFollowers: jest.fn(async (userId) => {
        const list = follows
          .filter((f) => f.followingId === userId)
          .map((f) => users.get(f.followerId));
        return { users: list, total: list.length };
      }),
      findFollowing: jest.fn(async (userId) => {
        const list = follows
          .filter((f) => f.followerId === userId)
          .map((f) => users.get(f.followingId));
        return { users: list, total: list.length };
      }),
      getFollowStatusSet: jest.fn(async (followerId, targetIds) => {
        return new Set(
          follows
            .filter((f) => f.followerId === followerId && targetIds.includes(f.followingId))
            .map((f) => f.followingId)
        );
      })
    };

    notificationService = {
      createNotification: jest.fn(async () => ({})),
      removeNotification: jest.fn(async () => ({}))
    };

    const followService = new FollowService(followRepository, userRepository, notificationService);
    const followController = new FollowController(followService);
    const authMiddleware = createAuthMiddleware(userRepository);

    testApp = express();
    testApp.use(express.json());
    testApp.use(cookieParser());
    testApp.post("/api/users/:id/follow", authMiddleware, followUserParamValidator, validationMiddleware, followController.followUser);
    testApp.delete("/api/users/:id/follow", authMiddleware, followUserParamValidator, validationMiddleware, followController.unfollowUser);
    testApp.get("/api/users/:id/followers", authMiddleware, followListValidator, validationMiddleware, followController.getFollowers);
    testApp.get("/api/users/:id/following", authMiddleware, followListValidator, validationMiddleware, followController.getFollowing);
    testApp.get("/api/users/:id/follow-status", authMiddleware, followUserParamValidator, validationMiddleware, followController.getFollowStatus);
    testApp.use(notFoundHandler);
    testApp.use(errorMiddleware);

    princeCookie = `token=${generateToken(PRINCE_ID)}`;
  });

  it("prevents following yourself and prevents duplicate follows", async () => {
    const selfFollow = await request(testApp)
      .post(`/api/users/${PRINCE_ID}/follow`)
      .set("Cookie", princeCookie);
    expect(selfFollow.status).toBe(400);

    const ok = await request(testApp)
      .post(`/api/users/${ANANYA_ID}/follow`)
      .set("Cookie", princeCookie);
    expect(ok.status).toBe(201);
    expect(ok.body.data).toEqual({
      isFollowing: true,
      followersCount: 1,
      followingCount: 1
    });
    expect(notificationService.createNotification).toHaveBeenCalledWith({
      recipientId: ANANYA_ID,
      senderId: PRINCE_ID,
      type: "follow"
    });

    const dup = await request(testApp)
      .post(`/api/users/${ANANYA_ID}/follow`)
      .set("Cookie", princeCookie);
    expect(dup.status).toBe(409);
  });

  it("unfollows user, removes notification, and checks follow status & lists", async () => {
    await request(testApp).post(`/api/users/${ANANYA_ID}/follow`).set("Cookie", princeCookie);

    const status = await request(testApp)
      .get(`/api/users/${ANANYA_ID}/follow-status`)
      .set("Cookie", princeCookie);
    expect(status.status).toBe(200);
    expect(status.body.data).toEqual({ isFollowing: true });

    const followers = await request(testApp)
      .get(`/api/users/${ANANYA_ID}/followers`)
      .set("Cookie", princeCookie);
    expect(followers.body.data.users).toHaveLength(1);
    expect(followers.body.data.users[0].username).toBe("prince.k");

    const following = await request(testApp)
      .get(`/api/users/${PRINCE_ID}/following`)
      .set("Cookie", princeCookie);
    expect(following.body.data.users).toHaveLength(1);
    expect(following.body.data.users[0].isFollowing).toBe(true);

    const unfollow = await request(testApp)
      .delete(`/api/users/${ANANYA_ID}/follow`)
      .set("Cookie", princeCookie);
    expect(unfollow.status).toBe(200);
    expect(unfollow.body.data).toEqual({
      isFollowing: false,
      followersCount: 0,
      followingCount: 0
    });
    expect(notificationService.removeNotification).toHaveBeenCalled();
  });

  it("enriches home feed with followed users, profiles with counts, and suggestions", async () => {
    await request(testApp).post(`/api/users/${ANANYA_ID}/follow`).set("Cookie", princeCookie);

    const likeRepository = {
      getStatsByPostIds: jest.fn(async (ids) => {
        const m = new Map();
        for (const id of ids) {
          m.set(id, { likeCount: 2, isLiked: true, likedByPreview: "ananya.sharma" });
        }
        return m;
      })
    };
    const savedPostRepository = {
      getSavedPostIds: jest.fn(async () => new Set(["607f1f77bcf86cd799439002"]))
    };
    const commentRepository = {
      getCountsByPostIds: jest.fn(async (ids) => {
        const m = new Map();
        for (const id of ids) m.set(id, 3);
        return m;
      })
    };

    const postService = new PostService(postRepository, userRepository, undefined, {
      followRepository,
      likeRepository,
      savedPostRepository,
      commentRepository
    });

    const feed = await postService.getHomeFeed(PRINCE_ID, { page: 1, limit: 10 });
    expect(feed.posts).toHaveLength(2); // own + ananya (not rahul)
    const ananyaPost = feed.posts.find((p) => p._id === "607f1f77bcf86cd799439002");
    expect(ananyaPost.likeCount).toBe(2);
    expect(ananyaPost.commentCount).toBe(3);
    expect(ananyaPost.isLiked).toBe(true);
    expect(ananyaPost.isSaved).toBe(true);
    expect(ananyaPost.likedByPreview).toBe("ananya.sharma");

    const userService = new UserService(userRepository, undefined, {
      postRepository,
      followRepository
    });

    const profile = await userService.getProfileById(ANANYA_ID, PRINCE_ID);
    expect(profile.postsCount).toBe(1);
    expect(profile.followersCount).toBe(1);
    expect(profile.followingCount).toBe(0);
    expect(profile.isFollowing).toBe(true);

    const suggestions = await userService.getSuggestions(PRINCE_ID, { limit: 5 });
    expect(suggestions.users).toHaveLength(1);
    expect(suggestions.users[0].username).toBe("rahul.verma");
  });
});
