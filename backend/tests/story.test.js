import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";

process.env.JWT_SECRET = "test-jwt-secret-key-for-snapspace";
process.env.NODE_ENV = "test";

const { default: StoryService } = await import("../src/services/StoryService.js");
const { default: StoryController } = await import("../src/controllers/StoryController.js");
const { createAuthMiddleware } = await import("../src/middleware/authMiddleware.js");
const { uploadSingleImage, validateImageContent } = await import(
  "../src/middleware/uploadMiddleware.js"
);
const { default: validationMiddleware } = await import(
  "../src/middleware/validationMiddleware.js"
);
const { default: errorMiddleware, notFoundHandler } = await import(
  "../src/middleware/errorMiddleware.js"
);
const { validateObjectIdParam } = await import("../src/validators/commonValidator.js");
const { default: generateToken } = await import("../src/utils/generateToken.js");

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

const PRINCE_ID = "507f1f77bcf86cd799439011";
const ANANYA_ID = "507f1f77bcf86cd799439012";
const STRANGER_ID = "507f1f77bcf86cd799439013";

describe("Story API (Part 4)", () => {
  let stories;
  let seq;
  let mediaService;
  let testApp;
  let princeCookie;
  let ananyaCookie;

  beforeEach(() => {
    seq = 1;
    const users = new Map([
      [PRINCE_ID, { _id: PRINCE_ID, username: "prince.k", fullName: "Prince Kumar", profileImage: "" }],
      [ANANYA_ID, { _id: ANANYA_ID, username: "ananya.sharma", fullName: "Ananya Sharma", profileImage: "" }],
      [STRANGER_ID, { _id: STRANGER_ID, username: "stranger", fullName: "Stranger", profileImage: "" }]
    ]);

    const future = new Date(Date.now() + 12 * 60 * 60 * 1000);
    const past = new Date(Date.now() - 60 * 60 * 1000);

    stories = new Map([
      [
        "807f1f77bcf86cd799439001",
        {
          _id: "807f1f77bcf86cd799439001",
          userId: ANANYA_ID,
          image: "https://res.cloudinary.com/demo/s1.png",
          imagePublicId: "snapspace/stories/s1",
          createdAt: new Date(),
          expiresAt: future
        }
      ],
      [
        "807f1f77bcf86cd799439002",
        {
          _id: "807f1f77bcf86cd799439002",
          userId: ANANYA_ID,
          image: "https://res.cloudinary.com/demo/expired.png",
          imagePublicId: "snapspace/stories/expired",
          createdAt: past,
          expiresAt: past
        }
      ],
      [
        "807f1f77bcf86cd799439003",
        {
          _id: "807f1f77bcf86cd799439003",
          userId: STRANGER_ID,
          image: "https://res.cloudinary.com/demo/stranger.png",
          imagePublicId: "snapspace/stories/stranger",
          createdAt: new Date(),
          expiresAt: future
        }
      ]
    ]);

    const populate = (s) => ({ ...s, userId: users.get(s.userId) });

    const userRepository = {
      findById: jest.fn(async (id) => (users.has(id) ? { ...users.get(id) } : null))
    };

    const followRepository = {
      getFollowingIds: jest.fn(async (userId) => (userId === PRINCE_ID ? [ANANYA_ID] : []))
    };

    const storyRepository = {
      create: jest.fn(async (data) => {
        const id = `807f1f77bcf86cd7994391${String(seq++).padStart(2, "0")}`;
        const record = {
          _id: id,
          ...data,
          createdAt: new Date(),
          expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        };
        stories.set(id, record);
        return populate(record);
      }),
      findById: jest.fn(async (id) => (stories.has(id) ? { ...stories.get(id) } : null)),
      findActiveByAuthors: jest.fn(async (authorIds) => {
        const idSet = new Set(authorIds);
        const now = new Date();
        return Array.from(stories.values())
          .filter((s) => idSet.has(s.userId) && s.expiresAt > now)
          .sort((a, b) => b.createdAt - a.createdAt)
          .map(populate);
      }),
      deleteById: jest.fn(async (id) => {
        const existing = stories.get(id) || null;
        stories.delete(id);
        return existing;
      })
    };

    mediaService = {
      uploadImage: jest.fn(async () => ({
        url: "https://res.cloudinary.com/demo/new-story.png",
        publicId: "snapspace/stories/new-story"
      })),
      deleteImage: jest.fn(async () => ({ result: "ok" }))
    };

    const storyService = new StoryService(storyRepository, followRepository, mediaService);
    const storyController = new StoryController(storyService);
    const authMiddleware = createAuthMiddleware(userRepository);

    testApp = express();
    testApp.use(express.json());
    testApp.use(cookieParser());
    testApp.post("/api/stories", authMiddleware, uploadSingleImage, validateImageContent, storyController.createStory);
    testApp.get("/api/stories/feed", authMiddleware, storyController.getStoriesFeed);
    testApp.delete("/api/stories/:id", authMiddleware, validateObjectIdParam("id"), validationMiddleware, storyController.deleteStory);
    testApp.use(notFoundHandler);
    testApp.use(errorMiddleware);

    princeCookie = `token=${generateToken(PRINCE_ID)}`;
    ananyaCookie = `token=${generateToken(ANANYA_ID)}`;
  });

  it("creates a story with valid PNG and rejects missing or spoofed image", async () => {
    const missing = await request(testApp).post("/api/stories").set("Cookie", princeCookie);
    expect(missing.status).toBe(400);

    const fake = await request(testApp)
      .post("/api/stories")
      .set("Cookie", princeCookie)
      .attach("image", Buffer.from("plain text"), { filename: "fake.png", contentType: "image/png" });
    expect(fake.status).toBe(400);
    expect(mediaService.uploadImage).not.toHaveBeenCalled();

    const ok = await request(testApp)
      .post("/api/stories")
      .set("Cookie", princeCookie)
      .attach("image", TINY_PNG, { filename: "story.png", contentType: "image/png" });
    expect(ok.status).toBe(201);
    expect(ok.body.data.story.image).toBe("https://res.cloudinary.com/demo/new-story.png");
    expect(mediaService.uploadImage).toHaveBeenCalledWith(expect.any(Buffer), "snapspace/stories");
  });

  it("returns only active stories from self + followed users grouped by author", async () => {
    await request(testApp)
      .post("/api/stories")
      .set("Cookie", princeCookie)
      .attach("image", TINY_PNG, { filename: "mine.png", contentType: "image/png" });

    const feed = await request(testApp).get("/api/stories/feed").set("Cookie", princeCookie);
    expect(feed.status).toBe(200);
    expect(feed.body.data.stories).toHaveLength(2); // prince active + ananya active (expired & stranger excluded)
    expect(feed.body.data.groups).toHaveLength(2);
    expect(feed.body.data.stories.some((s) => s._id === "807f1f77bcf86cd799439002")).toBe(false);
    expect(feed.body.data.stories.some((s) => s._id === "807f1f77bcf86cd799439003")).toBe(false);
  });

  it("deletes own story with Cloudinary cleanup and blocks deleting others' story", async () => {
    const blocked = await request(testApp)
      .delete("/api/stories/807f1f77bcf86cd799439001")
      .set("Cookie", princeCookie);
    expect(blocked.status).toBe(403);
    expect(mediaService.deleteImage).not.toHaveBeenCalled();

    const ok = await request(testApp)
      .delete("/api/stories/807f1f77bcf86cd799439001")
      .set("Cookie", ananyaCookie);
    expect(ok.status).toBe(200);
    expect(stories.has("807f1f77bcf86cd799439001")).toBe(false);
    expect(mediaService.deleteImage).toHaveBeenCalledWith("snapspace/stories/s1");
  });
});
