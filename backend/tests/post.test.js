import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";

process.env.JWT_SECRET = "test-jwt-secret-key-for-snapspace";
process.env.NODE_ENV = "test";

const { default: PostService } = await import("../src/services/PostService.js");
const { default: PostController } = await import("../src/controllers/PostController.js");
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
const {
  validateObjectIdParam,
  validatePaginationQuery
} = await import("../src/validators/commonValidator.js");
const {
  createPostValidator,
  updatePostValidator,
  explorePostsValidator,
  userPostsValidator
} = await import("../src/validators/postValidator.js");
const { default: generateToken } = await import("../src/utils/generateToken.js");

const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

const PRINCE_ID = "507f1f77bcf86cd799439011";
const ANANYA_ID = "507f1f77bcf86cd799439012";

const createSeededStores = () => {
  const users = new Map([
    [
      PRINCE_ID,
      {
        _id: PRINCE_ID,
        fullName: "Prince Kumar",
        username: "prince.k",
        profileImage: ""
      }
    ],
    [
      ANANYA_ID,
      {
        _id: ANANYA_ID,
        fullName: "Ananya Sharma",
        username: "ananya.sharma",
        profileImage: ""
      }
    ]
  ]);

  let seq = 1;
  const posts = new Map([
    [
      "607f1f77bcf86cd799439001",
      {
        _id: "607f1f77bcf86cd799439001",
        userId: PRINCE_ID,
        image: "https://res.cloudinary.com/demo/prince1.png",
        imagePublicId: "snapspace/posts/prince1",
        caption: "Morning coffee in Hyderabad #morning #coffee",
        location: "Hyderabad",
        altText: "Coffee cup on desk",
        tags: ["morning", "coffee"],
        createdAt: new Date("2026-12-22T09:00:00Z")
      }
    ],
    [
      "607f1f77bcf86cd799439002",
      {
        _id: "607f1f77bcf86cd799439002",
        userId: ANANYA_ID,
        image: "https://res.cloudinary.com/demo/ananya1.png",
        imagePublicId: "snapspace/posts/ananya1",
        caption: "Sunset walk #travel #sunset",
        location: "Goa",
        altText: "Beach sunset",
        tags: ["travel", "sunset"],
        createdAt: new Date("2026-12-22T10:00:00Z")
      }
    ],
    [
      "607f1f77bcf86cd799439003",
      {
        _id: "607f1f77bcf86cd799439003",
        userId: ANANYA_ID,
        image: "https://res.cloudinary.com/demo/ananya2.png",
        imagePublicId: "snapspace/posts/ananya2",
        caption: "Minimal desk setup",
        location: "",
        altText: "",
        tags: [],
        createdAt: new Date("2026-12-22T08:00:00Z")
      }
    ]
  ]);

  const populate = (post) => ({
    ...post,
    userId: users.get(post.userId) || post.userId
  });

  const userRepository = {
    findById: jest.fn(async (id) => (users.has(id) ? { ...users.get(id) } : null)),
    search: jest.fn(async (q = "", { page = 1, limit = 20, excludeUserId = null }) => {
      const lower = q.trim().toLowerCase();
      const matched = Array.from(users.values()).filter(
        (u) =>
          u._id !== excludeUserId &&
          (!lower || u.username.includes(lower) || u.fullName.toLowerCase().includes(lower))
      );
      const skip = (page - 1) * limit;
      return { users: matched.slice(skip, skip + limit), total: matched.length };
    })
  };

  const postRepository = {
    create: jest.fn(async (data) => {
      const id = `607f1f77bcf86cd7994391${String(seq++).padStart(2, "0")}`;
      const record = { _id: id, ...data, createdAt: new Date() };
      posts.set(id, record);
      return populate(record);
    }),
    findById: jest.fn(async (id) => (posts.has(id) ? { ...posts.get(id) } : null)),
    findByIdPopulated: jest.fn(async (id) => (posts.has(id) ? populate(posts.get(id)) : null)),
    updateById: jest.fn(async (id, updates) => {
      const existing = posts.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...updates };
      posts.set(id, updated);
      return populate(updated);
    }),
    deleteById: jest.fn(async (id) => {
      const existing = posts.get(id) || null;
      posts.delete(id);
      return existing;
    }),
    findByUser: jest.fn(async (userId, { page = 1, limit = 12 }) => {
      const all = Array.from(posts.values())
        .filter((p) => p.userId === userId)
        .sort((a, b) => b.createdAt - a.createdAt);
      const skip = (page - 1) * limit;
      return { posts: all.slice(skip, skip + limit).map(populate), total: all.length };
    }),
    findFeed: jest.fn(async (authorIds, { page = 1, limit = 10 }) => {
      const idSet = new Set(authorIds);
      const all = Array.from(posts.values())
        .filter((p) => idSet.has(p.userId))
        .sort((a, b) => b.createdAt - a.createdAt);
      const skip = (page - 1) * limit;
      return { posts: all.slice(skip, skip + limit).map(populate), total: all.length };
    }),
    explore: jest.fn(async ({ filter = "for-you", q = "", page = 1, limit = 12 }) => {
      const trimmed = q.trim().toLowerCase();
      const tagQ = trimmed.replace(/^#/, "");
      let all = Array.from(posts.values()).sort((a, b) => b.createdAt - a.createdAt);

      if (filter === "places") {
        all = all.filter((p) =>
          trimmed ? p.location.toLowerCase().includes(trimmed) : p.location !== ""
        );
      } else if (filter === "tags") {
        all = all.filter((p) =>
          tagQ ? p.tags.some((t) => t.includes(tagQ)) : p.tags.length > 0
        );
      } else if (trimmed) {
        all = all.filter(
          (p) =>
            p.caption.toLowerCase().includes(trimmed) ||
            p.location.toLowerCase().includes(trimmed) ||
            p.tags.includes(tagQ)
        );
      }

      const skip = (page - 1) * limit;
      return { posts: all.slice(skip, skip + limit).map(populate), total: all.length };
    })
  };

  return { users, posts, userRepository, postRepository };
};

describe("Post API (Part 2)", () => {
  let stores;
  let mediaService;
  let testApp;
  let princeCookie;

  beforeEach(() => {
    stores = createSeededStores();
    mediaService = {
      uploadImage: jest.fn(async () => ({
        url: "https://res.cloudinary.com/demo/uploaded.png",
        publicId: "snapspace/posts/uploaded"
      })),
      deleteImage: jest.fn(async () => ({ result: "ok" }))
    };

    const postService = new PostService(
      stores.postRepository,
      stores.userRepository,
      mediaService
    );
    const postController = new PostController(postService);
    const authMiddleware = createAuthMiddleware(stores.userRepository);

    testApp = express();
    testApp.use(express.json());
    testApp.use(cookieParser());
    testApp.use("/api/posts", authMiddleware);
    testApp.post(
      "/api/posts",
      uploadSingleImage,
      validateImageContent,
      createPostValidator,
      validationMiddleware,
      postController.createPost
    );
    testApp.get("/api/posts/feed", validatePaginationQuery, validationMiddleware, postController.getHomeFeed);
    testApp.get("/api/posts/explore", explorePostsValidator, validationMiddleware, postController.explorePosts);
    testApp.get("/api/posts/user/:userId", userPostsValidator, validationMiddleware, postController.getUserPosts);
    testApp.get("/api/posts/:id", validateObjectIdParam("id"), validationMiddleware, postController.getPostById);
    testApp.patch("/api/posts/:id", updatePostValidator, validationMiddleware, postController.updatePost);
    testApp.delete("/api/posts/:id", validateObjectIdParam("id"), validationMiddleware, postController.deletePost);
    testApp.use(notFoundHandler);
    testApp.use(errorMiddleware);

    princeCookie = `token=${generateToken(PRINCE_ID)}`;
  });

  it("rejects unauthenticated access with 401", async () => {
    const res = await request(testApp).get("/api/posts/feed");
    expect(res.status).toBe(401);
  });

  it("creates a post, uploads to Cloudinary, and extracts unique hashtags", async () => {
    const res = await request(testApp)
      .post("/api/posts")
      .set("Cookie", princeCookie)
      .field("caption", "Weekend vibes #Travel #weekend #travel")
      .field("location", "Bengaluru")
      .field("altText", "City skyline")
      .attach("image", TINY_PNG, { filename: "post.png", contentType: "image/png" });

    expect(res.status).toBe(201);
    expect(res.body.data.post.image).toBe("https://res.cloudinary.com/demo/uploaded.png");
    expect(res.body.data.post.tags).toEqual(["travel", "weekend"]);
    expect(res.body.data.post.location).toBe("Bengaluru");
    expect(res.body.data.post.altText).toBe("City skyline");
    expect(res.body.data.post.userId.username).toBe("prince.k");
    expect(mediaService.uploadImage).toHaveBeenCalledWith(expect.any(Buffer), "snapspace/posts");
  });

  it("rejects creating a post without image or with spoofed image", async () => {
    const noFile = await request(testApp)
      .post("/api/posts")
      .set("Cookie", princeCookie)
      .field("caption", "No photo");
    expect(noFile.status).toBe(400);

    const fakePng = Buffer.from("not actually a png");
    const spoofed = await request(testApp)
      .post("/api/posts")
      .set("Cookie", princeCookie)
      .attach("image", fakePng, { filename: "fake.png", contentType: "image/png" });
    expect(spoofed.status).toBe(400);
    expect(mediaService.uploadImage).not.toHaveBeenCalled();
  });

  it("rejects caption exceeding 2200 characters with 422", async () => {
    const res = await request(testApp)
      .post("/api/posts")
      .set("Cookie", princeCookie)
      .field("caption", "a".repeat(2201))
      .attach("image", TINY_PNG, { filename: "post.png", contentType: "image/png" });
    expect(res.status).toBe(422);
  });

  it("gets single post by ID and returns 404 when missing", async () => {
    const ok = await request(testApp)
      .get("/api/posts/607f1f77bcf86cd799439001")
      .set("Cookie", princeCookie);
    expect(ok.status).toBe(200);
    expect(ok.body.data.post.location).toBe("Hyderabad");

    const missing = await request(testApp)
      .get("/api/posts/607f1f77bcf86cd799439999")
      .set("Cookie", princeCookie);
    expect(missing.status).toBe(404);
  });

  it("updates own post (re-extracting tags) and blocks updating another user's post", async () => {
    const ok = await request(testApp)
      .patch("/api/posts/607f1f77bcf86cd799439001")
      .set("Cookie", princeCookie)
      .send({ caption: "Updated #fresh #morning", location: "Mumbai" });
    expect(ok.status).toBe(200);
    expect(ok.body.data.post.tags).toEqual(["fresh", "morning"]);
    expect(ok.body.data.post.location).toBe("Mumbai");

    const forbidden = await request(testApp)
      .patch("/api/posts/607f1f77bcf86cd799439002")
      .set("Cookie", princeCookie)
      .send({ caption: "Hijack" });
    expect(forbidden.status).toBe(403);

    const empty = await request(testApp)
      .patch("/api/posts/607f1f77bcf86cd799439001")
      .set("Cookie", princeCookie)
      .send({});
    expect(empty.status).toBe(400);
  });

  it("deletes own post with Cloudinary cleanup and blocks deleting another user's post", async () => {
    const forbidden = await request(testApp)
      .delete("/api/posts/607f1f77bcf86cd799439002")
      .set("Cookie", princeCookie);
    expect(forbidden.status).toBe(403);
    expect(mediaService.deleteImage).not.toHaveBeenCalled();

    const ok = await request(testApp)
      .delete("/api/posts/607f1f77bcf86cd799439001")
      .set("Cookie", princeCookie);
    expect(ok.status).toBe(200);
    expect(stores.posts.has("607f1f77bcf86cd799439001")).toBe(false);
    expect(mediaService.deleteImage).toHaveBeenCalledWith("snapspace/posts/prince1");
  });

  it("fetches user posts with pagination and returns 404 for unknown user", async () => {
    const ok = await request(testApp)
      .get(`/api/posts/user/${ANANYA_ID}?page=1&limit=1`)
      .set("Cookie", princeCookie);
    expect(ok.status).toBe(200);
    expect(ok.body.data.posts).toHaveLength(1);
    expect(ok.body.data.pagination).toEqual({
      page: 1,
      limit: 1,
      total: 2,
      hasMore: true
    });

    const missing = await request(testApp)
      .get("/api/posts/user/507f1f77bcf86cd799439999")
      .set("Cookie", princeCookie);
    expect(missing.status).toBe(404);
  });

  it("returns home feed base (own posts with pagination)", async () => {
    const res = await request(testApp)
      .get("/api/posts/feed?page=1&limit=10")
      .set("Cookie", princeCookie);
    expect(res.status).toBe(200);
    expect(res.body.data.posts).toHaveLength(1);
    expect(res.body.data.posts[0]._id).toBe("607f1f77bcf86cd799439001");
  });

  it("supports all explore filters (for-you, people, places, tags) and rejects invalid filter", async () => {
    const forYou = await request(testApp)
      .get("/api/posts/explore?filter=for-you")
      .set("Cookie", princeCookie);
    expect(forYou.status).toBe(200);
    expect(forYou.body.data.posts).toHaveLength(3);

    const places = await request(testApp)
      .get("/api/posts/explore?filter=places&q=goa")
      .set("Cookie", princeCookie);
    expect(places.status).toBe(200);
    expect(places.body.data.posts).toHaveLength(1);
    expect(places.body.data.posts[0].location).toBe("Goa");

    const tags = await request(testApp)
      .get("/api/posts/explore?filter=tags&q=%23coffee")
      .set("Cookie", princeCookie);
    expect(tags.status).toBe(200);
    expect(tags.body.data.posts).toHaveLength(1);
    expect(tags.body.data.posts[0].tags).toContain("coffee");

    const people = await request(testApp)
      .get("/api/posts/explore?filter=people&q=ananya")
      .set("Cookie", princeCookie);
    expect(people.status).toBe(200);
    expect(people.body.data.users).toHaveLength(1);
    expect(people.body.data.users[0].username).toBe("ananya.sharma");

    const invalid = await request(testApp)
      .get("/api/posts/explore?filter=videos")
      .set("Cookie", princeCookie);
    expect(invalid.status).toBe(422);
  });
});
