# TikTok Scraper App

Boilerplate monorepo for a TikTok scraping/lookup app.

- Backend: FastAPI (Python 3.11+) with placeholder endpoints.
- Frontend: React + TypeScript via Vite with Tailwind + Neobrutalism UI.

## Structure

```
./backend/   # FastAPI project (uvicorn main:app --reload)
./frontend/  # Vite React TS app (to be generated)
```

## Prerequisites
- Python 3.11+
- Node.js 18+ and pnpm

## Getting Started

### 1) Backend

```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python -m playwright install
uvicorn main:app --reload --port 8000
```
API base URL: `http://localhost:8000`

### 2) Frontend

Using Vite React + TypeScript + Tailwind and Neobrutalism UI. If not created yet:

```bash
# from repo root
pnpm create vite@latest frontend -- --template react-ts
cd frontend
pnpm install
pnpm install -D tailwindcss postcss autoprefixer
pnpx tailwindcss init -p
```

Then follow the frontend README to finish Tailwind & Neobrutalism setup.

### 3) Running both
- Terminal A: start backend (`uvicorn main:app --reload --port 8000`)
- Terminal B: start frontend (`pnpm run dev`) — defaults to `http://localhost:5173`

Configure CORS by setting `FRONTEND_ORIGIN` in `backend/.env` if needed.

## Environment
- `backend/.env.example` shows `PORT` and `FRONTEND_ORIGIN`.
- Create actual `.env` files as needed (do not commit).

## Notes
- Backend currently returns dummy data. Replace the TODOs in `backend/main.py` with real TikTokApi calls.
- Frontend should call the backend endpoints and can use fallback dummy JSON during development.
