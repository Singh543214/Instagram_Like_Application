import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";

process.env.JWT_SECRET = "test-jwt-secret-key-for-snapspace";
process.env.NODE_ENV = "test";

const { default: SavedPostService } = await import("../src/services/SavedPostService.js");
const { default: SavedPostController } = await import("../src/controllers/SavedPostController.js");
const { default: UserService } = await import("../src/services/UserService.js");
const { createAuthMiddleware } = await import("../src/middleware/authMiddleware.js");
const { default: validationMiddleware } = await import(
  "../src/middleware/validationMiddleware.js"
);
const { default: errorMiddleware, notFoundHandler } = await import(
  "../src/middleware/errorMiddleware.js"
);
const { validateObjectIdParam } = await import("../src/validators/commonValidator.js");
const { default: generateToken } = await import("../src/utils/generateToken.js");

const PRINCE_ID = "507f1f77bcf86cd799439011";
const POST_ID = "607f1f77bcf86cd799439001";

describe("SavedPost API (Part 3)", () => {
  let savedRecords;
  let testApp;
  let princeCookie;
  let savedPostRepository;
  let postRepository;

  beforeEach(() => {
    savedRecords = [];
    const users = new Map([
      [PRINCE_ID, { _id: PRINCE_ID, username: "prince.k", fullName: "Prince Kumar" }]
    ]);
    const posts = new Map([
      [POST_ID, { _id: POST_ID, userId: PRINCE_ID, caption: "Saved item", image: "https://example.com/a.png" }]
    ]);

    const userRepository = {
      findById: jest.fn(async (id) => (users.has(id) ? { ...users.get(id) } : null))
    };

    postRepository = {
      findById: jest.fn(async (id) => (posts.has(id) ? { ...posts.get(id) } : null))
    };

    savedPostRepository = {
      findOne: jest.fn(async ({ userId, postId }) =>
        savedRecords.find((r) => r.userId === userId && r.postId === postId) || null
      ),
      create: jest.fn(async ({ userId, postId }) => {
        const record = { userId, postId };
        savedRecords.push(record);
        return record;
      }),
      delete: jest.fn(async ({ userId, postId }) => {
        const idx = savedRecords.findIndex((r) => r.userId === userId && r.postId === postId);
        if (idx === -1) return null;
        return savedRecords.splice(idx, 1)[0];
      }),
      findSavedPostsByUser: jest.fn(async (userId) => {
        const list = savedRecords
          .filter((r) => r.userId === userId)
          .map((r) => posts.get(r.postId));
        return { posts: list, total: list.length };
      }),
      getSavedPostIds: jest.fn(async (postIds, userId) => {
        return new Set(
          savedRecords
            .filter((r) => r.userId === userId && postIds.includes(r.postId))
            .map((r) => r.postId)
        );
      })
    };

    const savedPostService = new SavedPostService(savedPostRepository, postRepository);
    const savedPostController = new SavedPostController(savedPostService);
    const authMiddleware = createAuthMiddleware(userRepository);

    testApp = express();
    testApp.use(express.json());
    testApp.use(cookieParser());
    testApp.post("/api/posts/:id/save", authMiddleware, validateObjectIdParam("id"), validationMiddleware, savedPostController.savePost);
    testApp.delete("/api/posts/:id/save", authMiddleware, validateObjectIdParam("id"), validationMiddleware, savedPostController.unsavePost);
    testApp.use(notFoundHandler);
    testApp.use(errorMiddleware);

    princeCookie = `token=${generateToken(PRINCE_ID)}`;
  });

  it("saves a post, blocks duplicate save with 409, and removes bookmark", async () => {
    const save = await request(testApp)
      .post(`/api/posts/${POST_ID}/save`)
      .set("Cookie", princeCookie);
    expect(save.status).toBe(201);
    expect(save.body.data).toEqual({ isSaved: true });

    const dup = await request(testApp)
      .post(`/api/posts/${POST_ID}/save`)
      .set("Cookie", princeCookie);
    expect(dup.status).toBe(409);

    const userService = new UserService({ findById: jest.fn() }, undefined, {
      savedPostRepository
    });
    const savedList = await userService.getSavedPosts(PRINCE_ID, { page: 1, limit: 12 });
    expect(savedList.posts).toHaveLength(1);
    expect(savedList.posts[0].isSaved).toBe(true);

    const unsave = await request(testApp)
      .delete(`/api/posts/${POST_ID}/save`)
      .set("Cookie", princeCookie);
    expect(unsave.status).toBe(200);
    expect(unsave.body.data).toEqual({ isSaved: false });

    const missing = await request(testApp)
      .delete(`/api/posts/${POST_ID}/save`)
      .set("Cookie", princeCookie);
    expect(missing.status).toBe(404);
  });

  it("returns 404 when saving a nonexistent post", async () => {
    const res = await request(testApp)
      .post("/api/posts/607f1f77bcf86cd799439999/save")
      .set("Cookie", princeCookie);
    expect(res.status).toBe(404);
  });
});
