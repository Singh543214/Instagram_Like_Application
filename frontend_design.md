# Social Media Application – Frontend Development Plan

## 1. Introduction

The aim of this project is to develop a social media application similar to Instagram, where users can create accounts, share photos, interact with posts, and connect with other users.

The frontend will be developed using Next.js and JavaScript. The interface will be simple, responsive, and easy to navigate. The application will communicate with a Node.js and Express.js backend through REST APIs.

The main focus is to build a clean user interface and organize the code in a way that makes future changes easier.

## 2. Technologies Used

The following technologies will be used for frontend development:

| Technology | Usage |
|---|---|
| Next.js | Frontend framework |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive design |
| Axios | API requests |
| React Context API | Managing authentication state |
| Lucide React | Icons |
| React Hooks | Managing component state and lifecycle |

TypeScript will not be used in this project.

## 3. Application Pages

The application will consist of the following pages.

### 3.1 Login Page

The login page will allow existing users to access their accounts.

Required elements:
- Email address field.
- Password field.
- Show and hide password option.
- Login button.
- Forgot password link (if password recovery is implemented).
- Link to the registration page.

After successful login, the user will be redirected to the home page.

### 3.2 Registration Page

New users will be able to create an account.

Required fields:
- Full name.
- Username.
- Email address.
- Password.
- Confirm password.

The form should validate user input before submitting the registration request.

### 3.3 Home Page

The home page will be the main area of the application. It will display posts from users and provide options to interact with them.

The page will contain:

**Navigation Sidebar**
- Home
- Search
- Explore
- Notifications
- Create Post
- Profile
- Logout

**Stories Section**
- Display profile pictures in a horizontal layout.
- Show usernames below profile pictures.
- Allow users to scroll through available stories.

**Post Feed**

Each post should display:
- User profile picture.
- Username.
- Post creation date.
- Uploaded image.
- Like button.
- Comment button.
- Share option.
- Bookmark option (optional).
- Total likes.
- Post caption.
- Comments.

Posts should be displayed in a clean card layout.

### 3.4 Create Post Page

This page will allow users to upload and publish images.

Required functionality:
- Select an image from the device.
- Preview the selected image.
- Enter a caption.
- Remove or change the selected image.
- Publish the post.

The publish button should remain disabled until the required information is provided.

### 3.5 User Profile Page

Each user will have a separate profile page.

The profile page will display:
- Profile picture.
- Username.
- Full name.
- Biography.
- Total posts.
- Followers count.
- Following count.
- Edit Profile option.
- Follow or Unfollow button.
- User's uploaded posts.

The user's own profile should show the Edit Profile option, while other profiles should show the Follow or Unfollow option.

### 3.6 Search Page

Users should be able to search for other registered users.

The page will include:
- Search input field.
- Search results.
- User profile pictures.
- Usernames.
- Follow buttons.

Search results should update based on the entered username.

### 3.7 Notifications Page

This page will display activities related to the logged-in user.

Examples:
- Someone started following the user.
- Someone liked a post.
- Someone commented on a post.

Each notification should include the username, activity, and date.

## 4. Project Folder Structure

The frontend code will be divided into separate folders to keep the application organized.

```text
frontend/
│
├── public/
│   └── images/
│
├── src/
│   │
│   ├── app/
│   │   ├── layout.js
│   │   ├── page.js
│   │   ├── globals.css
│   │   │
│   │   ├── login/
│   │   │   └── page.js
│   │   │
│   │   ├── register/
│   │   │   └── page.js
│   │   │
│   │   ├── explore/
│   │   │   └── page.js
│   │   │
│   │   ├── create/
│   │   │   └── page.js
│   │   │
│   │   ├── profile/
│   │   │   └── [username]/
│   │   │       └── page.js
│   │   │
│   │   └── notifications/
│   │       └── page.js
│   │
│   ├── components/
│   │   ├── Sidebar.jsx
│   │   ├── Header.jsx
│   │   ├── PostCard.jsx
│   │   ├── PostActions.jsx
│   │   ├── CommentSection.jsx
│   │   ├── StoryList.jsx
│   │   ├── ProfileHeader.jsx
│   │   └── MobileNavbar.jsx
│   │
│   ├── context/
│   │   └── AuthContext.js
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── hooks/
│   │
│   └── utils/
│
└── package.json
```

## 5. Main Components

The application will use reusable components wherever possible.

| Component | Responsibility |
|---|---|
| Sidebar | Main navigation |
| Header | Top navigation and search |
| PostCard | Display an individual post |
| PostActions | Handle likes, comments and sharing |
| CommentSection | Display and add comments |
| StoryList | Display user stories |
| ProfileHeader | Display user information |
| MobileNavbar | Navigation on mobile devices |

For example, the PostCard component will be reused for every post in the home feed instead of writing the same layout multiple times.

## 6. Frontend Design

The interface should follow a simple social media layout.

### Desktop Layout

- Navigation sidebar on the left.
- Main post feed in the centre.
- Suggested users section on the right.
- Stories displayed above the posts.

### Mobile Layout

- Bottom navigation bar.
- Full-width post cards.
- Horizontally scrollable stories.
- Responsive profile image grid.
- Touch-friendly buttons and icons.

### Design Guidelines

- Use a white and light-gray background.
- Keep text readable and properly spaced.
- Use consistent button styles.
- Apply subtle borders and shadows.
- Use rounded profile pictures.
- Add hover effects where appropriate.
- Maintain the same design across all pages.

## 7. API Integration

The frontend will communicate with the backend using Axios.

The following endpoints will be used:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Create account |
| POST | /api/auth/login | User login |
| GET | /api/users/:id | Get user details |
| PUT | /api/users/profile | Update profile |
| GET | /api/posts/feed | Get home feed |
| POST | /api/posts | Create post |
| DELETE | /api/posts/:id | Delete post |
| POST | /api/posts/:id/like | Like or unlike post |
| POST | /api/posts/:id/comments | Add comment |
| POST | /api/users/:id/follow | Follow or unfollow user |

The backend URL should be stored in an environment variable instead of being written directly in every component.

## 8. State Management

React Hooks and Context API will be used to manage application state.

- `useState`: Manage form inputs, likes, comments and UI state.
- `useEffect`: Fetch data when a page or component loads.
- `useContext`: Share authentication information across components.
- `useRef`: Handle input focus and file input elements.

Authentication state should be available throughout the application.

## 9. Form Validation and Error Handling

All forms should validate user input before sending requests.

The frontend should handle:
- Empty input fields.
- Invalid email addresses.
- Password mismatch.
- Incorrect login details.
- Image upload errors.
- Network errors.
- Server-side validation errors.

Display appropriate messages so users understand what went wrong.

Loading indicators should be displayed while requests are being processed.

## 10. Responsive Design

The application should work properly on different screen sizes.

| Device | Design |
|---|---|
| Desktop | Sidebar with central feed |
| Tablet | Compact navigation and responsive feed |
| Mobile | Bottom navigation and full-width posts |

Tailwind CSS responsive utilities will be used to adjust layouts according to screen size.

## 11. Development Sequence

Frontend development will be completed in the following order:

1. Set up the Next.js project and install dependencies.
2. Configure Tailwind CSS and global styles.
3. Build the main navigation layout.
4. Develop the login and registration pages.
5. Create the home feed and PostCard component.
6. Develop the create post page.
7. Build the user profile page.
8. Implement search and notifications.
9. Connect frontend components with backend APIs.
10. Test the application on desktop and mobile devices.

## 12. Expected Outcome

After completing frontend development, users should be able to navigate through the application, create an account, log in, view posts, upload images, interact with posts, and visit user profiles.

The frontend should be modular and easy to maintain. New features should be added without unnecessarily changing existing components.

The final application should provide the basic functionality of a social media platform while keeping the implementation simple enough to understand, test, and extend.