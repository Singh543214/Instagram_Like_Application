import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";

process.env.JWT_SECRET = "test-jwt-secret-key-for-snapspace";
process.env.NODE_ENV = "test";

const { default: UserService } = await import("../src/services/UserService.js");
const { default: UserController } = await import("../src/controllers/UserController.js");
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
const {
  updateProfileValidator,
  usernameParamValidator,
  searchUsersValidator
} = await import("../src/validators/userValidator.js");
const { default: generateToken } = await import("../src/utils/generateToken.js");

// Minimal valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64"
);

const createSeededRepo = () => {
  const users = new Map([
    [
      "507f1f77bcf86cd799439011",
      {
        _id: "507f1f77bcf86cd799439011",
        fullName: "Prince Kumar",
        username: "prince.k",
        email: "prince@gmail.com",
        profileImage: "https://res.cloudinary.com/demo/old.png",
        profileImagePublicId: "snapspace/profiles/old",
        bio: "Developer"
      }
    ],
    [
      "507f1f77bcf86cd799439012",
      {
        _id: "507f1f77bcf86cd799439012",
        fullName: "Ananya Sharma",
        username: "ananya.sharma",
        email: "ananya@gmail.com",
        profileImage: "",
        profileImagePublicId: "",
        bio: "Photographer"
      }
    ]
  ]);

  return {
    users,
    findById: jest.fn(async (id) => (users.has(id) ? { ...users.get(id) } : null)),
    findByUsername: jest.fn(async (username) => {
      const found = Array.from(users.values()).find((u) => u.username === username);
      return found ? { ...found } : null;
    }),
    updateById: jest.fn(async (id, updates) => {
      const existing = users.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...updates };
      users.set(id, updated);
      return { ...updated };
    }),
    search: jest.fn(async (q, { page = 1, limit = 20, excludeUserId = null }) => {
      const lower = q.toLowerCase();
      const matched = Array.from(users.values()).filter(
        (u) =>
          u._id !== excludeUserId &&
          (u.username.includes(lower) || u.fullName.toLowerCase().includes(lower))
      );
      const skip = (page - 1) * limit;
      return { users: matched.slice(skip, skip + limit), total: matched.length };
    }),
    deleteById: jest.fn(async (id) => {
      const existing = users.get(id) || null;
      users.delete(id);
      return existing;
    })
  };
};

describe("User API (Part 1)", () => {
  let repo;
  let mediaService;
  let testApp;
  let authCookie;

  beforeEach(() => {
    repo = createSeededRepo();
    mediaService = {
      uploadImage: jest.fn(async () => ({
        url: "https://res.cloudinary.com/demo/new.png",
        publicId: "snapspace/profiles/new"
      })),
      deleteImage: jest.fn(async () => ({ result: "ok" }))
    };

    const userService = new UserService(repo, mediaService);
    const userController = new UserController(userService);
    const authMiddleware = createAuthMiddleware(repo);

    testApp = express();
    testApp.use(express.json());
    testApp.use(cookieParser());
    testApp.use("/api/users", authMiddleware);
    testApp.get("/api/users/search", searchUsersValidator, validationMiddleware, userController.searchUsers);
    testApp.get(
      "/api/users/username/:username",
      usernameParamValidator,
      validationMiddleware,
      userController.getProfileByUsername
    );
    testApp.patch(
      "/api/users/profile",
      updateProfileValidator,
      validationMiddleware,
      userController.updateProfile
    );
    testApp.patch(
      "/api/users/profile-image",
      uploadSingleImage,
      validateImageContent,
      userController.updateProfileImage
    );
    testApp.delete("/api/users/account", userController.deleteAccount);
    testApp.get(
      "/api/users/:id",
      validateObjectIdParam("id"),
      validationMiddleware,
      userController.getProfileById
    );
    testApp.use(notFoundHandler);
    testApp.use(errorMiddleware);

    authCookie = `token=${generateToken("507f1f77bcf86cd799439011")}`;
  });

  it("gets user profile by username and by ID", async () => {
    const byUsername = await request(testApp)
      .get("/api/users/username/ananya.sharma")
      .set("Cookie", authCookie);
    expect(byUsername.status).toBe(200);
    expect(byUsername.body.data.user.fullName).toBe("Ananya Sharma");

    const byId = await request(testApp)
      .get("/api/users/507f1f77bcf86cd799439012")
      .set("Cookie", authCookie);
    expect(byId.status).toBe(200);
    expect(byId.body.data.user.username).toBe("ananya.sharma");
  });

  it("rejects invalid ObjectId with 422", async () => {
    const res = await request(testApp)
      .get("/api/users/not-a-valid-id")
      .set("Cookie", authCookie);
    expect(res.status).toBe(422);
  });

  it("updates profile and rejects duplicate username", async () => {
    const ok = await request(testApp)
      .patch("/api/users/profile")
      .set("Cookie", authCookie)
      .send({ fullName: "Prince K", bio: "Building snapspace" });
    expect(ok.status).toBe(200);
    expect(ok.body.data.user.bio).toBe("Building snapspace");

    const conflict = await request(testApp)
      .patch("/api/users/profile")
      .set("Cookie", authCookie)
      .send({ username: "ananya.sharma" });
    expect(conflict.status).toBe(409);
  });

  it("uploads valid PNG profile image and deletes previous Cloudinary asset", async () => {
    const res = await request(testApp)
      .patch("/api/users/profile-image")
      .set("Cookie", authCookie)
      .attach("image", TINY_PNG, { filename: "avatar.png", contentType: "image/png" });

    expect(res.status).toBe(200);
    expect(res.body.data.user.profileImage).toBe("https://res.cloudinary.com/demo/new.png");
    expect(mediaService.uploadImage).toHaveBeenCalledTimes(1);
    expect(mediaService.deleteImage).toHaveBeenCalledWith("snapspace/profiles/old");
  });

  it("rejects spoofed image content using magic bytes", async () => {
    const fakePng = Buffer.from("this is plain text pretending to be a png");
    const res = await request(testApp)
      .patch("/api/users/profile-image")
      .set("Cookie", authCookie)
      .attach("image", fakePng, { filename: "fake.png", contentType: "image/png" });

    expect(res.status).toBe(400);
    expect(mediaService.uploadImage).not.toHaveBeenCalled();
  });

  it("searches users excluding the logged-in user", async () => {
    const res = await request(testApp)
      .get("/api/users/search?q=ananya")
      .set("Cookie", authCookie);

    expect(res.status).toBe(200);
    expect(res.body.data.users).toHaveLength(1);
    expect(res.body.data.users[0].username).toBe("ananya.sharma");
    expect(res.body.data.pagination.total).toBe(1);
  });

  it("deletes account, removes Cloudinary asset, and clears cookie", async () => {
    const res = await request(testApp)
      .delete("/api/users/account")
      .set("Cookie", authCookie);

    expect(res.status).toBe(200);
    expect(mediaService.deleteImage).toHaveBeenCalledWith("snapspace/profiles/old");
    expect(repo.users.has("507f1f77bcf86cd799439011")).toBe(false);
    expect(res.headers["set-cookie"][0]).toMatch(/token=;/);
  });
});
