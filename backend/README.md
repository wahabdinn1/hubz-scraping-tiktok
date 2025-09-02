# TikTok Scraper App — Backend (FastAPI)

Backend API built with FastAPI. Includes placeholder/dummy responses ready to be swapped with TikTokApi implementation.

## Requirements
- Python 3.11+

## Setup

1) Create and activate a virtual environment (optional but recommended)

```bash
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# .venv\\Scripts\\activate  # Windows PowerShell
```

2) Install dependencies

```bash
pip install -r requirements.txt
```

3) Install Playwright browsers

```bash
python -m playwright install
```

4) Configure environment (optional)

Create `.env` based on `.env.example` if you need to override defaults.

```
PORT=8000
FRONTEND_ORIGIN=http://localhost:5173
```

5) Run the server

```bash
uvicorn main:app --reload --port ${PORT:-8000}
```

The API root: `http://localhost:8000`.

---

## Endpoints

All endpoints return JSON with the structure:

```json
{
  "success": true,
  "data": {},
  "meta": {}
}
```

> Current implementation returns dummy data. Replace TODO parts in `main.py` with real TikTokApi calls.

### GET /api/health
Health check.

```json
{
  "success": true,
  "data": { "status": "ok" },
  "meta": {}
}
```

### GET /api/trending?limit=10&offset=0
Trending videos.

```json
{
  "success": true,
  "data": [
    {
      "id": "123451",
      "desc": "Sample video 1",
      "author": { "username": "user1", "nickname": "User 1", "avatar": "https://via.placeholder.com/80" },
      "stats": { "plays": 1000, "likes": 200, "comments": 50, "shares": 10 },
      "cover": "https://via.placeholder.com/480x800",
      "no_watermark_url": null,
      "createdAt": "2024-01-01T00:00:00Z"
    }
  ],
  "meta": { "limit": 10, "offset": 0, "source": "dummy" }
}
```

### GET /api/user/{username}
User profile and videos.

```json
{
  "success": true,
  "data": {
    "username": "someuser",
    "nickname": "Someuser",
    "avatar": "https://via.placeholder.com/120",
    "signature": "This is a dummy user.",
    "stats": {"following": 12, "followers": 3456, "likes": 7890, "videos": 3},
    "videos": [ { "id": "123451" }, { "id": "123452" } ]
  },
  "meta": { "source": "dummy" }
}
```

### GET /api/hashtag/{tag}?limit=10
Videos by hashtag.

```json
{
  "success": true,
  "data": [
    {
      "id": "123451",
      "desc": "Sample video 1",
      "author": { "username": "user1", "nickname": "User 1", "avatar": "https://via.placeholder.com/80" },
      "stats": { "plays": 1000, "likes": 200, "comments": 50, "shares": 10 },
      "cover": "https://via.placeholder.com/480x800",
      "no_watermark_url": null,
      "createdAt": "2024-01-01T00:00:00Z",
      "hashtag": "tag"
    }
  ],
  "meta": { "tag": "tag", "limit": 10, "source": "dummy" }
}
```

### GET /api/music/{id}
Music details.

```json
{
  "success": true,
  "data": {
    "id": "music1",
    "title": "Sample Music",
    "author": "Sample Artist",
    "cover": "https://via.placeholder.com/300",
    "playUrl": "https://example.com/music.mp3",
    "stats": { "videos": 42, "favorites": 777 }
  },
  "meta": { "source": "dummy" }
}
```

### GET /api/video/{id}?no_watermark=true
Video details.

```json
{
  "success": true,
  "data": {
    "id": "abc123",
    "desc": "Sample video 1",
    "author": { "username": "user1", "nickname": "User 1", "avatar": "https://via.placeholder.com/80" },
    "stats": { "plays": 1000, "likes": 200, "comments": 50, "shares": 10 },
    "cover": "https://via.placeholder.com/480x800",
    "no_watermark_url": "https://example.com/video_no_wm.mp4",
    "createdAt": "2024-01-01T00:00:00Z"
  },
  "meta": { "no_watermark": true, "source": "dummy" }
}
```

### GET /api/search?q=...&type=video|user|music|hashtag&limit=10
Search across resources.

```json
{
  "success": true,
  "data": [
    { "id": "123451", "desc": "Sample video 1" }
  ],
  "meta": { "q": "cats", "type": "video", "limit": 10, "source": "dummy" }
}
```

---

## Notes for implementing TikTokApi
- Initialize a Playwright-based client once and reuse it between requests.
- Respect TikTok rate limits and add basic caching as needed.
- When returning downloadable URLs (e.g., no-watermark), validate availability.
