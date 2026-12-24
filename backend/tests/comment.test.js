import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import request from "supertest";
import express from "express";
import cookieParser from "cookie-parser";

process.env.JWT_SECRET = "test-jwt-secret-key-for-snapspace";
process.env.NODE_ENV = "test";

const { default: CommentService } = await import("../src/services/CommentService.js");
const { default: CommentController } = await import("../src/controllers/CommentController.js");
const { createAuthMiddleware } = await import("../src/middleware/authMiddleware.js");
const { default: validationMiddleware } = await import(
  "../src/middleware/validationMiddleware.js"
);
const { default: errorMiddleware, notFoundHandler } = await import(
  "../src/middleware/errorMiddleware.js"
);
const { validateObjectIdParam } = await import("../src/validators/commonValidator.js");
const {
  createCommentValidator,
  getCommentsValidator,
  updateCommentValidator
} = await import("../src/validators/commentValidator.js");
const { default: generateToken } = await import("../src/utils/generateToken.js");

const PRINCE_ID = "507f1f77bcf86cd799439011"; // post owner
const ANANYA_ID = "507f1f77bcf86cd799439012"; // commenter
const STRANGER_ID = "507f1f77bcf86cd799439013"; // neither
const POST_ID = "607f1f77bcf86cd799439001";

describe("Comment API (Part 3)", () => {
  let comments;
  let seq;
  let notificationService;
  let testApp;
  let princeCookie;
  let ananyaCookie;
  let strangerCookie;

  beforeEach(() => {
    seq = 1;
    comments = new Map();

    const users = new Map([
      [PRINCE_ID, { _id: PRINCE_ID, username: "prince.k", fullName: "Prince Kumar" }],
      [ANANYA_ID, { _id: ANANYA_ID, username: "ananya.sharma", fullName: "Ananya Sharma" }],
      [STRANGER_ID, { _id: STRANGER_ID, username: "stranger", fullName: "Stranger" }]
    ]);

    const posts = new Map([
      [POST_ID, { _id: POST_ID, userId: PRINCE_ID, caption: "Owner post" }]
    ]);

    const populate = (c) => ({ ...c, userId: users.get(c.userId) });

    const userRepository = {
      findById: jest.fn(async (id) => (users.has(id) ? { ...users.get(id) } : null))
    };

    const postRepository = {
      findById: jest.fn(async (id) => (posts.has(id) ? { ...posts.get(id) } : null))
    };

    const commentRepository = {
      create: jest.fn(async ({ postId, userId, text }) => {
        const id = `707f1f77bcf86cd7994390${String(seq++).padStart(2, "0")}`;
        const record = { _id: id, postId, userId, text, createdAt: new Date() };
        comments.set(id, record);
        return populate(record);
      }),
      findById: jest.fn(async (id) => (comments.has(id) ? { ...comments.get(id) } : null)),
      findByPost: jest.fn(async (postId, { page = 1, limit = 20 }) => {
        const list = Array.from(comments.values())
          .filter((c) => c.postId === postId)
          .sort((a, b) => b.createdAt - a.createdAt);
        const skip = (page - 1) * limit;
        return { comments: list.slice(skip, skip + limit).map(populate), total: list.length };
      }),
      updateById: jest.fn(async (id, { text }) => {
        const existing = comments.get(id);
        if (!existing) return null;
        const updated = { ...existing, text };
        comments.set(id, updated);
        return populate(updated);
      }),
      deleteById: jest.fn(async (id) => {
        const existing = comments.get(id) || null;
        comments.delete(id);
        return existing;
      }),
      countByPost: jest.fn(async (postId) =>
        Array.from(comments.values()).filter((c) => c.postId === postId).length
      )
    };

    notificationService = {
      createNotification: jest.fn(async () => ({})),
      removeNotification: jest.fn(async () => ({}))
    };

    const commentService = new CommentService(
      commentRepository,
      postRepository,
      notificationService
    );
    const commentController = new CommentController(commentService);
    const authMiddleware = createAuthMiddleware(userRepository);

    testApp = express();
    testApp.use(express.json());
    testApp.use(cookieParser());
    testApp.post("/api/posts/:id/comments", authMiddleware, createCommentValidator, validationMiddleware, commentController.addComment);
    testApp.get("/api/posts/:id/comments", authMiddleware, getCommentsValidator, validationMiddleware, commentController.getComments);
    testApp.patch("/api/comments/:id", authMiddleware, updateCommentValidator, validationMiddleware, commentController.updateComment);
    testApp.delete("/api/comments/:id", authMiddleware, validateObjectIdParam("id"), validationMiddleware, commentController.deleteComment);
    testApp.use(notFoundHandler);
    testApp.use(errorMiddleware);

    princeCookie = `token=${generateToken(PRINCE_ID)}`;
    ananyaCookie = `token=${generateToken(ANANYA_ID)}`;
    strangerCookie = `token=${generateToken(STRANGER_ID)}`;
  });

  it("adds, validates, and lists comments for a post", async () => {
    const empty = await request(testApp)
      .post(`/api/posts/${POST_ID}/comments`)
      .set("Cookie", ananyaCookie)
      .send({ text: "   " });
    expect(empty.status).toBe(422);

    const added = await request(testApp)
      .post(`/api/posts/${POST_ID}/comments`)
      .set("Cookie", ananyaCookie)
      .send({ text: "Great photo!" });
    expect(added.status).toBe(201);
    expect(added.body.data.comment.text).toBe("Great photo!");
    expect(added.body.data.commentCount).toBe(1);
    expect(notificationService.createNotification).toHaveBeenCalledWith({
      recipientId: PRINCE_ID,
      senderId: ANANYA_ID,
      type: "comment",
      postId: POST_ID,
      commentId: added.body.data.comment._id
    });

    const list = await request(testApp)
      .get(`/api/posts/${POST_ID}/comments?page=1&limit=10`)
      .set("Cookie", princeCookie);
    expect(list.status).toBe(200);
    expect(list.body.data.comments).toHaveLength(1);
    expect(list.body.data.pagination.total).toBe(1);
  });

  it("allows only comment owner to edit", async () => {
    const added = await request(testApp)
      .post(`/api/posts/${POST_ID}/comments`)
      .set("Cookie", ananyaCookie)
      .send({ text: "Initial" });
    const commentId = added.body.data.comment._id;

    const ownerBlocked = await request(testApp)
      .patch(`/api/comments/${commentId}`)
      .set("Cookie", princeCookie)
      .send({ text: "Edited by post owner" });
    expect(ownerBlocked.status).toBe(403);

    const ok = await request(testApp)
      .patch(`/api/comments/${commentId}`)
      .set("Cookie", ananyaCookie)
      .send({ text: "Edited by author" });
    expect(ok.status).toBe(200);
    expect(ok.body.data.comment.text).toBe("Edited by author");
  });

  it("allows comment owner or post owner to delete, blocks strangers", async () => {
    const c1 = await request(testApp)
      .post(`/api/posts/${POST_ID}/comments`)
      .set("Cookie", ananyaCookie)
      .send({ text: "First" });
    const c1Id = c1.body.data.comment._id;

    const blocked = await request(testApp)
      .delete(`/api/comments/${c1Id}`)
      .set("Cookie", strangerCookie);
    expect(blocked.status).toBe(403);

    // Post owner deletes another user's comment
    const byPostOwner = await request(testApp)
      .delete(`/api/comments/${c1Id}`)
      .set("Cookie", princeCookie);
    expect(byPostOwner.status).toBe(200);
    expect(byPostOwner.body.data.commentCount).toBe(0);
    expect(notificationService.removeNotification).toHaveBeenCalled();

    // Comment owner deletes own comment
    const c2 = await request(testApp)
      .post(`/api/posts/${POST_ID}/comments`)
      .set("Cookie", ananyaCookie)
      .send({ text: "Second" });
    const byAuthor = await request(testApp)
      .delete(`/api/comments/${c2.body.data.comment._id}`)
      .set("Cookie", ananyaCookie);
    expect(byAuthor.status).toBe(200);
  });
});
