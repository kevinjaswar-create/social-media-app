# ✦ Pulse — Mini Social Media Platform

A full-stack social media platform built with Node.js, Express, MongoDB, and Vanilla JS. Features a modern dark-mode UI with amber accents.

---

## 🚀 Features

- **Authentication** — JWT-based register/login/logout with bcrypt password hashing
- **User Profiles** — Custom avatar, bio, username; follow/unfollow users
- **Posts** — Create, edit, delete posts with optional image upload and caption
- **Comments** — Add/delete comments under any post
- **Likes** — Like/unlike posts with real-time count updates
- **Feed** — Home feed from followed users + global Explore feed
- **Search** — Search users by username or posts by caption
- **Notifications** — Follow, like, and comment notifications with unread badge
- **Dashboard** — Personal analytics (total posts, likes received, followers, following)
- **Dark/Light Mode** — Toggleable theme with persistence
- **Responsive** — Mobile-friendly with bottom navigation bar

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| File Uploads | Multer |
| Frontend | HTML5 + CSS3 + Vanilla JS |
| Fonts | Playfair Display + DM Sans |

---

## 📁 Project Structure

```
social-media-app/
│
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Register, Login, Me
│   │   ├── userController.js     # Profile, Follow, Search
│   │   ├── postController.js     # CRUD, Like, Feed, Search
│   │   ├── commentController.js  # Add, Delete comments
│   │   └── notificationController.js
│   ├── middleware/
│   │   ├── auth.js               # JWT protect middleware
│   │   ├── upload.js             # Multer file upload
│   │   └── errorHandler.js       # Global error handler
│   ├── models/
│   │   ├── User.js
│   │   ├── Post.js
│   │   ├── Comment.js
│   │   └── Notification.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── posts.js
│   │   ├── comments.js
│   │   └── notifications.js
│   ├── utils/
│   │   └── generateToken.js
│   ├── uploads/                  # Uploaded media files (auto-created)
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── css/
│   │   └── style.css             # Complete design system
│   └── js/
│       ├── api.js                # API fetch wrapper
│       ├── app.js                # Shared state, icons, utilities
│       └── main.js               # Pages, navigation, post logic
│
├── pages/
│   ├── login.html
│   └── register.html
│
├── index.html                    # Main app shell
└── README.md
```

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** v16+ 
- **MongoDB** running locally (or a MongoDB Atlas connection string)

### 1. Clone / Extract the project
```bash
cd social-media-app
```

### 2. Install backend dependencies
```bash
cd backend
npm install
```

### 3. Configure environment variables
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/socialmedia
JWT_SECRET=change_this_to_a_long_random_string
JWT_EXPIRE=7d
NODE_ENV=development
```

### 4. Start the backend server
```bash
npm start
# or for development with auto-reload:
npm run dev
```

You should see:
```
✅ MongoDB Connected: localhost
🚀 Server running on http://localhost:5000
```

### 5. Open the frontend

Open `index.html` in your browser, or serve it with a simple server:

```bash
# From the project root (social-media-app/)
npx serve .
# Then open http://localhost:3000
```

Or use the VS Code Live Server extension.

---

## 🌐 API Reference

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | ❌ |
| POST | `/api/auth/login` | Login user | ❌ |
| GET  | `/api/auth/me` | Get current user | ✅ |

### Users
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET  | `/api/users/profile/:id` | Get user profile + post count | ✅ |
| PUT  | `/api/users/profile` | Update own profile / avatar | ✅ |
| POST | `/api/users/follow/:id` | Follow a user | ✅ |
| POST | `/api/users/unfollow/:id` | Unfollow a user | ✅ |
| GET  | `/api/users/search?q=` | Search users by username | ✅ |
| GET  | `/api/users/:id/followers` | Get followers list | ✅ |
| GET  | `/api/users/:id/following` | Get following list | ✅ |

### Posts
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST   | `/api/posts` | Create post (multipart/form-data) | ✅ |
| GET    | `/api/posts` | All posts (paginated) | ✅ |
| GET    | `/api/posts/feed` | Feed from followed users | ✅ |
| GET    | `/api/posts/search?q=` | Search posts by caption | ✅ |
| GET    | `/api/posts/user/:userId` | Get posts by user | ✅ |
| GET    | `/api/posts/:id` | Single post | ✅ |
| PUT    | `/api/posts/:id` | Edit own post | ✅ |
| DELETE | `/api/posts/:id` | Delete own post | ✅ |
| POST   | `/api/posts/like/:id` | Like a post | ✅ |
| POST   | `/api/posts/unlike/:id` | Unlike a post | ✅ |

### Comments
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST   | `/api/comments/:postId` | Add comment | ✅ |
| DELETE | `/api/comments/:id` | Delete own comment | ✅ |

### Notifications
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/notifications` | Get notifications | ✅ |
| PUT | `/api/notifications/read` | Mark all as read | ✅ |
| GET | `/api/notifications/unread-count` | Unread count | ✅ |

---

## 🔐 Security Features

- **JWT authentication** — Stateless, signed tokens
- **bcrypt password hashing** — 12 salt rounds
- **Input validation** — Mongoose schema-level + controller-level
- **CORS configured** — Restrict origins in production
- **XSS protection** — All user content HTML-escaped before rendering
- **Duplicate prevention** — No self-follow, no duplicate likes
- **Authorization checks** — Only post/comment owners can edit/delete
- **File type validation** — Only images allowed for uploads
- **File size limit** — 5MB max per upload

---

## 🎨 Design System

The UI uses CSS custom properties for full theme support:

```css
--accent: #f5a623        /* Amber accent */
--bg: #0d0d0f            /* Deep dark background */
--bg-surface: #16161a    /* Cards / surfaces */
--font-display: 'Playfair Display'
--font-body: 'DM Sans'
```

Toggle dark/light mode with the sun/moon icon in the sidebar.

---

## 📱 Responsive Breakpoints

| Breakpoint | Layout |
|-----------|--------|
| > 900px | Feed + right sidebar widget |
| 680–900px | Single column, no widget |
| < 680px | Mobile layout with bottom navigation |

---

## 🧩 Sample `.env` File

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/socialmedia
JWT_SECRET=my_super_secret_key_replace_me
JWT_EXPIRE=7d
NODE_ENV=development
```

**In production:**
- Set `NODE_ENV=production`
- Use a strong, random `JWT_SECRET`
- Use MongoDB Atlas for the database
- Serve the frontend behind a CDN or static hosting (Netlify, Vercel)
- Point `API_BASE` in `frontend/js/api.js` to your production server URL

---

## 📝 Notes

- Uploaded files are stored in `backend/uploads/` and served at `http://localhost:5000/uploads/`
- The frontend's `API_BASE` in `api.js` defaults to `http://localhost:5000/api` — update this for production
- Notification polling runs every 30 seconds to check for unread counts
- The app uses a single-page navigation pattern (no page reloads after initial load)

---

Made with ✦ by Pulse
