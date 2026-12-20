# Social Media Application – Backend Design and Development Plan

## 1. Introduction

The purpose of this project is to develop the backend of a social media application similar to Instagram. The application will allow users to create accounts, share images, interact with posts, follow other users, and manage their profiles.

The backend will be developed using Node.js and Express.js, with MongoDB as the database.

The main objective is to build a backend that is easy to understand, maintain, test, and extend. Object-Oriented Programming, SOLID principles, and suitable design patterns will be applied throughout the development process.

## 2. Technology Stack

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime environment |
| Express.js | REST API development |
| JavaScript | Backend programming language |
| MongoDB | Database |
| Mongoose | Database modelling and queries |
| JWT | User authentication |
| bcrypt | Password hashing |
| Cloudinary | Image storage |
| Multer | Image upload handling |
| dotenv | Environment variable management |
| express-validator | Request validation |
| CORS | Frontend-backend communication |
| Helmet | HTTP security headers |
| Morgan | HTTP request logging |
| Postman | API testing |
| Jest | Automated testing |
| Supertest | API endpoint testing |

## 3. Backend Architecture

The application will follow a modular monolithic architecture.

All backend modules will run within one Node.js application, but each module will have its own responsibilities.

### Architecture Overview

```text
                 Next.js Frontend
                        |
                        |
                    REST APIs
                        |
                        v
               Express.js Server
                        |
                 Authentication
                   Middleware
                        |
                        v
                    Routes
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

- Cloudinary for image storage.
- JWT for authentication.
- bcrypt for password hashing.

### Request Flow

1. A user performs an action on the frontend.
2. The frontend sends an HTTP request to the backend.
3. Express receives the request.
4. Middleware checks authentication and validates the request.
5. The controller receives the request data.
6. The service executes the required business logic.
7. The repository communicates with MongoDB.
8. The result is returned to the controller.
9. The controller sends the response to the frontend.

## 4. Main Backend Modules

The backend will be divided into the following modules.

### 4.1 Authentication Module

Responsible for managing user accounts and authentication.

Features:
- User registration.
- User login.
- User logout.
- Password hashing.
- JWT generation and verification.
- Authentication middleware.
- Password change.

### 4.2 User Module

Responsible for user profile management.

Features:
- Get user profile.
- Update profile information.
- Upload profile picture.
- Search users.
- View followers.
- View following list.
- Delete user account.

### 4.3 Post Module

Responsible for creating and managing posts.

Features:
- Create a post.
- Upload post images.
- Get all posts.
- Get a single post.
- Update post caption.
- Delete a post.
- Get posts created by a particular user.
- Get home feed.

### 4.4 Like Module

Responsible for post interactions.

Features:
- Like a post.
- Unlike a post.
- Check whether the current user liked a post.
- Get post like count.

### 4.5 Comment Module

Responsible for managing comments.

Features:
- Add a comment.
- Get comments for a post.
- Update a comment.
- Delete a comment.

### 4.6 Follow Module

Responsible for managing relationships between users.

Features:
- Follow a user.
- Unfollow a user.
- Get followers.
- Get following list.
- Check follow status.

### 4.7 Notification Module

Responsible for storing user activities.

Features:
- Notify users when someone follows them.
- Notify users when someone likes their post.
- Notify users when someone comments on their post.
- Get notifications.
- Mark notifications as read.

## 5. Backend Folder Structure

The backend will use a modular folder structure.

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
│   │   ├── Comment.js
│   │   ├── Follow.js
│   │   └── Notification.js
│   │
│   ├── controllers/
│   │   ├── AuthController.js
│   │   ├── UserController.js
│   │   ├── PostController.js
│   │   ├── LikeController.js
│   │   ├── CommentController.js
│   │   ├── FollowController.js
│   │   └── NotificationController.js
│   │
│   ├── services/
│   │   ├── AuthService.js
│   │   ├── UserService.js
│   │   ├── PostService.js
│   │   ├── LikeService.js
│   │   ├── CommentService.js
│   │   ├── FollowService.js
│   │   └── NotificationService.js
│   │
│   ├── repositories/
│   │   ├── UserRepository.js
│   │   ├── PostRepository.js
│   │   ├── LikeRepository.js
│   │   ├── CommentRepository.js
│   │   ├── FollowRepository.js
│   │   └── NotificationRepository.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── postRoutes.js
│   │   ├── likeRoutes.js
│   │   ├── commentRoutes.js
│   │   ├── followRoutes.js
│   │   └── notificationRoutes.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   ├── uploadMiddleware.js
│   │   └── validationMiddleware.js
│   │
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── userValidator.js
│   │   └── postValidator.js
│   │
│   ├── utils/
│   │   ├── ApiError.js
│   │   ├── ApiResponse.js
│   │   ├── asyncHandler.js
│   │   └── generateToken.js
│   │
│   ├── app.js
│   └── server.js
│
├── tests/
│   ├── auth.test.js
│   ├── user.test.js
│   └── post.test.js
│
├── .env
├── .env.example
├── .gitignore
└── package.json
```

## 6. Database Design

MongoDB will be used to store application data.

The application will initially contain six collections.

### 6.1 Users Collection

Stores registered user information.

Example document:

```javascript
{
  _id: ObjectId,
  fullName: "Prince Kumar",
  username: "prince123",
  email: "prince@gmail.com",
  password: "hashed_password",
  profileImage: "https://example.com/profile.jpg",
  bio: "Software Developer",
  createdAt: Date,
  updatedAt: Date
}
```

Important rules:
- Username must be unique.
- Email must be unique.
- Password must be stored in hashed form.
- Password must never be returned in API responses.

### 6.2 Posts Collection

Stores images and captions uploaded by users.

```javascript
{
  _id: ObjectId,
  userId: ObjectId,
  image: "https://cloudinary.com/image.jpg",
  caption: "My first post",
  createdAt: Date,
  updatedAt: Date
}
```

Important rules:
- Every post must belong to an existing user.
- A post must contain an image.
- Only the post owner can edit or delete the post.

### 6.3 Likes Collection

Stores information about users who liked posts.

```javascript
{
  _id: ObjectId,
  postId: ObjectId,
  userId: ObjectId,
  createdAt: Date
}
```

Important rules:
- A user can like a post only once.
- Create a compound unique index on `postId` and `userId`.
- Users can remove their likes.

### 6.4 Comments Collection

Stores comments added to posts.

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

Important rules:
- A comment must belong to an existing post.
- Only the comment owner or the post owner can delete it.
- Comment text cannot be empty.

### 6.5 Follows Collection

Stores relationships between users.

```javascript
{
  _id: ObjectId,
  followerId: ObjectId,
  followingId: ObjectId,
  createdAt: Date
}
```

Important rules:
- A user cannot follow themselves.
- Duplicate follow relationships are not allowed.
- Create a compound unique index on `followerId` and `followingId`.

### 6.6 Notifications Collection

Stores activities related to users.

```javascript
{
  _id: ObjectId,
  recipientId: ObjectId,
  senderId: ObjectId,
  type: "like",
  postId: ObjectId,
  message: "liked your post",
  isRead: false,
  createdAt: Date
}
```

Notification types:
- follow
- like
- comment

The `postId` field can be optional for notifications that are not related to a post.

## 7. Object-Oriented Programming Implementation

JavaScript classes will be used to organize the backend business logic.

### Example: Post Service Class

```javascript
class PostService {

  constructor(postRepository) {
    this.postRepository = postRepository;
  }

  async createPost(userId, image, caption) {

    const postData = {
      userId,
      image,
      caption
    };

    return await this.postRepository.create(postData);
  }

  async getPostById(postId) {

    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new Error("Post not found");
    }

    return post;
  }

  async deletePost(postId, userId) {

    const post = await this.postRepository.findById(postId);

    if (!post) {
      throw new Error("Post not found");
    }

    if (post.userId.toString() !== userId.toString()) {
      throw new Error("You are not authorized to delete this post");
    }

    return await this.postRepository.delete(postId);
  }
}

export default PostService;
```

### Why use classes?

- Keep related operations together.
- Separate business logic from database operations.
- Make code easier to maintain.
- Allow dependencies to be injected.
- Make unit testing easier.

## 8. SOLID Principles

SOLID principles will be applied to improve the structure of the backend.

### S – Single Responsibility Principle

Every class should have one main responsibility.

Example:
- AuthController handles authentication requests.
- AuthService handles authentication logic.
- UserRepository handles user database operations.

A controller should not contain database queries and all business logic.

### O – Open/Closed Principle

Classes should be open for extension but closed for unnecessary modification.

For example, new notification types can be added through separate notification handlers without rewriting the entire notification service.

### L – Liskov Substitution Principle

Different implementations of a repository should be interchangeable when they follow the same contract.

For example, a MongoDB post repository can be replaced by another repository implementation without changing the business rules in PostService.

### I – Interface Segregation Principle

Keep interfaces and contracts small and focused.

For example, authentication-related operations should not be mixed with post-management operations.

JavaScript does not enforce interfaces natively, so these contracts will be maintained through consistent class methods.

### D – Dependency Inversion Principle

High-level business logic should not depend directly on low-level database implementation details.

For example:

```javascript
const postRepository = new PostRepository();

const postService = new PostService(
  postRepository
);
```

The service receives the repository as a dependency instead of creating database queries itself.

## 9. Design Patterns

The following design patterns will be used in the project.

### 9.1 MVC Pattern

The Model-View-Controller pattern separates different application responsibilities.

- Model: Represents database structures.
- View: Next.js frontend.
- Controller: Handles incoming API requests.

### 9.2 Repository Pattern

The repository pattern separates database queries from business logic.

Example:

```javascript
class PostRepository {

  async create(data) {
    return await Post.create(data);
  }

  async findById(postId) {
    return await Post.findById(postId);
  }

  async findByUser(userId) {
    return await Post.find({ userId });
  }

  async delete(postId) {
    return await Post.findByIdAndDelete(postId);
  }
}

export default PostRepository;
```

### 9.3 Dependency Injection Pattern

Dependencies are passed to classes through constructors.

Example:

```javascript
const postRepository = new PostRepository();

const postService = new PostService(
  postRepository
);
```

This reduces direct dependency between classes.

### 9.4 Middleware Pattern

Middleware functions process requests before they reach controllers.

Examples:
- Authentication middleware.
- Request validation middleware.
- Image upload middleware.
- Error handling middleware.

### 9.5 Factory Pattern (Optional)

A factory can be used to create different notification objects based on the notification type.

For example:
- Follow notification.
- Like notification.
- Comment notification.

This pattern can be introduced when notification logic becomes more complex.

## 10. REST API Design

All backend endpoints will follow REST API conventions.

Base URL:

```text
http://localhost:5000/api
```

### 10.1 Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /auth/register | Register a new user |
| POST | /auth/login | Login user |
| POST | /auth/logout | Logout user |
| GET | /auth/me | Get logged-in user |
| PATCH | /auth/change-password | Change password |

### 10.2 User APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /users/:id | Get user profile |
| PATCH | /users/profile | Update profile |
| PATCH | /users/profile-image | Update profile picture |
| GET | /users/search?q=prince | Search users |
| GET | /users/:id/followers | Get followers |
| GET | /users/:id/following | Get following list |
| DELETE | /users/account | Delete account |

### 10.3 Post APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /posts | Create a post |
| GET | /posts/feed | Get home feed |
| GET | /posts/:id | Get single post |
| PATCH | /posts/:id | Update post caption |
| DELETE | /posts/:id | Delete post |
| GET | /posts/user/:userId | Get user's posts |

### 10.4 Like APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /posts/:id/like | Like a post |
| DELETE | /posts/:id/like | Unlike a post |
| GET | /posts/:id/likes | Get post likes |

### 10.5 Comment APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /posts/:id/comments | Add comment |
| GET | /posts/:id/comments | Get comments |
| PATCH | /comments/:id | Update comment |
| DELETE | /comments/:id | Delete comment |

### 10.6 Follow APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | /users/:id/follow | Follow a user |
| DELETE | /users/:id/follow | Unfollow a user |
| GET | /users/:id/followers | Get followers |
| GET | /users/:id/following | Get following list |

### 10.7 Notification APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | /notifications | Get notifications |
| PATCH | /notifications/:id/read | Mark notification as read |
| PATCH | /notifications/read-all | Mark all as read |

## 11. Authentication and Authorization

JWT-based authentication will be used to protect private routes.

### Registration Process

1. User submits registration details.
2. Backend validates the information.
3. Backend checks whether the email or username already exists.
4. Password is hashed using bcrypt.
5. User information is saved in MongoDB.
6. Backend returns a successful registration response.

### Login Process

1. User submits email and password.
2. Backend searches for the user.
3. bcrypt compares the submitted password with the stored hash.
4. JWT is generated after successful verification.
5. The token is sent to the client using a secure HTTP-only cookie.

### Authentication Middleware

The middleware will:
- Read the authentication cookie.
- Verify the JWT.
- Extract the user ID.
- Attach the authenticated user information to the request.
- Reject unauthorized requests.

### Security Requirements

- Store passwords using bcrypt.
- Use HTTP-only, Secure and SameSite cookie settings appropriate for the deployment environment.
- Configure CORS to allow only the frontend origin.
- Never expose password hashes or JWT secrets.
- Validate all incoming data.
- Protect private routes.
- Prevent users from modifying or deleting other users' content.
- Apply rate limiting to authentication endpoints.

## 12. Image Upload Management

Cloudinary will be used to store uploaded images.

Multer will handle incoming image files.

### Image Upload Process

1. User selects an image.
2. Frontend sends the image using multipart/form-data.
3. Multer validates the uploaded file.
4. Backend uploads the image to Cloudinary.
5. Cloudinary returns the image URL and public ID.
6. Backend stores the image information in MongoDB.
7. The image URL is returned to the frontend.

### Upload Restrictions

- Accept supported image formats such as JPEG, PNG and WebP.
- Set a maximum file size.
- Validate actual file content, not only its extension.
- Store image URLs and Cloudinary public IDs.
- Delete unused Cloudinary images when their associated posts are permanently deleted.

## 13. Error Handling

A centralized error-handling middleware will manage backend errors.

Examples:

| Status Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Access denied |
| 404 | Resource not found |
| 409 | Duplicate resource |
| 422 | Validation error |
| 500 | Internal server error |

Example response:

```javascript
{
  success: false,
  message: "Post not found"
}
```

Successful response:

```javascript
{
  success: true,
  message: "Post created successfully",
  data: {
    post: {}
  }
}
```

All errors should be handled centrally instead of repeating error-handling code in every controller.

Internal error details and stack traces must not be exposed in production responses.

## 14. Validation Rules

Input validation will be implemented before executing business logic.

### User Validation

- Full name cannot be empty.
- Username must follow the allowed character rules.
- Email must be valid.
- Password must meet the minimum length requirement.
- Email and username must be unique.

### Post Validation

- Image is required.
- Caption must follow the maximum character limit.
- Uploaded files must be valid image files.
- Post ID must be valid before database queries.

### Comment Validation

- Comment text cannot be empty.
- Comment text must follow the maximum length limit.
- Post must exist before adding a comment.

### Follow Validation

- A user cannot follow themselves.
- A user cannot follow the same account multiple times.
- The target account must exist.

## 15. Home Feed Logic

The home feed will display posts from users followed by the logged-in user.

### Feed Generation Process

1. Get the authenticated user's ID.
2. Find all users followed by that user.
3. Retrieve posts created by those users.
4. Sort posts by creation date in descending order.
5. Populate the required user information.
6. Retrieve like and comment counts.
7. Return paginated results.

Example database query:

```javascript
const following = await Follow.find({
  followerId: userId
}).select("followingId");

const followingIds = following.map(
  item => item.followingId
);

const posts = await Post.find({
  userId: { $in: followingIds }
})
  .sort({ createdAt: -1 })
  .limit(10)
  .populate("userId", "username profileImage");
```

Pagination should use `page` and `limit` initially. Cursor-based pagination can be introduced when the feed grows.

## 16. Like and Comment Logic

### Like a Post

1. Check whether the post exists.
2. Check whether the user has already liked it.
3. Create a Like document.
4. Generate a notification for the post owner.
5. Return the updated like count.

A unique compound index will prevent duplicate likes.

### Unlike a Post

1. Find the like using the post ID and user ID.
2. Delete the matching like.
3. Return the updated like count.

### Add a Comment

1. Validate the comment text.
2. Check whether the post exists.
3. Create a comment document.
4. Generate a notification for the post owner.
5. Return the newly created comment.

## 17. Follow System Logic

### Follow a User

1. Check whether the target user exists.
2. Prevent users from following themselves.
3. Check whether the follow relationship already exists.
4. Create a new follow document.
5. Generate a follow notification.
6. Return a success response.

### Unfollow a User

1. Find the follow relationship.
2. Delete the relationship.
3. Return a success response.

Compound unique indexes will prevent duplicate follow relationships.

## 18. Environment Configuration

Sensitive information will be stored in environment variables.

Example `.env.example`:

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

The actual `.env` file must not be committed to GitHub.

## 19. Backend Setup

Create a new backend directory.

### Step 1: Initialize the project

```bash
mkdir backend
cd backend
npm init -y
```

### Step 2: Install dependencies

```bash
npm install express mongoose dotenv cors bcrypt jsonwebtoken multer cloudinary cookie-parser helmet express-validator express-rate-limit morgan
```

### Step 3: Install development dependencies

```bash
npm install -D nodemon jest supertest
```

### Step 4: Configure package.json

```json
{
  "type": "module",
  "scripts": {
    "start": "node src/server.js",
    "dev": "nodemon src/server.js",
    "test": "jest"
  }
}
```

For Jest with ES modules, configure the test environment appropriately or use Node.js's built-in test runner.

### Step 5: Create the Express server

Create `src/server.js`.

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

The application configuration and middleware will be registered in `app.js`, while `server.js` will handle database connection and server startup.

## 20. Testing Strategy

Testing will be performed to ensure that backend functionality works correctly.

### Authentication Testing

- Register a new user.
- Register with an existing email.
- Login with correct credentials.
- Login with incorrect credentials.
- Access a protected route without authentication.
- Logout successfully.

### Post Testing

- Create a post.
- Get all posts.
- Get a single post.
- Update a post.
- Delete a post.
- Try deleting another user's post.

### Like and Comment Testing

- Like a post.
- Unlike a post.
- Prevent duplicate likes.
- Add a comment.
- Update a comment.
- Delete a comment.

### Follow Testing

- Follow another user.
- Unfollow a user.
- Prevent duplicate follows.
- Prevent following yourself.

Postman will be used for manual API testing, while Jest and Supertest will be used for automated tests.

## 21. Performance and Scalability

The backend should be designed so that it can handle additional users and content in the future.

The following practices will be followed:

- Add indexes to frequently searched fields.
- Use pagination for posts, comments and notifications.
- Avoid retrieving unnecessary database fields.
- Use `.select()` and `.populate()` carefully.
- Store images in Cloudinary instead of MongoDB.
- Use database connection pooling through Mongoose.
- Apply rate limiting to frequently accessed endpoints.
- Avoid unnecessary database queries.
- Use database transactions for operations that require multiple related database changes to succeed together.
- Add caching later if feed queries become expensive.

## 22. Development Timeline

| Day | Development Task |
|---|---|
| Day 1 | Backend setup and MongoDB connection |
| Day 2 | User model and authentication |
| Day 3 | Authentication middleware and profile APIs |
| Day 4 | Post model and CRUD APIs |
| Day 5 | Cloudinary image upload |
| Day 6 | Like and comment functionality |
| Day 7 | Follow and unfollow functionality |
| Day 8 | Home feed API |
| Day 9 | Notification functionality |
| Day 10 | Testing, debugging and integration |

## 23. Final Expected Result

After completing backend development, the application should support:

1. User registration and login.
2. Secure password storage.
3. JWT-based authentication.
4. User profile management.
5. Image upload and storage.
6. Creating, updating and deleting posts.
7. Viewing posts in the home feed.
8. Liking and unliking posts.
9. Adding and managing comments.
10. Following and unfollowing users.
11. Viewing followers and following lists.
12. Receiving activity notifications.

The backend should have a clear separation between controllers, services, repositories, models and middleware.

OOP, SOLID principles and design patterns should be applied where they improve the code structure, rather than adding unnecessary complexity.

The final objective is to develop a functional and maintainable backend that can be integrated with the Next.js frontend and extended with additional social media features in the future.
