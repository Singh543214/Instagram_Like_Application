import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import bcrypt from "bcrypt";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";

process.env.JWT_SECRET = "test-jwt-secret-key-for-snapspace";
process.env.NODE_ENV = "test";

const { default: AuthService } = await import("../src/services/AuthService.js");
const { default: AuthController } = await import("../src/controllers/AuthController.js");
const { createAuthMiddleware } = await import("../src/middleware/authMiddleware.js");
const { default: errorMiddleware, notFoundHandler } = await import(
  "../src/middleware/errorMiddleware.js"
);
const { default: validationMiddleware } = await import(
  "../src/middleware/validationMiddleware.js"
);
const {
  registerValidator,
  loginValidator,
  changePasswordValidator
} = await import("../src/validators/authValidator.js");
const { default: extractTags } = await import("../src/utils/extractTags.js");
const { default: app } = await import("../src/app.js");

const createMockUserRepository = () => {
  const users = new Map();
  let counter = 1;

  const toSafeDoc = (user) => {
    const safe = { ...user };
    delete safe.password;
    return {
      ...safe,
      toJSON: () => ({ ...safe })
    };
  };

  return {
    create: jest.fn(async (data) => {
      const id = `507f1f77bcf86cd7994390${String(counter++).padStart(2, "0")}`;
      const record = {
        _id: id,
        profileImage: "",
        profileImagePublicId: "",
        bio: "",
        ...data
      };
      users.set(id, record);
      return toSafeDoc(record);
    }),
    findById: jest.fn(async (id) => {
      const user = users.get(id);
      return user ? toSafeDoc(user) : null;
    }),
    findByIdWithPassword: jest.fn(async (id) => {
      const user = users.get(id);
      return user ? { ...user } : null;
    }),
    findByEmail: jest.fn(async (email) => {
      const found = Array.from(users.values()).find((u) => u.email === email);
      return found ? toSafeDoc(found) : null;
    }),
    findByUsername: jest.fn(async (username) => {
      const found = Array.from(users.values()).find((u) => u.username === username);
      return found ? toSafeDoc(found) : null;
    }),
    findByIdentifier: jest.fn(async (identifier, includePassword = false) => {
      const norm = identifier.toLowerCase().trim();
      const found = Array.from(users.values()).find(
        (u) => u.email === norm || u.username === norm
      );
      if (!found) return null;
      if (includePassword) {
        return {
          ...found,
          toJSON: () => toSafeDoc(found).toJSON()
        };
      }
      return toSafeDoc(found);
    }),
    updateById: jest.fn(async (id, updates) => {
      const existing = users.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...updates };
      users.set(id, updated);
      return toSafeDoc(updated);
    })
  };
};

const createAuthTestApp = (repo) => {
  const testApp = express();
  testApp.use(express.json());
  testApp.use(cookieParser());

  const authService = new AuthService(repo);
  const authController = new AuthController(authService);
  const authMiddleware = createAuthMiddleware(repo);

  testApp.post("/api/auth/register", registerValidator, validationMiddleware, authController.register);
  testApp.post("/api/auth/login", loginValidator, validationMiddleware, authController.login);
  testApp.post("/api/auth/logout", authMiddleware, authController.logout);
  testApp.get("/api/auth/me", authMiddleware, authController.getMe);
  testApp.patch(
    "/api/auth/change-password",
    authMiddleware,
    changePasswordValidator,
    validationMiddleware,
    authController.changePassword
  );
  testApp.use(notFoundHandler);
  testApp.use(errorMiddleware);

  return testApp;
};

describe("Health & Utility Checks", () => {
  it("GET /api/health returns 200", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.part).toBe(1);
  });

  it("extractTags returns unique lowercased hashtags", () => {
    expect(extractTags("Hello #Morning #travel #morning #Code_2026!")).toEqual([
      "morning",
      "travel",
      "code_2026"
    ]);
    expect(extractTags("")).toEqual([]);
  });
});

describe("Auth API (Part 1)", () => {
  let repo;
  let testApp;

  beforeEach(() => {
    repo = createMockUserRepository();
    testApp = createAuthTestApp(repo);
  });

  it("registers a new user, hashes password, sets httpOnly cookie, and hides password", async () => {
    const res = await request(testApp).post("/api/auth/register").send({
      fullName: "Prince Kumar",
      username: "Prince.K",
      email: "PRINCE@gmail.com",
      password: "Password123"
    });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.username).toBe("prince.k");
    expect(res.body.data.user.email).toBe("prince@gmail.com");
    expect(res.body.data.user.password).toBeUndefined();

    const cookies = res.headers["set-cookie"];
    expect(cookies).toBeDefined();
    expect(cookies[0]).toMatch(/token=/);
    expect(cookies[0]).toMatch(/HttpOnly/i);

    const saved = await repo.findByIdWithPassword(res.body.data.user._id);
    expect(await bcrypt.compare("Password123", saved.password)).toBe(true);
  });

  it("rejects duplicate email or duplicate username with 409", async () => {
    await request(testApp).post("/api/auth/register").send({
      fullName: "Prince Kumar",
      username: "prince.k",
      email: "prince@gmail.com",
      password: "Password123"
    });

    const dupEmail = await request(testApp).post("/api/auth/register").send({
      fullName: "Other User",
      username: "other.user",
      email: "prince@gmail.com",
      password: "Password123"
    });
    expect(dupEmail.status).toBe(409);

    const dupUsername = await request(testApp).post("/api/auth/register").send({
      fullName: "Other User",
      username: "prince.k",
      email: "other@gmail.com",
      password: "Password123"
    });
    expect(dupUsername.status).toBe(409);
  });

  it("rejects invalid username format and short password with 422", async () => {
    const res = await request(testApp).post("/api/auth/register").send({
      fullName: "A",
      username: "bad username!",
      email: "not-an-email",
      password: "short"
    });
    expect(res.status).toBe(422);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it("logs in with email OR username and rejects wrong password", async () => {
    await request(testApp).post("/api/auth/register").send({
      fullName: "Prince Kumar",
      username: "prince.k",
      email: "prince@gmail.com",
      password: "Password123"
    });

    const byEmail = await request(testApp).post("/api/auth/login").send({
      identifier: "prince@gmail.com",
      password: "Password123"
    });
    expect(byEmail.status).toBe(200);
    expect(byEmail.headers["set-cookie"]).toBeDefined();

    const byUsername = await request(testApp).post("/api/auth/login").send({
      identifier: "prince.k",
      password: "Password123"
    });
    expect(byUsername.status).toBe(200);

    const wrongPwd = await request(testApp).post("/api/auth/login").send({
      identifier: "prince.k",
      password: "WrongPassword"
    });
    expect(wrongPwd.status).toBe(401);
  });

  it("protects /auth/me, returns current user with cookie, and logs out", async () => {
    const unauth = await request(testApp).get("/api/auth/me");
    expect(unauth.status).toBe(401);

    const reg = await request(testApp).post("/api/auth/register").send({
      fullName: "Prince Kumar",
      username: "prince.k",
      email: "prince@gmail.com",
      password: "Password123"
    });
    const cookie = reg.headers["set-cookie"];

    const me = await request(testApp).get("/api/auth/me").set("Cookie", cookie);
    expect(me.status).toBe(200);
    expect(me.body.data.user.username).toBe("prince.k");

    const logout = await request(testApp).post("/api/auth/logout").set("Cookie", cookie);
    expect(logout.status).toBe(200);
    expect(logout.headers["set-cookie"][0]).toMatch(/token=;/);
  });

  it("changes password when currentPassword matches", async () => {
    const reg = await request(testApp).post("/api/auth/register").send({
      fullName: "Prince Kumar",
      username: "prince.k",
      email: "prince@gmail.com",
      password: "Password123"
    });
    const cookie = reg.headers["set-cookie"];

    const bad = await request(testApp)
      .patch("/api/auth/change-password")
      .set("Cookie", cookie)
      .send({ currentPassword: "WrongPassword", newPassword: "NewPassword123" });
    expect(bad.status).toBe(401);

    const ok = await request(testApp)
      .patch("/api/auth/change-password")
      .set("Cookie", cookie)
      .send({ currentPassword: "Password123", newPassword: "NewPassword123" });
    expect(ok.status).toBe(200);

    const relogin = await request(testApp).post("/api/auth/login").send({
      identifier: "prince.k",
      password: "NewPassword123"
    });
    expect(relogin.status).toBe(200);
  });
});
