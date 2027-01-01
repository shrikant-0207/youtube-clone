# YourTube — Full-Stack YouTube Clone

![Next.js](https://img.shields.io/badge/Next.js-15.3-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-149eca?logo=react)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8?logo=tailwindcss)
![Express](https://img.shields.io/badge/Express-5.1-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47a248?logo=mongodb)
![Firebase](https://img.shields.io/badge/Firebase-Auth_%2B_Admin-ffca28?logo=firebase)
![Cloudinary](https://img.shields.io/badge/Cloudinary-Media_Storage-3448c5?logo=cloudinary)
![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)

A production-ready, full-stack YouTube clone built with **Next.js 15**, **React 19**, **Tailwind CSS v4**, **Express 5**, **MongoDB (Mongoose)**, **Firebase Authentication + Admin SDK**, and **Cloudinary** cloud video and thumbnail storage.

---

## Overview

YourTube replicates the core YouTube experience end-to-end — from discovering and streaming videos to managing channels, uploading videos with auto-generated thumbnails, curating custom playlists, and engaging with comments, likes, dislikes, and subscriptions.

### Problem & Solution

Many tutorial YouTube clones rely on hardcoded mock arrays, lack server-side authentication, lose uploaded videos on ephemeral cloud hosts, or leave secondary controls stubbed out. YourTube solves this by combining:

- **Real MongoDB persistence** across 9 relational Mongoose models.
- **Verified Firebase ID token authentication** (`firebase-admin`) with owner-only authorization checks on every protected route.
- **Cloud media storage via Cloudinary** for durable video and thumbnail delivery (with automatic local disk fallback for offline development).
- **Complete interactive flows** across search autocomplete, categories, history, liked videos, watch later, custom playlists with autoplay queues, and responsive mobile navigation.

---

## Screenshots

### Home Feed
![Home Page](screenshots/01-home.jpg)

### Watch Page & Video Player
![Watch Page](screenshots/02-watch-player.jpg)

### Actions Bar & Comments
![Comments and Actions](screenshots/03-comments-and-actions.jpg)

### Explore Page — Light & Dark Mode
| Light Mode | Dark Mode |
|---|---|
| ![Explore Light](screenshots/04-explore-light.jpg) | ![Explore Dark](screenshots/05-explore-dark.jpg) |

### Playlist Queue (`Play all` & `Up next in playlist`)
![Playlist Watch Queue](screenshots/06-watch-playlist-queue.png)

### Channel Page
![Channel Page](screenshots/07-channel-page.png)

### Mobile Responsive View
<img src="screenshots/08-mobile-view.png" alt="Mobile View" width="320" />

---

## Key Features

- **Home & Discovery**: Category filter tabs with horizontal scroll arrows, responsive video grid, muted hover-to-play previews, duration badges, skeleton loaders, and **Load more** pagination.
- **Explore & Subscriptions**: Trending feed sorted by view count (`/explore`) and a personalized feed from subscribed channels (`/subscriptions`).
- **Watch Page & Player**: Keyboard shortcuts (`Space`/`K` play-pause, `M` mute, `F` fullscreen, `T` Theater Mode, `←`/`→` ±5s, `J`/`L` ±10s), **Theater Mode**, auto-collapsed desktop sidebar, Open Graph metadata, expandable description, **Share**, **Download**, and **Up next** queue.
- **Authentication & Security**:
  - **Google Sign-In** and **Email/Password Sign-In / Sign-Up** via Firebase Authentication.
  - Server-side **Firebase Admin SDK** ID token verification (`Authorization: Bearer <token>`) and strict ownership checks (`403 Forbidden`) on edits/deletes.
  - Security headers (`helmet`), origin-restricted CORS (`FRONTEND_URL`), and rate limiting (`express-rate-limit`).
- **Channels & Video Uploads**: Create and customize channels, drag-and-drop video upload with **auto-generated `<canvas>` thumbnails** or custom thumbnail upload, **Cloudinary** cloud storage, and owner-only Edit/Delete video modals.
- **Engagement & Library**:
  - Mutually exclusive **Like / Dislike** with persisted status across reloads.
  - **Subscribe / Unsubscribe** with live subscriber counts.
  - **Comments** with real avatars, likes, Top/Newest sorting, inline edit, and delete.
  - **Watch History** (remove item / clear all), **Liked Videos** (*Play all*), and **Watch Later** (*Play all*).
  - **Custom Playlists** (`/playlists`, `/playlists/[id]`): Create public/private playlists, save videos from the watch page modal, and play full queues with autoplay.
- **Search**: Real backend search (`/search?q=...`), debounced autocomplete dropdown (`/video/suggestions`), and voice search (Web Speech API).
- **Responsive UI & Theme**: Light / Dark mode toggle (`next-themes`), collapsible desktop sidebar + mobile slide-over drawer, fixed YouTube-style **Mobile Bottom Navigation Bar**, React Error Boundary, and custom `404` page.

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend (`yourtube/`)** | Next.js 15.3 (Pages Router), React 19, TypeScript 5, Tailwind CSS v4, shadcn/ui (Radix UI), Axios, Firebase JS SDK 11, Sonner, `date-fns`, `lucide-react`, `next-themes` |
| **Backend (`server/`)** | Node.js (ESM), Express 5.1, Mongoose 8.16, Multer 2.0, Cloudinary, Firebase Admin SDK, Helmet, `express-rate-limit`, CORS |
| **Database** | MongoDB (local or MongoDB Atlas) |
| **Hosting** | Vercel (Frontend), Render (Backend via `render.yaml`) |

---

## Architecture

```mermaid
flowchart LR
  User["Browser / Mobile Client"] -->|Pages & Assets| Next["Next.js 15 Frontend (yourtube/)"]
  Next -->|Firebase JS SDK| FBAuth["Firebase Authentication"]
  Next -->|REST API + Bearer ID Token| Express["Express 5 API (server/)"]
  Express -->|Verify Token| FBAdmin["Firebase Admin SDK"]
  Express -->|CRUD Queries| Mongo["MongoDB (Mongoose)"]
  Express -->|Upload / Delete Media| Cloud["Cloudinary (Videos & Thumbnails)"]
```

### Folder Structure

```text
├── .gitignore
├── LICENSE
├── README.md
├── SECURITY.md
├── render.yaml                 # Render backend deployment blueprint
├── screenshots/                # Application showcase screenshots
├── server/                     # Express 5 + MongoDB + Cloudinary + Firebase Admin API
│   ├── .env.example
│   ├── index.js
│   ├── package.json
│   ├── config/
│   │   └── firebaseAdmin.js
│   ├── middleware/
│   │   └── auth.js             # verifyAuth & optionalAuth middleware
│   ├── services/
│   │   └── storage.js          # Cloudinary adapter with local disk fallback
│   ├── filehelper/
│   │   └── filehelper.js       # Multer upload configuration
│   ├── Modals/                 # Mongoose schemas (9 models)
│   ├── controllers/            # Request handlers
│   └── routes/                 # Express routers
└── yourtube/                   # Next.js 15 frontend
    ├── .env.example
    ├── next.config.ts
    ├── package.json
    └── src/
        ├── lib/                # AuthContext, UIContext, axiosinstance, firebase, format
        ├── components/         # Header, Sidebar, MobileBottomNav, AuthModal, VideoPlayer, etc.
        ├── pages/              # /, /explore, /subscriptions, /search, /watch/[id], /channel/[id], /playlists, /history, /liked, /watch-later, /404
        └── styles/
            └── globals.css
```

---

## Database Models

All schemas live in `server/Modals/`:

| Model | Collection | Key Fields |
|---|---|---|
| `Auth.js` | `user` | `email`, `firebaseUid`, `name`, `channelname`, `description`, `image`, `joinedon` |
| `video.js` | `videofiles` | `videotitle`, `description`, `category`, `filepath`, `thumbnail`, `duration`, `cloudinaryPublicId`, `thumbnailPublicId`, `videochanel`, `uploaderId`, `Like`, `dislikes`, `views` |
| `comment.js` | `comment` | `userid`, `videoid`, `commentbody`, `usercommented`, `userimage`, `likes`, `likedBy`, `commentedon` |
| `like.js` | `like` | `viewer`, `videoid`, `likedon` |
| `dislike.js` | `dislike` | `viewer`, `videoid` |
| `watchlater.js` | `watchlater` | `viewer`, `videoid`, `likedon` |
| `history.js` | `history` | `viewer`, `videoid`, `likedon` |
| `subscription.js` | `subscription` | `subscriber`, `channelKey`, `channelName`, `channelId` *(unique compound index)* |
| `playlist.js` | `playlist` | `name`, `description`, `owner`, `isPublic`, `videos[]` |

---

## API Endpoints

Routes marked 🔒 require `Authorization: Bearer <Firebase ID Token>`.

### Users & Channels (`/user`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/user/login` | 🔒 | Sync/create MongoDB user from verified Firebase token |
| `GET` | `/user/:id` | Public | Get channel profile with subscriber count, video count & total views |
| `PATCH` | `/user/update/:id` | 🔒 Owner | Update channel name & description |

### Videos (`/video`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/video/getall` | Public | List videos (supports `?category=`, `?sort=views\|newest`, `?q=`, `?page=`, `?limit=`) |
| `GET` | `/video/search?q=` | Public | Search by title, channel, description, or category |
| `GET` | `/video/suggestions?q=` | Public | Autocomplete title suggestions |
| `GET` | `/video/channel/:id` | Public | Videos uploaded by a channel |
| `GET` | `/video/:id` | Public | Single video with uploader info & subscriber count |
| `POST` | `/video/upload` | 🔒 | Upload video (`file`) + optional `thumbnail` (`multipart/form-data`) |
| `PATCH` | `/video/:id` | 🔒 Owner | Edit title, description, category, or thumbnail |
| `DELETE` | `/video/:id` | 🔒 Owner | Delete video, media files, and related engagement records |

### Likes & Dislikes (`/like`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/like/status/:videoId` | Optional | Get `{ liked, disliked }` status for current user |
| `GET` | `/like/:userId` | 🔒 Owner | List user's liked videos |
| `POST` | `/like/:videoId` | 🔒 | Toggle like (clears existing dislike) |
| `POST` | `/like/dislike/:videoId` | 🔒 | Toggle dislike (clears existing like) |
| `DELETE` | `/like/remove/:id` | 🔒 Owner | Remove liked video entry |

### Watch Later (`/watch`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/watch/status/:videoId` | Optional | Get `{ watchlater }` status |
| `GET` | `/watch/:userId` | 🔒 Owner | List user's Watch Later videos |
| `POST` | `/watch/:videoId` | 🔒 | Toggle video in Watch Later |
| `DELETE` | `/watch/remove/:id` | 🔒 Owner | Remove Watch Later entry |

### History & Views (`/history`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/history/:userId` | 🔒 Owner | List user's watch history (newest first) |
| `POST` | `/history/views/:videoId` | Public | Increment view count for signed-out viewer |
| `POST` | `/history/:videoId` | 🔒 | Record watch history & increment view count |
| `DELETE` | `/history/remove/:id` | 🔒 Owner | Remove single history item |
| `DELETE` | `/history/clear/:userId` | 🔒 Owner | Clear entire watch history |

### Comments (`/comment`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/comment/:videoid` | Public | List comments (`?sort=newest\|top`) |
| `POST` | `/comment/postcomment` | 🔒 | Post new comment |
| `POST` | `/comment/editcomment/:id` | 🔒 Owner | Edit comment text |
| `DELETE` | `/comment/deletecomment/:id` | 🔒 Owner | Delete comment |
| `POST` | `/comment/like/:id` | 🔒 | Toggle comment like |

### Subscriptions (`/subscription`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/subscription/status/:channelKey` | Optional | Get `{ subscribed, subscriberCount }` |
| `GET` | `/subscription/user/:userId` | 🔒 Owner | List subscribed channels |
| `GET` | `/subscription/feed/:userId` | 🔒 Owner | Videos from subscribed channels |
| `POST` | `/subscription/:channelKey` | 🔒 | Toggle subscribe/unsubscribe |

### Playlists (`/playlist`)
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/playlist/all` | Public | List public community playlists |
| `GET` | `/playlist/user/:userId` | Optional | List user's playlists (private visible to owner only) |
| `GET` | `/playlist/:id` | Optional | Playlist detail with populated videos |
| `POST` | `/playlist` | 🔒 | Create playlist (optional initial `videoId`) |
| `PATCH` | `/playlist/:id` | 🔒 Owner | Update playlist details or visibility |
| `DELETE` | `/playlist/:id` | 🔒 Owner | Delete playlist |
| `POST` | `/playlist/:id/video` | 🔒 Owner | Toggle add/remove video in playlist |

---

## Prerequisites

- **Node.js** `>= 18` (tested on `v24.19.0`)
- **npm** `>= 9`
- **MongoDB** (local instance or free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)
- **Firebase project** with **Google** and **Email/Password** sign-in enabled (+ Admin Service Account JSON)
- **Cloudinary** account *(optional for local dev; recommended for cloud deployment)*

---

## Local Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Configure & run the Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
DB_URL=mongodb://127.0.0.1:27017/yourtube
FRONTEND_URL=http://localhost:3000

# Optional: Cloudinary for cloud video & thumbnail storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Place your Firebase Admin JSON at server/firebase-service-account.json
# OR paste the single-line JSON string below:
FIREBASE_SERVICE_ACCOUNT=
```

Start the backend:
```bash
npm start
```
Backend runs at **http://localhost:5000** (`GET /` returns JSON health status and active storage backend).

### 3. Configure & run the Frontend (`yourtube/`)
Open a second terminal:
```bash
cd yourtube
npm ci
cp .env.example .env.local
```

Ensure `yourtube/.env.local` contains:
```env
BACKEND_URL=http://localhost:5000
```

Start the frontend:
```bash
npm run dev
```
Open **http://localhost:3000**.

---

## Deployment

1. **Database (MongoDB Atlas)**: Create a free M0 cluster, add a database user, allow network access (`0.0.0.0/0`), and copy the `mongodb+srv://.../yourtube` connection string.
2. **Backend (Render)**: Create a Web Service from this repo using [`render.yaml`](render.yaml) (`rootDir: server`, start command `node index.js`) and configure `DB_URL`, `FRONTEND_URL`, `CLOUDINARY_*`, and `FIREBASE_SERVICE_ACCOUNT`.
3. **Frontend (Vercel)**: Import this repo, set **Root Directory** to `yourtube`, add `BACKEND_URL` pointing to your live Render URL, and deploy.
4. **Firebase Console**: Add your live Vercel domain under **Authentication → Settings → Authorized domains**.

---

## Future Improvements

- Infinite scroll loading on Explore, Search, and Comments feeds
- Video transcoding to adaptive HLS streams for large uploads
- Nested comment replies and live notifications
- Real-time view analytics dashboard for creators
- Move public Firebase client config in `yourtube/src/lib/firebase.js` to `NEXT_PUBLIC_FIREBASE_*` environment variables

---

## Author

**Shrikant Chauhan**
- Email: shrikantchauhan0207@gmail.com

---

## License

This project is licensed under the [MIT License](LICENSE).
