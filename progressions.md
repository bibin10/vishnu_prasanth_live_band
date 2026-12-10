# Vishnu Prasanth Live Band — Project Progressions

Official full-stack website and content/booking management system for **Vishnu Prasanth Live Band** (Vaikom, Kerala).

---

## 1. Tech Stack & Architecture
- **Backend**: Node.js + Express (`server.js`) running on port `3030`
- **Database**: SQLite via `better-sqlite3` (`db.js`, `database.sqlite`)
- **Frontend**: Tailwind CSS, FontAwesome 6, Cinzel & Inter typography, WebGL/2D Canvas hero animations (`public/index.html`, `public/js/app.js`, `public/css/styles.css`)
- **Admin Dashboard**: Content & booking portal (`public/admin.html`, `public/js/admin.js`)

---

## 2. Completed Milestones

### Core Website & Visual Design
- **Hero Stage**: 3D violin backdrop (`public/img/violin-3d-left.jpg`), artist portrait (`public/img/vishnu-prashanth.jpg`), WebGL/2D canvas rising musical notes, interactive 5-string staff bar, and quick metrics strip.
- **Section & Navigation Icons**: Cohesive FontAwesome 6 icons added across both desktop/mobile navigation bars and all section badges (`#about`, `#music`, `#youtube-lounge`, `#instagram-lounge`, `#band`, `#shows`, `#gallery`, `#reviews`, `#booking`).
- **Interactive Audio Player**: Signature tracks loaded from SQLite (`/api/tracks`) with in-page `<audio>` playback.
- **Band Ensemble, Shows, Gallery & Reviews**: Dynamic live concert schedule (`/api/events`), performance packages, photo gallery, client testimonials (`/api/reviews`), and direct booking/WhatsApp enquiry form (`POST /api/bookings`).

### YouTube Concert Theater (`#youtube-lounge`)
- In-page HD `youtube-nocookie.com` embed player with interactive playlist switcher populated from `/api/youtube`.
- Server-side rendered (SSR) initial iframe injection in `server.js` so updates from the admin panel appear immediately on refresh.

### Instagram Reels Studio (`#instagram-lounge`)
- 4-column vertical `aspect-[9/16]` phone-card reels deck with native `<video>` playback, dark luxury overlay, play/pause triggers, audio labels, and poster thumbnails stored in `public/videos/`.
- **Auto-Download Pipeline**: Pasting an Instagram URL in the admin panel triggers background media & poster extraction via `yt-dlp`, saving `.mp4` and `.jpg` files locally to avoid embed blocks and white iframe borders.
- **SSR Injection**: `server.js` (`app.get('/')` and `app.get('*')` with `express.static(..., { index: false })`) injects fresh `#reelsDeckContainer` and `#youtubeMainIframe` content directly from SQLite on page load to prevent stale static HTML flashing on refresh.

### Admin Dashboard (`public/admin.html`)
- **Stats & Bookings**: View dashboard stats (`GET /api/admin/stats`), manage enquiries (`GET /api/admin/bookings`, `DELETE /api/admin/bookings/:id`).
- **Events Management**: Add and delete upcoming live shows (`POST /api/admin/events`, `DELETE /api/admin/events/:id`).
- **YouTube Videos**: Add, edit, and delete theater videos (`POST/PUT/DELETE /api/admin/youtube`).
- **Instagram Reels**: Add, edit, and delete reels (`POST/PUT/DELETE /api/admin/reels`).

---

## 3. Database Schema (`db.js`)
SQLite tables initialized automatically:
- `bookings`
- `events`
- `gallery`
- `tracks`
- `reviews`
- `youtube_videos`
- `instagram_reels`

---

## 4. Running Locally

```bash
npm install
npm start
```

### Local URLs
- **Public Website**: `http://localhost:3030/`
- **YouTube Theater**: `http://localhost:3030/#youtube-lounge`
- **Instagram Reels**: `http://localhost:3030/#instagram-lounge`
- **Admin Dashboard**: `http://localhost:3030/admin.html`
