# snapspace – Backend Design and Development Plan

## 1. Introduction

The purpose of this project is to develop the backend of **snapspace**, a social media application similar to Instagram. The application allows users to create accounts, share images and 24-hour stories, interact with posts (likes, comments, bookmarks), explore content, follow other users, and manage their profiles.

The backend will be developed using Node.js and Express.js, with MongoDB as the database.

The main objective is to build a backend that is easy to understand, maintain, test, and extend. Object-Oriented Programming, SOLID principles, and suitable design patterns will be applied throughout development.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime environment |
| Express.js | REST API development |
| JavaScript (ES Modules) | Backend programming language |
| MongoDB | Database |
| Mongoose | Database modelling, indexing, and queries |
| JWT (`jsonwebtoken`) | User authentication |
| bcrypt | Password hashing |
| `cookie-parser` | Reading HTTP-only auth cookies |
| Cloudinary | Image storage and asset management |
| Multer | Multipart image upload handling |
| `file-type` | Validating actual image file content (magic bytes) |
| dotenv | Environment variable management |
| express-validator | Request input validation |
| `express-rate-limit` | Rate limiting for auth and API endpoints |
| CORS | Frontend-backend communication with credentials |
| Helmet | HTTP security headers |
| Morgan | HTTP request logging |
| Postman | Manual API testing |
| Jest | Automated unit/integration testing |
| Supertest | API endpoint testing |

## 3. Backend Architecture

The application follows a modular monolithic architecture. All modules run within one Node.js application, with clear separation of responsibilities.

### Architecture Overview

```text
                 Next.js Frontend (snapspace)
                            |
                     REST APIs (JSON /
                multipart/form-data, cookies)
                            |
                            v
                    Express.js Server
                            |
                   Global Middleware
         (Helmet, CORS, Morgan, cookie-parser,
                    rate limiting)
                            |
                            v
                         Routes
              (authMiddleware, validators,
                    uploadMiddleware)
                            |
                            v
                       Controllers
                            |
                            v
                         Services
                            |
                            v
                       Repositories
                            |
                            v
                         Mongoose
                            |
                            v
                         MongoDB
```

External services:
- Cloudinary for image storage and deletion.
- JWT (in HTTP-only cookies) for authentication.
- bcrypt for password hashing.

### Request Flow

1. A user performs an action on the frontend.
2. The frontend sends an HTTP request (with `withCredentials: true`) to the backend.
3. Express receives the request and applies global security/logging middleware.
4. Route middleware verifies authentication (for private routes), handles file uploads, and validates inputs.
5. The controller extracts request data and calls the appropriate service.
6. The service executes business rules and coordinates repositories/external services.
7. Repositories communicate with MongoDB via Mongoose.
8. The result is returned to the controller.
9. The controller sends a standardized JSON response to the frontend.

## 4. Main Backend Modules

### 4.1 Authentication Module

Features:
- User registration.
- User login using **email or username** and password.
- User logout (clears HTTP-only auth cookie).
- Get currently authenticated user (`/auth/me`).
- Password hashing and comparison with bcrypt.
- JWT generation and verification.
- Authentication middleware.
- Password change.

### 4.2 User Module

Features:
- Get user profile by ID or username.
- Update profile information (`fullName`, `username`, `bio`).
- Upload/replace profile picture (removes previous Cloudinary asset).
- Search users by username or full name.
- Get suggested users to follow.
- Get the logged-in user's saved posts and liked posts.
- Delete user account (with cascade cleanup of user data and Cloudinary assets).

### 4.3 Post Module

Features:
- Create a post with image, optional caption (with `#hashtag` extraction), optional location, and optional alt text.
- Upload post image to Cloudinary (stores both URL and `publicId`).
- Get home feed (followed users **plus** the logged-in user's own posts, paginated).
- Get explore/discovery feed with filters (`for-you`, `people`, `places`, `tags`) and search query `q`.
- Get a single post by ID.
- Update post caption, location, or alt text (owner only).
- Delete a post (owner only, with cascade cleanup and Cloudinary deletion).
- Get posts created by a particular user (paginated).

### 4.4 Like Module

Features:
- Like a post.
- Unlike a post.
- Get users who liked a post.
- Return `likeCount`, `isLiked`, and `likedByPreview` on feed/post responses.

### 4.5 Saved Post (Bookmark) Module

Features:
- Save (bookmark) a post.
- Remove a saved post.
- List the logged-in user's saved posts (via `GET /users/me/saved-posts`).
- Return `isSaved` on feed/post responses.

### 4.6 Comment Module

Features:
- Add a comment to a post.
- Get comments for a post (paginated).
- Update a comment (comment owner only).
- Delete a comment (comment owner or post owner).

### 4.7 Follow Module

Features:
- Follow a user.
- Unfollow a user.
- Get followers list (paginated).
- Get following list (paginated).
- Check follow status between the current user and a target user.

### 4.8 Story Module

Features:
- Create a 24-hour image story (uploaded to Cloudinary).
- Get active stories feed (from followed users plus own active stories).
- Delete a story (owner only).
- Automatic expiration via MongoDB TTL index on `expiresAt` (note: a scheduled cleanup or Cloudinary hook can remove expired images from Cloudinary in Phase 2).

### 4.9 Notification Module

Features:
- Create notifications when someone follows the user, likes their post, or comments on their post.
- Skip self-notifications (`senderId === recipientId`).
- Prevent duplicate notifications and remove notifications when the triggering like/follow/comment is removed.
- Get notifications (paginated, with unread count).
- Mark a single notification as read.
- Mark all notifications as read.

## 5. Backend Folder Structure

```text
backend/
│
├── src/
│   │
│   ├── config/
│   │   ├── db.js
│   │   ├── cloudinary.js
│   │   └── env.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Like.js
│   │   ├── SavedPost.js
│   │   ├── Comment.js
│   │   ├── Follow.js
│   │   ├── Story.js
│   │   └── Notification.js
│   │
│   ├── controllers/
│   │   ├── AuthController.js
│   │   ├── UserController.js
│   │   ├── PostController.js
│   │   ├── LikeController.js
│   │   ├── SavedPostController.js
│   │   ├── CommentController.js
│   │   ├── FollowController.js
│   │   ├── StoryController.js
│   │   └── NotificationController.js
│   │
│   ├── services/
│   │   ├── AuthService.js
│   │   ├── UserService.js
│   │   ├── PostService.js
│   │   ├── LikeService.js
│   │   ├── SavedPostService.js
│   │   ├── CommentService.js
│   │   ├── FollowService.js
│   │   ├── StoryService.js
│   │   └── NotificationService.js
│   │
│   ├── repositories/
│   │   ├── UserRepository.js
│   │   ├── PostRepository.js
│   │   ├── LikeRepository.js
│   │   ├── SavedPostRepository.js
│   │   ├── CommentRepository.js
│   │   ├── FollowRepository.js
│   │   ├── StoryRepository.js
│   │   └── NotificationRepository.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── postRoutes.js
│   │   ├── likeRoutes.js
│   │   ├── savedPostRoutes.js
│   │   ├── commentRoutes.js
│   │   ├── followRoutes.js
│   │   ├── storyRoutes.js
│   │   └── notificationRoutes.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── rateLimitMiddleware.js
│   │   ├── uploadMiddleware.js
│   │   └── validationMiddleware.js
│   │
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── userValidator.js
│   │   ├── postValidator.js
│   │   ├── commentValidator.js
│   │   ├── followValidator.js
│   │   └── commonValidator.js
│   │
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   ├── asyncHandler.js
│   │   ├── extractTags.js
│   │   └── generateToken.js
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
│   ├── auth.test.js
│   ├── user.test.js
│   ├── post.test.js
│   ├── like.test.js
│   ├── savedPost.test.js
│   ├── comment.test.js
│   ├── follow.test.js
│   ├── story.test.js
│   └── notification.test.js
│
├── .env
├── .env.example
├── .gitignore
└── package.json
```

## 6. Database Design

MongoDB will store application data across **eight collections**.

### 6.1 Users Collection

```javascript
{
  _id: ObjectId,
  fullName: "Prince Kumar",
  username: "prince.k",
  email: "prince@gmail.com",
  password: "hashed_password",
  profileImage: "https://res.cloudinary.com/.../profile.jpg",
  profileImagePublicId: "snapspace/profiles/abc123",
  bio: "Developer • Building things one step at a time.",
  createdAt: Date,
  updatedAt: Date
}
```

Rules & indexes:
- `username`: unique, trimmed, lowercased, matches `^[a-z0-9._]{3,30}$`.
- `email`: unique, trimmed, lowercased, valid email format.
- `password`: bcrypt hash; excluded by default (`select: false`) and never returned in API responses.
- `bio`: optional, max 150 characters.
- `profileImagePublicId`: empty string when no custom image is set; used to delete old assets on replacement/account deletion.

### 6.2 Posts Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  image: "https://res.cloudinary.com/.../post.jpg",
  imagePublicId: "snapspace/posts/xyz789",
  caption: "A slow morning and a little sunshine. #morning",
  location: "Hyderabad",
  altText: "Morning sunlight over green hills",
  tags: ["morning"],
  createdAt: Date,
  updatedAt: Date
}
```

Rules & indexes:
- Every post must belong to an existing user.
- `image` and `imagePublicId` are required.
- `caption`: optional, max 2,200 characters.
- `location`: optional, trimmed, max 100 characters.
- `altText`: optional, trimmed, max 300 characters.
- `tags`: lowercase hashtag array extracted automatically from `caption` via `extractTags.js`.
- Only the post owner can update or delete the post.
- Indexes: `{ userId: 1, createdAt: -1 }`, `{ createdAt: -1 }`, `{ tags: 1 }`, `{ location: 1 }`.

### 6.3 Likes Collection

```javascript
{
  _id: ObjectId,
  postId: ObjectId,
  userId: ObjectId,
  createdAt: Date
}
```

Rules & indexes:
- Compound unique index on `{ postId: 1, userId: 1 }` prevents duplicate likes.
- Index on `{ userId: 1, createdAt: -1 }` supports the Profile **LIKED** tab.

### 6.4 SavedPosts Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  postId: ObjectId,
  createdAt: Date
}
```

Rules & indexes:
- Compound unique index on `{ userId: 1, postId: 1 }` prevents duplicate bookmarks.
- Index on `{ userId: 1, createdAt: -1 }` supports the Profile **SAVED** tab.

### 6.5 Comments Collection

```javascript
{
  _id: ObjectId,
  postId: ObjectId,
  userId: ObjectId,
  text: "Nice picture!",
  createdAt: Date,
  updatedAt: Date
}
```

Rules & indexes:
- Must belong to an existing post.
- `text`: required, trimmed, max 1,000 characters.
- Only the comment owner can edit it; only the comment owner or post owner can delete it.
- Index on `{ postId: 1, createdAt: -1 }`.

### 6.6 Follows Collection

```javascript
{
  _id: ObjectId,
  followerId: ObjectId,
  followingId: ObjectId,
  createdAt: Date
}
```

Rules & indexes:
- A user cannot follow themselves.
- Compound unique index on `{ followerId: 1, followingId: 1 }` prevents duplicate follows.
- Index on `{ followingId: 1 }` supports fast follower lookups.

### 6.7 Stories Collection

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  image: "https://res.cloudinary.com/.../story.jpg",
  imagePublicId: "snapspace/stories/story123",
  createdAt: Date,
  expiresAt: Date
}
```

Rules & indexes:
- `expiresAt` defaults to `createdAt + 24 hours`.
- MongoDB TTL index on `{ expiresAt: 1 }` with `{ expireAfterSeconds: 0 }` automatically removes expired story documents.
- Index on `{ userId: 1, createdAt: -1 }`.

### 6.8 Notifications Collection

```javascript
{
  _id: ObjectId,
  recipientId: ObjectId,
  senderId: ObjectId,
  type: "like", // enum: ["follow", "like", "comment"]
  postId: ObjectId, // optional (omitted for "follow")
  commentId: ObjectId, // optional (present for "comment")
  message: "liked your post",
  isRead: false,
  createdAt: Date
}
```

Rules & indexes:
- `type` enum: `follow`, `like`, `comment`.
- Never created when `recipientId.toString() === senderId.toString()`.
- Deduplicate/delete matching notifications when a user unlikes a post, unfollows a user, or deletes a comment.
- Index on `{ recipientId: 1, createdAt: -1 }`.

### 6.9 Deletion Cascade Rules

- **Deleting a post:** Delete its `Likes`, `SavedPosts`, `Comments`, related `Notifications`, the `Post` document, and the Cloudinary image (`imagePublicId`).
- **Deleting a user account:** Delete all posts owned by the user (applying the post cascade above), the user's `Stories` (and their Cloudinary assets), `Likes`, `SavedPosts`, `Comments`, `Follows` (as follower or following), `Notifications` (as sender or recipient), the user's Cloudinary profile image (if `profileImagePublicId` is set), and the `User` document. Use MongoDB transactions where multi-document atomicity is needed (requires a replica set such as MongoDB Atlas).

## 7. Object-Oriented Programming Implementation

JavaScript classes organize backend business logic and use `ApiError` consistently for HTTP status codes.

### Example: Post Service Class

```javascript
import ApiError from "../utils/ApiError.js";
import extractTags from "../utils/extractTags.js";

class PostService {
  constructor(postRepository, cloudinaryService) {
    this.postRepository = postRepository;
    this.cloudinaryService = cloudinaryService;
  }

  async createPost(userId, image, imagePublicId, caption = "", location = "", altText = "") {
    const tags = extractTags(caption);
    return await this.postRepository.create({
      userId,
      image,
      imagePublicId,
      caption,
      location,
      altText,
      tags
    });
  }

  async getPostById(postId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }
    return post;
  }

  async deletePost(postId, userId) {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw new ApiError(404, "Post not found");
    }
    if (post.userId.toString() !== userId.toString()) {
      throw new ApiError(403, "You are not authorized to delete this post");
    }
    await this.cloudinaryService.deleteImage(post.imagePublicId);
    return await this.postRepository.deleteWithRelations(postId);
  }
}

export default PostService;
```

### Why use classes?
- Keep related operations together.
- Separate business logic from database operations.
- Allow dependencies to be injected cleanly for easier unit testing.

## 8. SOLID Principles

- **S – Single Responsibility Principle:** Controllers handle HTTP requests/responses, Services handle business logic, Repositories handle MongoDB queries.
- **O – Open/Closed Principle:** New notification types or explore filters can be added through focused handlers without rewriting core services.
- **L – Liskov Substitution Principle:** Alternative repository implementations sharing the same method contract can be swapped into services without changing business rules.
- **I – Interface Segregation Principle:** Repositories and services stay small and domain-focused (e.g., `AuthService` is separate from `PostService` and `SavedPostService`).
- **D – Dependency Inversion Principle:** Services accept repository instances via their constructors instead of importing Mongoose models directly.

## 9. Design Patterns

- **MVC Pattern:** Mongoose Models, Next.js frontend View, Express Controllers.
- **Repository Pattern:** Isolates database queries from business logic.
- **Dependency Injection Pattern:** Injects repositories/helpers into service constructors.
- **Middleware Pattern:** Handles authentication, validation, rate limiting, file upload, and centralized errors.
- **Factory Pattern (Optional):** Creates typed notification payloads (`follow`, `like`, `comment`) if notification logic grows.

## 10. REST API Design

Base URL:

```text
http://localhost:5000/api
```

### 10.1 Authentication APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a new user |
| POST | `/auth/login` | Public | Login with `identifier` (email or username) and `password` |
| POST | `/auth/logout` | Private | Logout user (clear HTTP-only cookie) |
| GET | `/auth/me` | Private | Get logged-in user |
| PATCH | `/auth/change-password` | Private | Change password |

### 10.2 User APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/users/username/:username` | Private | Get user profile by username (supports `/profile/[username]`) |
| GET | `/users/:id` | Private | Get user profile by ID |
| PATCH | `/users/profile` | Private | Update profile (`fullName`, `username`, `bio`) |
| PATCH | `/users/profile-image` | Private | Upload/replace profile picture |
| GET | `/users/search?q=prince` | Private | Search users by username or full name |
| GET | `/users/suggestions` | Private | Get suggested users not yet followed |
| GET | `/users/me/saved-posts?page=1&limit=12` | Private | Get logged-in user's saved posts |
| GET | `/users/me/liked-posts?page=1&limit=12` | Private | Get logged-in user's liked posts |
| DELETE | `/users/account` | Private | Delete account with cascade cleanup |

### 10.3 Post APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/posts` | Private | Create a post (`multipart/form-data`) |
| GET | `/posts/feed?page=1&limit=10` | Private | Get home feed (followed users + own posts) |
| GET | `/posts/explore?filter=for-you&q=&page=1&limit=12` | Private | Explore/search posts (`for-you`, `people`, `places`, `tags`) |
| GET | `/posts/:id` | Private | Get single post with counts and user flags |
| PATCH | `/posts/:id` | Private | Update post caption, location, or alt text (owner only) |
| DELETE | `/posts/:id` | Private | Delete post with cascade cleanup (owner only) |
| GET | `/posts/user/:userId?page=1&limit=12` | Private | Get posts created by a specific user |

### 10.4 Like APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/posts/:id/like` | Private | Like a post |
| DELETE | `/posts/:id/like` | Private | Unlike a post |
| GET | `/posts/:id/likes?page=1&limit=20` | Private | Get users who liked a post |

### 10.5 Saved Post (Bookmark) APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/posts/:id/save` | Private | Bookmark/save a post |
| DELETE | `/posts/:id/save` | Private | Remove bookmark from a post |

### 10.6 Comment APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/posts/:id/comments` | Private | Add comment to a post |
| GET | `/posts/:id/comments?page=1&limit=20` | Private | Get paginated comments for a post |
| PATCH | `/comments/:id` | Private | Update comment (owner only) |
| DELETE | `/comments/:id` | Private | Delete comment (comment owner or post owner) |

### 10.7 Follow APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/users/:id/follow` | Private | Follow a user |
| DELETE | `/users/:id/follow` | Private | Unfollow a user |
| GET | `/users/:id/followers?page=1&limit=20` | Private | Get followers list |
| GET | `/users/:id/following?page=1&limit=20` | Private | Get following list |
| GET | `/users/:id/follow-status` | Private | Check if current user follows target user |

### 10.8 Story APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/stories` | Private | Create a 24-hour story (`multipart/form-data`) |
| GET | `/stories/feed` | Private | Get active stories (followed users + own) |
| DELETE | `/stories/:id` | Private | Delete a story (owner only) |

### 10.9 Notification APIs

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/notifications?page=1&limit=20` | Private | Get notifications with `unreadCount` |
| PATCH | `/notifications/:id/read` | Private | Mark notification as read |
| PATCH | `/notifications/read-all` | Private | Mark all notifications as read |
| DELETE | `/notifications/:id` | Private | Delete a single notification (recipient only) |
| DELETE | `/notifications` | Private | Delete all notifications for logged-in user |

## 11. Authentication and Authorization

JWT-based authentication stored in HTTP-only cookies protects all private routes.

### Registration Process

1. Validate `fullName`, `username`, `email`, and `password`.
2. Normalize `email` and `username` (trim, lowercase).
3. Check whether `email` or `username` already exists (`409 Conflict`).
4. Hash password with bcrypt.
5. Save user in MongoDB and return safe user fields (no password hash).

### Login Process

1. Accept `identifier` (email or username) and `password`.
2. Lowercase/trim `identifier` and look up by `{ $or: [{ email: identifier }, { username: identifier }] }`.
3. Explicitly select the password hash and verify with bcrypt.
4. Generate a signed JWT containing `userId`.
5. Set the token in an HTTP-only cookie (`httpOnly: true`, `sameSite: "lax"` in dev or `"none"` + `secure: true` in cross-origin HTTPS production).

### Logout Process

Clear the auth cookie with matching cookie flags. (Note: stateless JWT revocation/refresh-token rotation is listed under Phase 2.)

### Authentication Middleware

1. Read the JWT from `req.cookies` via `cookie-parser`.
2. Verify signature and expiration.
3. Load the current user (excluding password) and attach to `req.user`.
4. Return `401 Unauthorized` if missing, invalid, expired, or user no longer exists.

### Security Requirements

- Store passwords using bcrypt.
- Configure CORS with `origin: process.env.FRONTEND_URL` and `credentials: true`.
- Never expose password hashes, JWT secrets, or stack traces in production.
- Validate all incoming data and MongoDB `ObjectId` route parameters.
- Enforce ownership checks on all update/delete operations.
- Apply `express-rate-limit` to `/auth/*` and sensitive endpoints.

## 12. Image Upload Management

Cloudinary stores uploaded images; Multer (memory storage) parses `multipart/form-data`.

### Image Upload Process

1. Frontend sends the image using `multipart/form-data` (field name `image`).
2. Multer enforces the max file size and allowed MIME header.
3. `file-type` validates the actual buffer magic bytes (not just filename extension).
4. Backend uploads the validated image to Cloudinary (`snapspace/posts`, `snapspace/profiles`, or `snapspace/stories`).
5. Backend stores both `secure_url` and `public_id` in MongoDB.
6. Backend deletes the old/unused Cloudinary asset whenever a profile photo is replaced or a post/story/account is deleted.

### Upload Restrictions

- Allowed formats: `JPEG`, `PNG`, `WebP` (`image/jpeg`, `image/png`, `image/webp`).
- Maximum file size: **5 MB**.
- Validate actual file content with `file-type`.

## 13. Error Handling

Centralized `errorMiddleware` handles all thrown/forwarded errors using `ApiError`.

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request / invalid ObjectId |
| 401 | Authentication required |
| 403 | Access denied |
| 404 | Resource not found |
| 409 | Duplicate resource |
| 422 | Validation error |
| 429 | Too many requests (rate limited) |
| 500 | Internal server error |

Error response format:

```javascript
{
  success: false,
  message: "Post not found"
}
```

Success response format:

```javascript
{
  success: true,
  message: "Post created successfully",
  data: {
    post: {}
  }
}
```

## 14. Validation Rules

| Field | Rule |
|---|---|
| `fullName` | Required, trimmed, 2–50 characters |
| `username` | Required, unique, trimmed, lowercased, regex `^[a-z0-9._]{3,30}$` |
| `email` | Required, unique, trimmed, lowercased, valid email |
| `password` | Required, minimum 8 characters |
| `bio` | Optional, trimmed, max 150 characters |
| `image` | Required for posts/stories; JPEG/PNG/WebP, max 5 MB, verified magic bytes |
| `caption` | Optional, trimmed, max 2,200 characters |
| `location` | Optional, trimmed, max 100 characters |
| `altText` | Optional, trimmed, max 300 characters |
| `comment.text` | Required, trimmed, 1–1,000 characters |
| Route `:id` / `:userId` | Valid MongoDB `ObjectId` |
| Follow target | Cannot equal `req.user._id`; target user must exist |

## 15. Home Feed Logic

The home feed displays posts from users followed by the logged-in user **plus** the logged-in user's own posts.

### Feed Generation Process

1. Get the authenticated user's ID.
2. Find all `followingId` values from `Follow`.
3. Build `authorIds = [...followingIds, userId]`.
4. Query posts where `userId: { $in: authorIds }`, sorted by `createdAt: -1`, paginated with `skip` and `limit`.
5. Populate author info (`username`, `fullName`, `profileImage`).
6. Enrich each post with `likeCount`, `commentCount`, `isLiked`, `isSaved`, and `likedByPreview` (username of one recent liker for `"Liked by rahul.verma and 248 others"`).
7. Return posts along with pagination metadata (`page`, `limit`, `total`, `hasMore`).

Example query:

```javascript
const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
const skip = (page - 1) * limit;

const following = await Follow.find({ followerId: userId }).select("followingId").lean();
const authorIds = [...following.map((item) => item.followingId), userId];

const [posts, total] = await Promise.all([
  Post.find({ userId: { $in: authorIds } })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate("userId", "username fullName profileImage")
    .lean(),
  Post.countDocuments({ userId: { $in: authorIds } })
]);
```

Cursor-based pagination can replace page/skip pagination as the feed grows.

## 16. Like, Save, and Comment Logic

### Like / Unlike a Post
1. Confirm post exists (`404` otherwise).
2. On `POST`: insert `Like` (unique compound index prevents duplicates). If `post.userId !== userId`, create a `"like"` notification (avoiding duplicates).
3. On `DELETE`: remove `Like` and matching `"like"` notification.
4. Return updated `likeCount` and `isLiked`.

### Save / Unsave a Post
1. Confirm post exists (`404` otherwise).
2. On `POST`: insert `SavedPost` (unique compound index prevents duplicates).
3. On `DELETE`: delete `SavedPost`.
4. Return updated `isSaved`.

### Add / Delete a Comment
1. Validate comment text and confirm post exists.
2. On `POST`: create `Comment`; if `post.userId !== userId`, create a `"comment"` notification with `commentId`.
3. On `PATCH`: verify comment owner (`403` otherwise) and update `text`.
4. On `DELETE`: verify comment owner or post owner (`403` otherwise), delete comment, and remove its matching notification.

## 17. Follow System Logic

1. Confirm target user exists (`404` otherwise).
2. Reject self-follow (`400 Bad Request`).
3. On `POST`: create `Follow` (unique compound index prevents duplicates) and create a `"follow"` notification.
4. On `DELETE`: remove `Follow` and matching `"follow"` notification.
5. Return updated follow status and follower/following counts.

## 18. Environment Configuration

Example `.env.example` (never commit `.env`):

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb_connection_string

JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1d

FRONTEND_URL=http://localhost:3000

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

## 19. Backend Setup

```bash
mkdir backend
cd backend
npm init -y

npm install express mongoose dotenv cors bcrypt jsonwebtoken multer cloudinary file-type cookie-parser helmet express-validator express-rate-limit morgan

npm install -D nodemon jest supertest
```

`package.json`:

```json
{
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "node --experimental-vm-modules node_modules/jest/bin/jest.js"
  }
}
```

> On Windows PowerShell, use `cross-env` or the `node --experimental-vm-modules ...` command above so Jest runs ES modules cleanly without Bash env-var syntax.

`src/server.js`:

```javascript
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
```

## 20. Testing Strategy

- **Authentication:** register, duplicate email/username, login with email, login with username, wrong password, protected route without cookie, logout, change password.
- **Users:** profile by ID & username, update profile, replace profile image, search, suggestions, account deletion cascade.
- **Posts & Explore:** create (with/without location, altText, `#tags`), explore filters (`for-you`, `people`, `places`, `tags`), feed includes own + followed posts, update/delete ownership checks, cascade cleanup.
- **Likes, Saves & Comments:** like/unlike, duplicate like prevention, save/unsave, saved/liked lists, comment CRUD & owner/post-owner delete authorization.
- **Follows:** follow/unfollow, self-follow rejection, duplicate follow prevention, followers/following lists, follow-status.
- **Stories:** create story, fetch active stories, delete story, TTL expiration verification.
- **Notifications:** creation, self-notification skip, cleanup on unlike/unfollow/comment delete, mark read, mark all read.

## 21. Performance and Scalability

- Compound and single-field indexes on all hot queries (`userId + createdAt`, `tags`, `location`, `recipientId + createdAt`).
- Pagination across feeds, explore, comments, followers/following, saved/liked lists, and notifications.
- Use `.select()`, `.populate()` with explicit field projections, and `.lean()` for read-heavy queries.
- Store media in Cloudinary instead of MongoDB.
- Apply rate limiting and Mongoose connection pooling.
- Use MongoDB transactions for multi-collection cascade deletes.
- Add Redis caching / cursor pagination later when traffic grows.

## 22. Four-Part Implementation Plan

Backend implementation is divided into four sequential parts:

### Part 1 – Foundation, Authentication & Users (`Completed`)

- Project setup (`package.json` with ES modules, `.env.example`, `.gitignore`).
- Config modules (`env.js`, `db.js`, `cloudinary.js`).
- Core utilities (`ApiError.js`, `ApiResponse.js`, `asyncHandler.js`, `extractTags.js`, `generateToken.js`).
- Core middleware (`authMiddleware.js`, `errorMiddleware.js`, `rateLimitMiddleware.js`, `uploadMiddleware.js` with `file-type` magic-bytes check, `validationMiddleware.js`).
- Validators (`commonValidator.js`, `authValidator.js`, `userValidator.js`).
- `User` model, `UserRepository`, `AuthService`/`AuthController`/`authRoutes` (`register`, `login` by email or username, `logout`, `me`, `change-password`).
- `UserService`/`UserController`/`userRoutes` (`username`, `id`, update profile, Cloudinary profile image upload, search, delete account base).
- Express app (`src/app.js`, `GET /api/health`), server entry (`src/server.js`), and Jest/Supertest tests (`tests/auth.test.js`, `tests/user.test.js`).

### Part 2 – Posts, Cloudinary Media, Explore & Home Feed (`Completed`)

- `Post` model (with `imagePublicId`, `location`, `altText`, auto-extracted `tags`, and indexes) and `PostRepository`.
- `PostService`, `PostController`, `postRoutes`, and `postValidator.js`.
- Create, view single, update caption/location/alt text, delete post (with Cloudinary cleanup), and user posts APIs.
- Explore/discovery endpoint (`GET /posts/explore` supporting `for-you`, `people`, `places`, `tags`, and `q`).
- Home feed base (`GET /posts/feed` with pagination; extended with `Follow` authors and interaction counts in Part 3).
- Automated tests (`tests/post.test.js`).

### Part 3 – Social Interactions (`Completed`)

- `Like`, `SavedPost` (bookmark), `Comment`, and `Follow` models, repositories, services, controllers, routes, and validators (`commentValidator.js`, `followValidator.js`).
- Home feed and single-post enrichment (`authorIds` from `Follow` + self, `likeCount`, `commentCount`, `isLiked`, `isSaved`, `likedByPreview`).
- User profile enrichment (`followersCount`, `followingCount`, `postsCount`, `isFollowing`), `GET /users/suggestions`, `GET /users/me/saved-posts`, and `GET /users/me/liked-posts`.
- Automated tests (`tests/like.test.js`, `tests/savedPost.test.js`, `tests/comment.test.js`, `tests/follow.test.js`).

### Part 4 – Stories, Notifications, Cascades & Hardening (`Completed`)

- `Story` model (24-hour MongoDB TTL index on `expiresAt`), repository, service, controller, and routes (`POST /stories`, `GET /stories/feed`, `DELETE /stories/:id`).
- `Notification` model, repository, service, controller, and routes (`GET /notifications`, mark read, mark all read) with self-notification guards, deduplication, and cleanup on unlike/unfollow/comment deletion.
- Wire notification triggers into Likes, Comments, and Follows.
- Complete post and account deletion cascades across all 8 collections and Cloudinary assets (using MongoDB transactions where supported).
- Automated tests (`tests/story.test.js`, `tests/notification.test.js`) and full integration verification.

## 23. Out of Scope (Phase 2 / Future Enhancements)

The following items are intentionally excluded from the MVP to keep the scope cohesive and deliverable:
- Google / social OAuth login.
- Forgot password / email reset token flow.
- Refresh-token rotation and server-side JWT blacklist.
- Direct messages (DMs) and real-time WebSocket notifications.
- Video posts / Reels and carousel multi-image uploads.
- Automated Cloudinary cleanup for TTL-expired stories.
- Static legal/marketing pages (About, Help, Press, Privacy, Terms).

## 24. Final Expected Result

The completed **snapspace** backend supports registration and login (email or username), secure bcrypt/JWT cookie auth, profile management, Cloudinary image uploads, posts with captions/hashtags/location/alt text, home and explore feeds, likes, bookmarks/saves, comments, follows, suggestions, 24-hour stories, and activity notifications—all with clean layering, centralized errors, validation, and automated tests.
