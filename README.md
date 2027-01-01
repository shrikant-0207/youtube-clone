# YourTube — Full-Stack YouTube Clone

A full-stack YouTube clone built with **Next.js 15**, **React 19**, **Tailwind CSS v4**, **Express 5**, **MongoDB (Mongoose)**, **Firebase Authentication + Admin SDK**, and **Cloudinary** cloud video & thumbnail storage.

## Screenshots

### Home Feed
![Home Page](screenshots/01-home.jpg)

### Watch Page & Video Player
![Watch Page](screenshots/02-watch-player.jpg)

### Actions & Comments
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

## Features

- **Home & Discovery**: Category filter tabs with scroll arrows, responsive video grid, hover-to-play previews, duration badges, skeleton loaders, and **Load more** pagination.
- **Explore & Subscriptions**: Trending feed sorted by views (`/explore`) and personalized feed of subscribed channels (`/subscriptions`).
- **Watch Page**: Keyboard-shortcut video player (`Space`/`K`, `M`, `F`, `T`, `←`/`→`, `J`/`L`), **Theater Mode**, auto-collapsed desktop sidebar, Open Graph metadata, expandable description, **Share**, **Download**, and **Up next** recommendations.
- **Authentication & Security**:
  - **Google Sign-In** & **Email/Password Sign-In / Sign-Up** via Firebase Authentication.
  - Server-side **Firebase Admin SDK** ID token verification (`Authorization: Bearer <token>`) and owner-only authorization checks on all write/private endpoints.
  - `helmet` security headers, origin-restricted CORS (`FRONTEND_URL`), and rate limiting (`express-rate-limit`).
- **Channels & Uploads**: Create/customize channels, drag-and-drop video upload with **auto-generated `<canvas>` thumbnails** or custom thumbnail upload, **Cloudinary** cloud storage, and owner-only Edit/Delete video controls.
- **Engagement & Libraries**:
  - Mutually exclusive **Like / Dislike** with persisted status.
  - **Comments** with real avatars, likes, Top/Newest sorting, edit, and delete.
  - **Watch History** (remove item / clear all), **Liked Videos** (*Play all*), and **Watch Later** (*Play all*).
  - **Custom Playlists** (`/playlists`, `/playlists/[id]`): Create public/private playlists, save videos via the watch page modal, and play full queues with autoplay.
- **Search**: Real backend search (`/search?q=...`), live debounced autocomplete suggestions, and voice search (Web Speech API).
- **Responsive UI & Theme**: Light / Dark mode toggle (`next-themes`), collapsible desktop sidebar + mobile drawer, and fixed YouTube-style **Mobile Bottom Navigation Bar**.

## Tech Stack

- **Frontend (`yourtube/`)**: Next.js 15.3 (Pages Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui (Radix UI), Axios, Firebase SDK, Sonner, `date-fns`, `lucide-react`, `next-themes`.
- **Backend (`server/`)**: Node.js, Express 5, Mongoose 8, MongoDB, Multer 2, Cloudinary, Firebase Admin SDK, Helmet, `express-rate-limit`, CORS.

## Project Structure

```text
├── render.yaml               # Render deployment blueprint for backend
├── server/                   # Express + MongoDB + Cloudinary + Firebase Admin API
│   ├── config/firebaseAdmin.js
│   ├── middleware/auth.js
│   ├── services/storage.js
│   ├── Modals/               # Auth, video, comment, like, dislike, history, watchlater, subscription, playlist
│   ├── controllers/
│   ├── routes/
│   └── index.js
└── yourtube/                 # Next.js 15 frontend
    └── src/
        ├── lib/              # AuthContext, UIContext, axiosinstance, firebase, format
        ├── components/       # Header, Sidebar, MobileBottomNav, AuthModal, VideoCard, VideoPlayer, VideoInfo, Comments, Uploader, Modals
        └── pages/            # /, /explore, /subscriptions, /search, /watch/[id], /channel/[id], /playlists, /history, /liked, /watch-later
```

## Local Setup

### 1. Backend (`server/`)
```bash
cd server
npm install
cp .env.example .env
# Fill DB_URL, FRONTEND_URL, Cloudinary keys, and add firebase-service-account.json
npm start
```

### 2. Frontend (`yourtube/`)
```bash
cd yourtube
npm ci
cp .env.example .env.local
# Set BACKEND_URL=http://localhost:5000
npm run dev
```

Open **http://localhost:3000** (API runs on **http://localhost:5000**).

## Deployment

1. **Database**: Create a free **MongoDB Atlas** cluster and copy the connection string into `DB_URL`.
2. **Backend (Render)**: Deploy `server/` using `render.yaml` with `DB_URL`, `FRONTEND_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `FIREBASE_SERVICE_ACCOUNT`.
3. **Frontend (Vercel)**: Deploy `yourtube/` with `BACKEND_URL` set to your live Render URL.
4. **Firebase Console**: Add your live Vercel domain to **Authentication → Settings → Authorized domains** and enable **Google** + **Email/Password** sign-in.
