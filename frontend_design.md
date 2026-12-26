# snapspace – Frontend Development Plan

## 1. Introduction

The aim of this project is to develop the frontend of **snapspace**, a social media application similar to Instagram where users can create accounts, share photos and 24-hour stories, interact with posts, explore content, and connect with other users.

The frontend will be built with Next.js (App Router) and JavaScript, styled with Tailwind CSS, and connected to the Node.js/Express.js backend through REST APIs using Axios with HTTP-only cookie credentials.

## 2. Technologies Used

| Technology | Usage |
|---|---|
| Next.js (App Router) | Frontend framework and routing |
| JavaScript | Application logic (no TypeScript) |
| Tailwind CSS | Styling and responsive design |
| Axios | API requests (`withCredentials: true`) |
| React Context API | Global authentication state |
| Lucide React | Crisp UI icons (replacing SVG placeholder glyphs) |
| React Hooks | Component state, effects, and refs |

## 3. Application Pages

### 3.1 Login Page (`/login`)

Matches [`08_Mobile_Login.svg`](Figma_Design/08_Mobile_Login.svg) (with a centered card layout on desktop).

Required elements:
- `Email or username` input field (`identifier`).
- Password field with **Show / Hide** toggle button.
- `Log in` button (shows loading state while submitting).
- Link to the registration page (`/register`).

After successful login, redirect the user to `/` (Home Feed).

### 3.2 Registration Page (`/register`)

Required fields:
- Full name (`2–50` characters).
- Username (`3–30` characters, lowercase letters, numbers, `.` and `_`).
- Email address.
- Password (minimum `8` characters, with Show/Hide toggle).
- Confirm password (validated client-side before submission).

### 3.3 Home Page (`/`)

Matches [`01_Desktop_Home_Feed.svg`](Figma_Design/01_Desktop_Home_Feed.svg) and [`05_Mobile_Home_Feed.svg`](Figma_Design/05_Mobile_Home_Feed.svg).

Contains:
- **Navigation Sidebar (Desktop):** `Home`, `Search`, `Explore`, `Notifications`, `Create`, `Profile`, `Log out`, plus current user summary with avatar at the bottom.
- **Top Header:** `Home` title and search input on desktop; `snapspace` brand header on mobile.
- **Stories Section (`StoryList`):** Horizontally scrollable 24-hour story avatars with gradient ring (`#FCAF45 → #DD2A7B → #8134AF`).
- **Post Feed (`PostCard`):** Avatar, username, optional location & relative timestamp, `•••` post menu (Edit/Delete for owner, Copy link), image (with `altText`), actions (Like, Comment, Share copy-link, Bookmark/Save), `"Liked by <user> and N others"` summary, caption (with clickable `#hashtags`), comment count link, and quick `Add a comment…` input.
- **Right Column (Desktop):** Current user account card, `Suggested for you` list with `Follow` buttons, and `© 2026 SNAPSPACE` footer.

### 3.4 Explore Page (`/explore`)

Matches [`02_Desktop_Explore.svg`](Figma_Design/02_Desktop_Explore.svg) and [`06_Mobile_Explore.svg`](Figma_Design/06_Mobile_Explore.svg).

Required elements:
- Search bar (`Search posts, people, places and tags`) with debounced input.
- 4 filter chips on both desktop and mobile: `For you`, `People`, `Places`, `Tags`.
- Non-overlapping responsive grid (4-column masonry on desktop, 2-column grid on mobile) linking each post to `/post/[id]`.

### 3.5 Create Post Page (`/create`)

Matches [`04_Desktop_Create_Post.svg`](Figma_Design/04_Desktop_Create_Post.svg) (responsive stacked layout on mobile).

Required functionality:
- Drag-and-drop or file picker (`JPEG`, `PNG`, `WebP`, max `5 MB`).
- Live image preview with option to remove or change the image.
- Caption textarea with live `0/2,200` character counter.
- Optional `Location` input (max `100` characters).
- Optional `Alt text / Accessibility` input (max `300` characters).
- `Share` button remains **disabled** (`#B2DFFC`) until a valid image is selected.

### 3.6 User Profile Page (`/profile/[username]`)

Matches [`03_Desktop_Profile.svg`](Figma_Design/03_Desktop_Profile.svg) and [`07_Mobile_Profile.svg`](Figma_Design/07_Mobile_Profile.svg).

Displays:
- Large profile picture, username, full name, bio.
- Stats: posts count, followers count, following count (clicking opens `UserListModal`).
- **Own profile:** `Edit profile` button (opens `EditProfileModal` with profile edit, profile picture upload, change password, and delete account) and `Share profile` button (copies profile URL to clipboard — no backend call needed). Mobile header also includes a `Log out` action.
- **Other user's profile:** `Follow` / `Unfollow` toggle button.
- **Tabs (consistent on desktop & mobile):** `POSTS`, `SAVED` (own profile only), `LIKED` (own profile only).

### 3.7 Search Page (`/search`)

Dedicated user search page matching the sidebar `Search` link:
- Debounced search input querying `GET /api/users/search?q=`.
- Results showing avatar, username, full name, and `Follow`/`Following` button.

### 3.8 Post Detail Page (`/post/[id]`)

- Full-resolution image, caption, location, alt text, likes summary, bookmark toggle, and share link.
- Complete paginated comment list with add, edit (owner), and delete (comment owner or post owner).
- Owner menu to edit caption/location/alt text or delete post.

### 3.9 Notifications Page (`/notifications`)

- Lists `follow`, `like`, and `comment` activity with actor avatar, username, message, thumbnail (when post-related), timestamp, and read/unread indicator.
- Actions to mark a single notification as read or `Mark all as read`.

## 4. Project Folder Structure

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
│   │   ├── page.js                    # Home feed
│   │   ├── globals.css
│   │   │
│   │   ├── login/
│   │   │   └── page.js
│   │   │
│   │   ├── register/
│   │   │   └── page.js
│   │   │
│   │   ├── search/
│   │   │   └── page.js
│   │   │
│   │   ├── explore/
│   │   │   └── page.js
│   │   │
│   │   ├── create/
│   │   │   └── page.js
│   │   │
│   │   ├── post/
│   │   │   └── [id]/
│   │   │       └── page.js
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
│   │   ├── MobileNavbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   ├── StoryList.jsx
│   │   ├── PostCard.jsx
│   │   ├── PostActions.jsx
│   │   ├── PostGrid.jsx
│   │   ├── CommentSection.jsx
│   │   ├── CreatePostForm.jsx
│   │   ├── SuggestedUsers.jsx
│   │   ├── ProfileHeader.jsx
│   │   ├── ProfileTabs.jsx
│   │   ├── EditProfileModal.jsx
│   │   ├── UserListModal.jsx
│   │   ├── NotificationItem.jsx
│   │   ├── SearchBar.jsx
│   │   ├── LoadingSkeleton.jsx
│   │   └── ErrorMessage.jsx
│   │
│   ├── context/
│   │   └── AuthContext.js
│   │
│   ├── services/
│   │   └── api.js
│   │
│   ├── hooks/
│   │   └── useDebounce.js
│   │
│   └── utils/
│       └── formatDate.js
│
├── .env.example
├── .env.local
├── jsconfig.json
├── next.config.mjs                    # images.remotePatterns for Cloudinary
└── package.json
```

## 5. Main Components

| Component | Responsibility |
|---|---|
| `Sidebar` | Desktop left navigation (`Home`, `Search`, `Explore`, `Notifications`, `Create`, `Profile`, `Log out`) + user footer |
| `Header` | Desktop top title & search bar; mobile `snapspace` brand header (plus `Log out` on profile) |
| `MobileNavbar` | Bottom 5-icon navigation on mobile (`Home`, `Explore/Search`, `Create`, `Notifications`, `Profile`) |
| `ProtectedRoute` | Redirects unauthenticated users to `/login` once `AuthContext` finishes checking `/auth/me` |
| `StoryList` | Horizontal scrollable 24-hour stories strip with gradient rings |
| `PostCard` | Renders a post card (header, image, actions, likes preview, caption, comments preview) |
| `PostActions` | Like/unlike, comment link, share copy-link, and bookmark/save toggle |
| `PostGrid` | Reusable image grid for Profile tabs and Explore results |
| `CommentSection` | Displays, adds, edits, and deletes comments |
| `CreatePostForm` | Drag-and-drop image picker, preview, caption counter (`0/2,200`), location, alt text, disabled `Share` |
| `SuggestedUsers` | Right-column follow suggestions on desktop home feed |
| `ProfileHeader` | Avatar, stats, bio, `Edit profile`/`Share profile` or `Follow`/`Unfollow` |
| `ProfileTabs` | `POSTS`, `SAVED`, `LIKED` tab switcher |
| `EditProfileModal` | Update profile info, upload avatar, change password, delete account |
| `UserListModal` | Displays followers, following, or post likers |
| `NotificationItem` | Single activity row with read/unread state |
| `SearchBar` | Reusable debounced search input |
| `LoadingSkeleton` / `ErrorMessage` | Consistent loading and error UI states |

## 6. Design System (Aligned with `Figma_Design/`)

- **Font:** `Inter` (loaded via `next/font/google`).
- **Icons:** `lucide-react` (replaces any placeholder symbols from wireframes: `Home`, `Search`, `Compass`, `Heart`, `MessageCircle`, `Send`, `Bookmark`, `PlusSquare`, `User`, `LogOut`, `MoreHorizontal`, `Eye`, `EyeOff`).
- **Color Tokens:**
  - Desktop canvas background: `#F8F9FA`
  - Surfaces (cards, sidebar, mobile pages): `#FFFFFF`
  - Input & pill fills: `#FAFAFA`, `#F7F8FA`, `#F4F6F8`, `#F1F2F4`, `#F2F3F5`, `#F3F4F6`, `#EFEFEF`
  - Borders & dividers: `#E7E7E7`, `#E8E8E8`, `#E4E4E4`, `#E2E2E2`, `#DBDBDB`
  - Primary text: `#262626`
  - Secondary text: `#555555`, `#777777`
  - Muted text / placeholders: `#8A8A8A`, `#999999`, `#A0A0A0`, `#B0B0B0`
  - Primary CTA blue: `#0095F6` (disabled: `#B2DFFC`)
  - Active filter chip: `#E9F4FF` background / `#0077CC` text
  - Story ring gradient: `#FCAF45 → #DD2A7B → #8134AF`

## 7. API Integration

Configure the API URL in `.env.local` (never hardcode it in components):

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Axios instance (`src/services/api.js`) **must** send cookies:

```javascript
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true
});

export default api;
```

### Endpoint Contract (Synced with `backend_design.md` §10)

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Login with `identifier` (email/username) & `password` |
| POST | `/auth/logout` | Logout (clear auth cookie) |
| GET | `/auth/me` | Restore authenticated user session |
| PATCH | `/auth/change-password` | Change password |
| GET | `/users/username/:username` | Load profile page (`/profile/[username]`) |
| GET | `/users/:id` | Get user by ID |
| PATCH | `/users/profile` | Update `fullName`, `username`, `bio` |
| PATCH | `/users/profile-image` | Upload/replace profile image |
| GET | `/users/search?q=` | Search users |
| GET | `/users/suggestions` | Load desktop `Suggested for you` |
| GET | `/users/me/saved-posts` | Load Profile **SAVED** tab |
| GET | `/users/me/liked-posts` | Load Profile **LIKED** tab |
| DELETE | `/users/account` | Delete account |
| POST | `/posts` | Create post (`multipart/form-data`) |
| GET | `/posts/feed` | Get home feed (paginated) |
| GET | `/posts/explore` | Get/filter Explore posts (`for-you`, `people`, `places`, `tags`) |
| GET | `/posts/:id` | Get single post detail |
| PATCH | `/posts/:id` | Update post caption/location/alt text |
| DELETE | `/posts/:id` | Delete post |
| GET | `/posts/user/:userId` | Get user's posts |
| POST / DELETE | `/posts/:id/like` | Like / unlike post |
| GET | `/posts/:id/likes` | Get users who liked a post |
| POST / DELETE | `/posts/:id/save` | Save / unsave (bookmark) post |
| POST | `/posts/:id/comments` | Add comment |
| GET | `/posts/:id/comments` | Get paginated comments |
| PATCH | `/comments/:id` | Edit comment |
| DELETE | `/comments/:id` | Delete comment |
| POST / DELETE | `/users/:id/follow` | Follow / unfollow user |
| GET | `/users/:id/followers` | Get followers list |
| GET | `/users/:id/following` | Get following list |
| GET | `/users/:id/follow-status` | Check follow status |
| POST | `/stories` | Create 24-hour story |
| GET | `/stories/feed` | Get active stories |
| DELETE | `/stories/:id` | Delete story |
| GET | `/notifications` | Get notifications & unread count |
| PATCH | `/notifications/:id/read` | Mark notification as read |
| PATCH | `/notifications/read-all` | Mark all notifications as read |

## 8. State Management & Next.js App Router Notes

- Add `"use client";` at the top of components using React hooks (`useState`, `useEffect`, `useContext`, `useRef`), event handlers, or `AuthContext`.
- On mount, `AuthContext` calls `GET /api/auth/me` to hydrate the authenticated user session from the HTTP-only cookie and exposes `{ user, loading, login, register, logout, refreshUser }`.
- `ProtectedRoute` wraps authenticated pages and redirects to `/login` when `!loading && !user`.
- Configure `next.config.mjs` with `images.remotePatterns` allowing `res.cloudinary.com` so `next/image` renders uploaded images cleanly.

## 9. Form Validation and Error Handling

Validate before sending requests and display inline backend errors cleanly:
- Empty required fields, invalid email/username format (`^[a-z0-9._]{3,30}$`), password `< 8` chars, password mismatch.
- File type (`JPEG`/`PNG`/`WebP`) and file size (`≤ 5 MB`) checks on upload.
- Character limits matching the backend (`bio` 150, `caption` 2,200, `location` 100, `altText` 300, `comment` 1,000).
- Clear feedback for `401`, `403`, `404`, `409`, `422`, `429`, and network errors, plus loading indicators/skeletons during requests.

## 10. Responsive Design

| Viewport | Layout |
|---|---|
| Desktop (`≥ 1024px`) | Left sidebar (`244px`) + central feed + right suggestions column |
| Tablet (`768–1023px`) | Compact navigation + responsive centered feed |
| Mobile (`< 768px`) | Top `snapspace` header + bottom 5-icon navbar + full-width cards + 2-col Explore grid / 3-col Profile grid |

## 11. Development Sequence

1. Initialize Next.js (App Router, JS) + Tailwind CSS + `Inter` font + `lucide-react` + `axios` + Cloudinary `next.config.mjs`.
2. Build `api.js` (`withCredentials: true`), `AuthContext`, and `ProtectedRoute`.
3. Build shared layout (`Sidebar`, `Header`, `MobileNavbar`, loading/error states).
4. Build `/login` and `/register` pages (with email/username login and Show/Hide password).
5. Build `/` Home feed (`StoryList`, `PostCard`, `PostActions`, `SuggestedUsers`).
6. Build `/create` page (`CreatePostForm` with preview, caption counter, location, alt text, disabled `Share`).
7. Build `/profile/[username]` (`ProfileHeader`, `ProfileTabs` for `POSTS`/`SAVED`/`LIKED`, `EditProfileModal`, `UserListModal`).
8. Build `/explore` (4 filter chips, non-overlapping masonry grid) and `/search` (debounced user search).
9. Build `/post/[id]` (detail + full comments CRUD) and `/notifications` (read/unread actions).
10. End-to-end integration testing across desktop, tablet, and mobile viewports.

## 12. Four-Part Implementation Plan

Frontend implementation is divided into four sequential, end-to-end deliverable parts aligned directly with `backend_design.md` §22.

### Summary Roadmap

| Part | Title | Backend Dependency | Status | Primary Deliverables |
|---|---|---|---|---|
| **Part 1** | Foundation, Design System, Auth & User Management | Backend Part 1 (`Completed`) | `Completed` | Next.js setup, design tokens, Axios + `AuthContext`, shell layout, `/login`, `/register`, `/search`, `/profile/[username]`, `EditProfileModal` |
| **Part 2** | Posts, Home Feed, Explore & Post Detail | Backend Part 2 (`Pending`) | `Completed` | `/create`, `CreatePostForm`, `PostCard`, `PostGrid`, `EditPostModal`, `/` feed, `/explore` (4 filters + masonry grid), `/post/[id]`, Profile `POSTS` tab |
| **Part 3** | Social Interactions | Backend Part 3 (`Pending`) | `Completed` | `FollowButton`, `PostActions`, `CommentSection`, `SuggestedUsers`, `UserListModal`, Follow/Unfollow toggles, Profile `SAVED` & `LIKED` tabs |
| **Part 4** | Stories, Notifications & Final Polish | Backend Part 4 (`Pending`) | `Completed` | `NotificationContext`, `StoryList` + `StoryModal`, `NotificationItem`, `/notifications`, unread badge, responsive QA & final polish |

---

### Part 1 – Foundation, Design System, Auth & User Management (`Completed`)

- **Backend dependency:** Backend Part 1 (`auth` + `users` endpoints).
- **Goal:** Establish the Next.js architecture, Figma-aligned design tokens, HTTP-only cookie authentication flow, reusable responsive navigation shell, user search, and full own-profile management.
- **Files created:**
  - *Configuration:* `package.json`, `next.config.mjs` (Cloudinary `res.cloudinary.com` `remotePatterns`), `postcss.config.mjs`, `jsconfig.json`, `.env.example`, `.env.local`, `.gitignore`, `public/images/.gitkeep`.
  - *Styling & Root:* `src/app/globals.css` (Tailwind v4 theme tokens from `Figma_Design/`, `.story-ring` gradient), `src/app/layout.js` (`Inter` via `next/font/google` + `AuthProvider`).
  - *Infrastructure:* `src/services/api.js` (Axios with `withCredentials: true`), `src/context/AuthContext.js` (`user`, `setUser`, `loading`, `login`, `register`, `logout`, `refreshUser`), `src/hooks/useDebounce.js`.
  - *Utilities:* `src/utils/formatDate.js` (`formatRelativeTime`, `formatCount`), `src/utils/apiError.js` (`getApiErrorMessage`, `getApiFieldErrors`), `src/utils/validators.js` (`USERNAME_REGEX`, `EMAIL_REGEX`, `LIMITS`, `validateImageFile`).
  - *Shared components:* `ProtectedRoute.jsx`, `AppShell.jsx`, `Sidebar.jsx` (`244px` desktop, `76px` tablet icon rail), `Header.jsx` (desktop title/search, mobile `snapspace` brand + optional `Log out`), `MobileNavbar.jsx` (5-icon bottom bar), `Avatar.jsx` (image + pastel initials fallback), `SearchBar.jsx`, `LoadingSkeleton.jsx` (`PageLoader`, `UserListSkeleton`, `ProfileSkeleton`), `ErrorMessage.jsx` (`inline` + `card` variants).
  - *Profile components:* `ProfileHeader.jsx` (`Edit profile`, `Share profile` copy-link, responsive stats layout), `ProfileTabs.jsx` (`POSTS`, `SAVED`, `LIKED`), `EditProfileModal.jsx` (tabs: `Edit profile` + avatar upload, `Password`, `Account` delete confirmation).
  - *Pages:* `/login`, `/register`, `/` (starter authenticated shell + desktop right account column), `/search` (debounced user search + pagination), `/profile/[username]`, plus lightweight placeholder shells for `/explore`, `/create`, and `/notifications`.
- **API endpoints wired:**
  - `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`, `PATCH /auth/change-password`.
  - `GET /users/username/:username`, `PATCH /users/profile`, `PATCH /users/profile-image`, `GET /users/search?q=&page=&limit=`, `DELETE /users/account`.
- **Validation & UX handled:**
  - Client-side + server-side (`422` field errors) validation for `fullName` (2–50), `username` (`^[a-z0-9._]{3,30}$`), `email`, `password` (≥ 8), confirm password mismatch, and `bio` (≤ 150).
  - Image upload check (`JPEG`/`PNG`/`WebP`, ≤ `5 MB`) with live preview and `ObjectURL` cleanup.
  - Username-typed confirmation before account deletion.
  - Graceful `401`, `403`, `404`, `409`, `422`, `429`, and network error messaging.
  - `useSearchParams()` wrapped in `<Suspense>` on `/search`.
- **Verification checklist:**
  - [x] `npm install` completes cleanly with no missing peer dependencies.
  - [x] `next build` passes with 0 errors across all routes.
  - [ ] Manual E2E test against running Backend Part 1 (register → login → session reload → edit profile/avatar → change password → search → delete account).

---

### Part 2 – Posts, Home Feed, Explore & Post Detail (`Completed`)

- **Backend dependency:** Backend Part 2 (`posts` module).
- **Goal:** Enable users to publish photo posts, browse the home feed, discover content on `/explore` with filters, view/edit/delete individual posts, and see real posts on profile pages.
- **Files to create / update:**
  - *New components:*
    - `src/components/CreatePostForm.jsx` — drag-and-drop & click file picker, instant preview, remove/replace image, caption textarea with live `0/2,200` counter, optional `location` (`≤ 100`), optional `altText` (`≤ 300`), `Share` CTA disabled (`#B2DFFC`) until a valid image is selected, upload progress/loading state.
    - `src/components/PostCard.jsx` — author header (avatar, username, optional location, relative timestamp, `•••` menu with Edit/Delete for owner & Copy link), image with `altText`, caption with clickable `#hashtag` links (routes to `/explore?filter=tags&q=<tag>`), placeholder hook for Part 3 `PostActions` & comments preview.
    - `src/components/PostGrid.jsx` — reusable responsive grid supporting `profile` mode (3-column square grid) and `explore` mode (4-column non-overlapping masonry on desktop, 2-column grid on mobile) with hover stats overlay and links to `/post/[id]`.
    - `src/components/EditPostModal.jsx` — owner modal to edit `caption`, `location`, and `altText` (`PATCH /posts/:id`) with confirmation dialog for `DELETE /posts/:id`.
  - *Pages to replace / add:*
    - `src/app/create/page.js` — replace placeholder with `CreatePostForm`; redirect to `/post/[id]` or `/` on publish.
    - `src/app/page.js` — replace welcome card with paginated `PostCard` feed from `GET /posts/feed?page=&limit=10` (with empty state linking to `/create` and `/explore`, plus `Load more` pagination / optional infinite scroll).
    - `src/app/explore/page.js` — replace placeholder with debounced `SearchBar`, 4 filter chips (`For you` → `for-you`, `People` → `people`, `Places` → `places`, `Tags` → `tags`; active `#E9F4FF`/`#0077CC`), URL query sync (`?filter=&q=`), and `PostGrid` (or user cards when `People` filter is active).
    - `src/app/post/[id]/page.js` — new dynamic post detail route showing full-resolution image, metadata, owner edit/delete menu, copy link, and comment section mount point for Part 3.
    - `src/app/profile/[username]/page.js` — populate the `POSTS` tab using `GET /posts/user/:userId?page=&limit=12` and update `postsCount`.
  - *Shared updates:*
    - `src/components/LoadingSkeleton.jsx` — add `PostCardSkeleton` and `PostGridSkeleton`.
- **API endpoints wired:**
  - `POST /posts` (`multipart/form-data`, field name `image`), `GET /posts/feed`, `GET /posts/explore?filter=&q=&page=&limit=`, `GET /posts/:id`, `PATCH /posts/:id`, `DELETE /posts/:id`, `GET /posts/user/:userId`.
- **Validation & UX details:**
  - Strict client-side checks matching backend: JPEG/PNG/WebP, max `5 MB`, `caption` ≤ 2,200, `location` ≤ 100, `altText` ≤ 300.
  - Proper cleanup of `URL.createObjectURL` previews on image removal/unmount.
  - Confirm dialog before deleting a post; handle `403` (non-owner) and `404` (deleted/missing post) cleanly.
  - Ensure masonry/grid tiles never overlap and maintain crisp aspect ratios across breakpoints (`390px`, `768px`, `1440px`).
- **Verification checklist:**
  - [ ] Upload valid image with caption, `#tags`, location, and alt text → appears on `/`, `/explore`, and `/profile/[username]`.
  - [ ] Invalid file type / >5 MB file displays inline error and keeps `Share` disabled.
  - [ ] Clicking `#hashtag` opens `/explore?filter=tags&q=<tag>` with matching results.
  - [ ] Owner can edit caption/location/alt text and delete post; non-owner cannot see edit/delete actions.
  - [ ] `next build` passes with 0 errors.

---

### Part 3 – Social Interactions (`Completed`)

- **Backend dependency:** Backend Part 3 (`likes`, `savedPosts`, `comments`, `follows`, `suggestions`, enriched profile & feed counts).
- **Goal:** Add full engagement and social graph features across feed cards, post detail pages, search results, and user profiles with optimistic/responsive UI feedback.
- **Files to create / update:**
  - *New components:*
    - `src/components/PostActions.jsx` — Like/Unlike heart toggle (`#ED4956` when liked), Comment link/focus trigger, Share button (copies `/post/[id]` link with `"Copied!"` toast/feedback), Bookmark/Save toggle, and `"Liked by <username> and N others"` clickable summary (opens `UserListModal` with likers).
    - `src/components/CommentSection.jsx` — paginated comment list (`GET /posts/:id/comments`), add comment form (`≤ 1,000` chars with validation), inline edit (comment owner only, `PATCH /comments/:id`), delete (comment owner or post owner, `DELETE /comments/:id`).
    - `src/components/SuggestedUsers.jsx` — right-column `Suggested for you` list on desktop `/` using `GET /users/suggestions`, with inline `Follow` / `Following` toggle button and profile links.
    - `src/components/UserListModal.jsx` — reusable modal supporting 3 modes (`followers`, `following`, `likers`) with pagination (`Load more`), avatar/username/full name links, and inline follow/unfollow toggles.
  - *Components & pages to update:*
    - `src/components/PostCard.jsx` — mount `PostActions`, `"View all N comments"` link to `/post/[id]`, and quick inline `Add a comment…` submission form.
    - `src/app/post/[id]/page.js` — mount `PostActions` and full `CommentSection`.
    - `src/app/page.js` — mount `SuggestedUsers` in the right desktop column and sync follow actions cleanly.
    - `src/components/ProfileHeader.jsx` — replace disabled Part 1 `Follow` button with active `Follow` / `Unfollow` toggle (`POST` / `DELETE /users/:id/follow`), make `followers` & `following` counts clickable to open `UserListModal`.
    - `src/app/profile/[username]/page.js` — fetch live `postsCount`, `followersCount`, `followingCount`, `isFollowing`; populate `SAVED` tab (`GET /users/me/saved-posts`) and `LIKED` tab (`GET /users/me/liked-posts`) on own profile.
    - `src/app/search/page.js` — add inline `Follow` / `Following` toggle alongside each search result row.
- **API endpoints wired:**
  - `POST / DELETE /posts/:id/like`, `GET /posts/:id/likes`.
  - `POST / DELETE /posts/:id/save`.
  - `POST /posts/:id/comments`, `GET /posts/:id/comments`, `PATCH /comments/:id`, `DELETE /comments/:id`.
  - `POST / DELETE /users/:id/follow`, `GET /users/:id/followers`, `GET /users/:id/following`, `GET /users/:id/follow-status`.
  - `GET /users/suggestions`, `GET /users/me/saved-posts`, `GET /users/me/liked-posts`.
- **Validation & UX details:**
  - Optimistic UI updates for like, save, and follow toggles with automatic rollback + inline error feedback if the API fails.
  - Prevent duplicate double-click requests while a toggle mutation is in flight.
  - Hide `SAVED` and `LIKED` tabs on other users' profiles; enforce comment character limit (`1–1,000`).
  - Handle empty states cleanly for zero likes, zero comments, zero followers/following, zero saved/liked posts.
- **Verification checklist:**
  - [ ] Like/unlike updates heart state, count, `likedByPreview`, and own Profile `LIKED` tab.
  - [ ] Save/unsave updates bookmark state and own Profile `SAVED` tab.
  - [ ] Comment add, edit (owner only), and delete (comment owner or post owner) update count immediately.
  - [ ] Follow/unfollow updates counts, `SuggestedUsers`, `/search`, and `UserListModal` lists.
  - [ ] `next build` passes with 0 errors.

---

### Part 4 – Stories, Notifications & Final Polish (`Completed`)

- **Backend dependency:** Backend Part 4 (`stories`, `notifications`, full deletion cascades).
- **Goal:** Complete the MVP with 24-hour image stories, activity notifications with unread tracking, and comprehensive responsive/accessibility/edge-case verification across the entire app.
- **Files to create / update:**
  - *New components:*
    - `src/components/StoryList.jsx` — horizontally scrollable strip matching `01_Desktop_Home_Feed.svg` and `05_Mobile_Home_Feed.svg`, `"Your story"` tile with `+` trigger when no active story, gradient ring (`#FCAF45 → #DD2A7B → #8134AF`) around active stories.
    - `src/components/StoryModal.jsx` — create story upload modal (`JPEG`/`PNG`/`WebP`, ≤ `5 MB`, live preview) + full-screen/card story viewer (progress bar, prev/next navigation, author header, relative timestamp, owner `Delete story` button).
    - `src/components/NotificationItem.jsx` — renders `follow`, `like`, and `comment` activity rows with sender avatar, username link, message, post thumbnail (for `like`/`comment`), relative timestamp, unread dot (`#0095F6`), and click-to-mark-read navigation.
  - *Components & pages to update:*
    - `src/app/page.js` — mount `StoryList` above the post feed.
    - `src/app/notifications/page.js` — replace placeholder with paginated `GET /notifications`, unread count header, `Mark all as read` button, single-item mark-as-read on click, empty state, and `Load more`.
    - `src/components/Sidebar.jsx` & `src/components/MobileNavbar.jsx` — fetch/sync unread notification count and render a subtle unread badge dot/counter on the `Notifications` nav item.
    - `src/context/AuthContext.js` (or lightweight `NotificationContext`) — optional shared `unreadCount` refresh helper so marking notifications read clears badges immediately without full reload.
- **API endpoints wired:**
  - `POST /stories` (`multipart/form-data`), `GET /stories/feed`, `DELETE /stories/:id`.
  - `GET /notifications?page=&limit=`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all`.
- **Final Polish & QA Checklist:**
  - [ ] Stories upload, display in gradient-ring order, advance smoothly, and owner can delete.
  - [ ] Notifications appear for `follow`, `like`, and `comment`; self-actions produce no notification; unread badge updates on mark-read / mark-all-read.
  - [ ] Full responsive audit on Mobile (`390px`), Tablet (`768px`), and Desktop (`1440px`) against all 8 SVGs in `Figma_Design/`.
  - [ ] Keyboard accessibility pass (`Escape` closes modals, focus states visible, semantic `aria-label`s on icon buttons).
  - [ ] Verify expired session (`401`) redirects cleanly to `/login`, network failure shows retry UI, and deleting an account cleans up session state properly.
  - [ ] Final production build (`next build`) passes cleanly with zero errors.

## 13. Out of Scope (Phase 2 / Future Enhancements)

- Google / social OAuth sign-in.
- Forgot password / reset email flow.
- Direct messages (DMs) and real-time WebSocket updates.
- Video posts / Reels and multi-image carousels.
- Static legal/marketing pages (About, Help, Press, Privacy, Terms).

## 14. Expected Outcome

A modular, responsive **snapspace** frontend whose pages, components, design tokens, validation limits, and API contracts match both `Figma_Design/` and `backend_design.md` with zero contradictions.