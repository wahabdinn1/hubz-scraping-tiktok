# TikTok Scraper App — Frontend (Vite + React + TS)

React + TypeScript SPA built with Vite. Tailwind v4 is enabled and a lightweight neobrutalist style is provided via utility classes.

## Prerequisites
- Node.js 18+
- pnpm

## Install

```bash
pnpm install
```

## Development

```bash
pnpm run dev
```

Default dev server: `http://localhost:5173`

## Connect to Backend API

The app reads the backend base URL from `VITE_API_BASE_URL`.

1) Copy `.env.example` to `.env` and adjust as needed:

```
VITE_API_BASE_URL=http://localhost:8000
```

2) Restart the dev server if it’s running.

## Tailwind v4 Setup

- Tailwind is imported in `src/index.css`:

```css
@import "tailwindcss";
```

- PostCSS is configured via `postcss.config.js`. No Tailwind config file is necessary by default.

## Neobrutalism UI Integration

We use simple neobrutalist utility classes in `src/index.css`:

- `.nb-card` — bordered card with heavy shadow
- `.nb-btn` — bold button
- `.nb-input` — thick-bordered input

You can copy advanced components from the Neobrutalism UI docs as needed:
https://www.neobrutalism.dev/docs

## Routes & Pages

Routes are defined in `src/App.tsx` using React Router:

- `/` → `Dashboard`: shows trending videos
- `/search/trending` → `SearchTrendingPage`
- `/search/user` → `SearchUserPage`
- `/search/hashtag` → `SearchHashtagPage`
- `/search/music` → `SearchMusicPage`
- `/search/video` → `SearchVideoPage`
- `/user/:username` → `UserDetailPage`

## Components

- `Navbar` — top navigation
- `SearchBar` — input + submit
- `Card` — `VideoCard`, `UserCard`, `MusicCard`
- `Grid` — responsive grid wrapper
- `Modal` — basic centered dialog

## API Client

`src/lib/api.ts` wraps fetch calls to the backend endpoints. When requests fail (e.g., backend is down), it returns a dummy empty array to keep pages interactive during development.

## Notes

- This frontend is wired to the backend contract described in `backend/main.py`.
- Ensure CORS is allowed by setting `FRONTEND_ORIGIN` in `backend/.env` if needed.
