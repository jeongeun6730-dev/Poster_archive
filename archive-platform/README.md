# Archive — Digital Poster Collection

A precise, minimal digital archive platform inspired by Swiss modernist design and exhibition catalogs. Built with Next.js, Firebase, and Tailwind CSS.

---

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) + React 18 |
| Styling | Tailwind CSS (Swiss design tokens) |
| Database | Firebase Firestore |
| Storage | Firebase Storage (original quality preserved) |
| Auth | Firebase Authentication |
| State | Zustand |
| Hosting | Vercel |

---

## Setup

### 1. Clone and install

```bash
git clone <your-repo>
cd archive-platform
npm install
```

### 2. Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. Enable **Authentication** → Email/Password
4. Enable **Firestore Database** (start in production mode)
5. Enable **Storage**
6. Go to Project Settings → Your apps → Add web app
7. Copy the config values

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Fill in your Firebase config values in `.env.local`.

For admin users, find your Firebase Auth UID after signing in, and add it to `NEXT_PUBLIC_ADMIN_UIDS`.

### 4. Deploy Firebase rules and indexes

```bash
npm install -g firebase-tools
firebase login
firebase use --add  # select your project
firebase deploy --only firestore:rules,firestore:indexes,storage
```

### 5. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Add all `NEXT_PUBLIC_*` environment variables in your Vercel project settings under **Settings → Environment Variables**.

---

## Database Schema

### `posters` collection

```
/posters/{posterId}
  title           string       — Poster title
  description     string       — Long description
  hashtags        string[]     — e.g. ["swiss", "minimal"]
  category        "form" | "typo" | "image"
  imageUrl        string       — Firebase Storage download URL (original)
  imageStoragePath string      — Firebase Storage path (for deletion)
  thumbnailUrl    string       — WebP thumbnail URL
  thumbnailStoragePath string
  width           number       — Original image width in px
  height          number       — Original image height in px
  fileSize        number       — Bytes
  uploaderId      string       — Firebase Auth UID
  uploaderEmail   string
  createdAt       Timestamp
  updatedAt       Timestamp
  index           number       — For ordering
```

### Firebase Storage structure

```
/posters/{userId}/{timestamp}-original.{ext}   — Full resolution original
/posters/{userId}/{timestamp}-thumb.webp        — Compressed thumbnail
```

---

## Features

- **Grid archive** — Strict Swiss grid, 2→3→4→5 columns responsive
- **Infinite scroll** — Cursor-based Firestore pagination
- **Lazy loading** — IntersectionObserver-based image loading
- **Upload** — Drag & drop, 100MB max, original quality preserved, auto-thumbnail
- **Filtering** — ALL / FORM / TYPO / IMAGE, URL-synced, instant
- **Detail view** — Full-resolution poster, metadata, keyboard-navigable
- **Edit / Delete** — Permission-gated to uploader or admin
- **Auth** — Email/Password via Firebase Auth

---

## Design System

- **Colors:** `#F7F7F6` (off-white) · `#E8E8E7` (grey-100) · `#C8D8E8` (baby blue) · `#1A1A18` (near-black)
- **Typography:** Helvetica Neue → Helvetica → Inter → Arial
- **Grid gap:** 1px (flush grid with hairline separators)
- **Transitions:** Fade + opacity only, 300–600ms, `cubic-bezier(0.25, 0, 0, 1)`
- **No decorative elements** — structure is the decoration

---

## File Structure

```
src/
  app/
    layout.tsx          — Root layout with metadata
    page.tsx            — Archive page (entry point)
    globals.css         — Base styles, grid, animations
  components/
    layout/
      Header.tsx        — Logo + filters + auth actions
      Footer.tsx        — Minimal footer
    archive/
      ArchiveGrid.tsx   — Virtualized infinite-scroll grid
      PosterCard.tsx    — Individual poster card with lazy load
      PosterDetail.tsx  — Full-page detail overlay
      UploadModal.tsx   — Drag-drop upload with progress
      EditModal.tsx     — Metadata edit form
    ui/
      AuthModal.tsx     — Sign in / Sign up
  lib/
    firebase.ts         — Firebase initialization
    posters.ts          — Firestore CRUD
    storage.ts          — Upload, thumbnail, delete
    auth.ts             — Auth helpers
    store.ts            — Zustand global state
  hooks/
    useAuth.ts          — Auth state hook
    useInfiniteScroll.ts — IntersectionObserver scroll hook
  types/
    index.ts            — All TypeScript types
```
