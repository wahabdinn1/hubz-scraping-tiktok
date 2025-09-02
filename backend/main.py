from fastapi import FastAPI, Query, Path
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional, Literal
from fastapi import HTTPException
from typing import List
from fastapi import Body
import json
import os
from dotenv import load_dotenv
import asyncio
import re

# Load environment variables from .env if present
load_dotenv()

# FastAPI app initialization
app = FastAPI(title="TikTok Scraper App API", version="0.1.0")

# CORS setup (allow frontend dev server)
FRONTEND_ORIGIN = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[FRONTEND_ORIGIN, "http://localhost:5173", "http://localhost:3000", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

"""
TikTokApi setup
We initialize the Playwright-based TikTokApi sessions on app startup and
close them on shutdown. This enables calling async endpoints like
api.user(username).videos() within our FastAPI handlers.
"""
try:
    from TikTokApi import TikTokApi  # type: ignore
except Exception:  # pragma: no cover
    TikTokApi = None  # type: ignore

# Simple persistence for ms-tokens
MS_TOKENS_FILE = os.path.join(os.path.dirname(__file__), "ms_tokens.json")

def _load_ms_tokens_from_file() -> Optional[List[str]]:
    try:
        if os.path.exists(MS_TOKENS_FILE):
            with open(MS_TOKENS_FILE, "r", encoding="utf-8") as f:
                data = json.load(f)
                tokens = data.get("tokens")
                if isinstance(tokens, list):
                    # normalize and filter empties
                    return [str(t).strip() for t in tokens if str(t).strip()]
    except Exception:
        # Ignore file errors; fall back to env
        pass
    return None

def _save_ms_tokens_to_file(tokens: Optional[List[str]]) -> None:
    try:
        data = {"tokens": tokens or []}
        with open(MS_TOKENS_FILE, "w", encoding="utf-8") as f:
            json.dump(data, f)
    except Exception:
        # Non-critical; return silently
        pass


async def _create_api(ms_tokens: Optional[List[str]]):
    """Create a TikTokApi instance and sessions with optional ms_tokens."""
    if TikTokApi is None:
        return None
    import logging as _logging
    log_level_env = os.getenv("TIKTOK_LOG_LEVEL", "WARN").upper()
    level_map = {
        "CRITICAL": _logging.CRITICAL,
        "ERROR": _logging.ERROR,
        "WARN": _logging.WARN,
        "WARNING": _logging.WARNING,
        "INFO": _logging.INFO,
        "DEBUG": _logging.DEBUG,
    }
    api = TikTokApi(logging_level=level_map.get(log_level_env, _logging.WARN))

    num_sessions = int(os.getenv("TIKTOK_NUM_SESSIONS", "1"))
    headless_env = os.getenv("TIKTOK_HEADLESS", "true").lower()
    headless = headless_env in ("1", "true", "yes", "on")
    proxy = os.getenv("TIKTOK_PROXY")
    proxies = [proxy] if proxy else None
    browser = os.getenv("TIKTOK_BROWSER", "chromium").lower()  # chromium|firefox|webkit
    starting_url = os.getenv("TIKTOK_STARTING_URL", "https://www.tiktok.com/@tiktok")
    sleep_after = int(os.getenv("TIKTOK_SLEEP_AFTER", "1"))

    suppress_disabled = os.getenv("TIKTOK_SUPPRESS_DISABLED", "false").lower() in ("1", "true", "yes", "on")
    suppress_types = None
    if not suppress_disabled:
        suppress_types = [
            "stylesheet",
            "image",
            "media",
            "font",
            "textrack",
            "manifest",
        ]

    await api.create_sessions(
        num_sessions=num_sessions,
        headless=headless,
        proxies=proxies,
        suppress_resource_load_types=suppress_types,
        browser=browser,
        starting_url=starting_url,
        sleep_after=sleep_after,
        ms_tokens=ms_tokens,
    )
    return api

async def _close_api(api) -> None:
    if api is None:
        return
    try:
        try:
            await api.close_sessions()
        except Exception:
            pass
    finally:
        try:
            await api.stop_playwright()
        except Exception:
            pass


# --- Playwright fallback for hashtag scraping ---
async def _scrape_hashtag_video_urls(hashtag: str, max_urls: int = 60) -> List[str]:
    """Open https://www.tiktok.com/tag/<hashtag> and extract video URLs using Playwright.

    Returns a list of URLs containing '/video/'. Headless/browser are controlled by env.
    """
    try:
        from playwright.async_api import async_playwright  # type: ignore
    except Exception as e:
        # Playwright not available
        raise RuntimeError(f"Playwright unavailable: {e}")

    headless_env = os.getenv("TIKTOK_HEADLESS", "false").lower()
    headless = headless_env in ("1", "true", "yes", "on")
    browser_env = os.getenv("TIKTOK_BROWSER", "chromium").lower()

    async with async_playwright() as p:
        if browser_env == "firefox":
            browser_type = p.firefox
        elif browser_env == "webkit":
            browser_type = p.webkit
        else:
            browser_type = p.chromium

        # Launch browser with optional proxy
        proxy_env = os.getenv("TIKTOK_PROXY")
        launch_kwargs = {"headless": headless}
        # Optional slow motion for stability on low-end devices
        try:
            slow_mo_ms = int(os.getenv("PLAYWRIGHT_SLOW_MO_MS", "0"))
            if slow_mo_ms > 0:
                launch_kwargs["slow_mo"] = slow_mo_ms
        except Exception:
            pass
        if proxy_env:
            launch_kwargs["proxy"] = {"server": proxy_env}
        browser = await browser_type.launch(**launch_kwargs)
        try:
            # Prepare persistent storage to reuse cookies across runs
            storage_path = os.getenv(
                "PLAYWRIGHT_STORAGE",
                os.path.join(os.path.dirname(__file__), "playwright_storage.json"),
            )
            storage_state_dict = None
            try:
                if storage_path and os.path.exists(storage_path):
                    with open(storage_path, "r", encoding="utf-8") as fp:
                        storage_state_dict = json.load(fp)
            except Exception:
                storage_state_dict = None

            # Create a context with UA/locale/viewport/headers to reduce bot detection
            context = await browser.new_context(
                user_agent=os.getenv(
                    "TIKTOK_UA",
                    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                ),
                locale=os.getenv("TIKTOK_LOCALE", "en-US"),
                viewport={"width": 1280, "height": 800},
                extra_http_headers={
                    "Accept-Language": os.getenv("TIKTOK_LOCALE", "en-US"),
                },
                storage_state=storage_state_dict or None,
            )
            page = await context.new_page()
            # Set generous default timeouts
            try:
                nav_timeout = int(os.getenv("TIKTOK_NAV_TIMEOUT_MS", "45000"))
                context.set_default_timeout(nav_timeout)
                page.set_default_timeout(nav_timeout)
                page.set_default_navigation_timeout(nav_timeout)
            except Exception:
                pass
            # Set generous default timeouts
            try:
                nav_timeout = int(os.getenv("TIKTOK_NAV_TIMEOUT_MS", "45000"))
                context.set_default_timeout(nav_timeout)
                page.set_default_timeout(nav_timeout)
                page.set_default_navigation_timeout(nav_timeout)
            except Exception:
                pass
            # Optional warm-up navigation to starting URL to set cookies
            starting_warm = os.getenv("TIKTOK_STARTING_URL")
            if starting_warm:
                try:
                    await page.goto(starting_warm, wait_until="domcontentloaded")
                    await page.wait_for_timeout(int(os.getenv("TIKTOK_PAGE_WAIT_MS", "2000")))
                except Exception:
                    pass
            url = f"https://www.tiktok.com/tag/{hashtag}"
            await page.goto(url, wait_until="domcontentloaded")
            await page.wait_for_timeout(int(os.getenv("TIKTOK_PAGE_WAIT_MS", "2000")))

            # Try to accept cookie banner if present (varies by region/locale)
            try:
                # Common selectors observed on TikTok
                accept_locators = [
                    '[data-e2e="cookie-banner-accept-button"]',
                    'button:has-text("Accept all")',
                    'button:has-text("Accept")',
                ]
                for sel in accept_locators:
                    loc = page.locator(sel)
                    if await loc.count() > 0:
                        await loc.first.click(timeout=2000)
                        break
            except Exception:
                pass

            # Optionally scroll to load more items
            scroll_steps = int(os.getenv("TIKTOK_HASHTAG_SCROLL_STEPS", "3"))
            delay_ms = int(os.getenv("TIKTOK_SCROLL_DELAY_MS", "1500"))

            # If we hit error banner 'Ada masalah ... Maaf ...', retry reload a couple of times
            try:
                err_locators = [
                    'text="Ada masalah"',
                    'text="Maaf atas hal tersebut"',
                    'text="Coba lagi nanti"',
                ]
                attempts = int(os.getenv("TIKTOK_ERROR_RELOAD_ATTEMPTS", "4"))
                err_delay = int(os.getenv("TIKTOK_ERROR_RELOAD_DELAY_MS", "2000"))
                has_err = False
                for _ in range(max(1, attempts)):
                    has_err = False
                    for sel in err_locators:
                        if await page.locator(sel).count() > 0:
                            has_err = True
                            break
                    if not has_err:
                        break
                    await page.reload(wait_until="domcontentloaded")
                    await page.wait_for_timeout(err_delay)
                # If still error banner, try switching to search video page early
                if has_err:
                    search_url = f"https://www.tiktok.com/search/video?q=%23{hashtag}"
                    await page.goto(search_url, wait_until="domcontentloaded")
                    await page.wait_for_timeout(err_delay)
            except Exception:
                pass

            # Wait for initial video anchors if possible
            try:
                await page.wait_for_selector('a[href*="/video/"]', timeout=8000)
            except Exception:
                pass

            # Collect links across scrolls (only matching anchors)
            hrefs: list[str] = []
            try:
                hrefs = await page.eval_on_selector_all(
                    'a[href*="/video/"]', 'elements => elements.map(el => el.href)'
                )
            except Exception:
                hrefs = []

            for _ in range(max(0, scroll_steps)):
                try:
                    await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                    await page.wait_for_timeout(max(0, delay_ms))
                    more = await page.eval_on_selector_all(
                        'a[href*="/video/"]', 'elements => elements.map(el => el.href)'
                    )
                    if isinstance(more, list):
                        hrefs.extend([str(x) for x in more])
                except Exception:
                    # If scrolling fails, continue with what we have
                    break

            # If anchors didn't yield anything, parse SIGI_STATE JSON embedded in the page
            if not hrefs:
                try:
                    # Wait for SIGI_STATE script to appear (if it will)
                    try:
                        await page.wait_for_selector('script#SIGI_STATE', timeout=int(os.getenv("TIKTOK_NAV_TIMEOUT_MS", "45000")))
                    except Exception:
                        pass
                    html = await page.content()
                    m = re.search(r'<script id=\"SIGI_STATE\"[^>]*>(.*?)</script>', html, re.S | re.I)
                    if m:
                        sigi_raw = m.group(1)
                        data = json.loads(sigi_raw)
                        ids_from_json: list[str] = []
                        if isinstance(data, dict):
                            item_module = data.get("ItemModule") or {}
                            if isinstance(item_module, dict):
                                ids_from_json.extend([k for k in item_module.keys() if re.fullmatch(r"\d+", str(k))])
                            if not ids_from_json:
                                item_list = data.get("ItemList") or {}
                                # Walk nested dicts to find 'list' arrays of numeric ids
                                def walk(obj):
                                    if isinstance(obj, dict):
                                        for v in obj.values():
                                            walk(v)
                                    elif isinstance(obj, list):
                                        for v in obj:
                                            walk(v)
                                    else:
                                        return
                                # Collect ids from any dict with 'list'
                                def collect_lists(obj):
                                    out = []
                                    if isinstance(obj, dict):
                                        if "list" in obj and isinstance(obj["list"], list):
                                            out.extend([str(x) for x in obj["list"] if re.fullmatch(r"\d+", str(x))])
                                        for v in obj.values():
                                            out.extend(collect_lists(v))
                                    elif isinstance(obj, list):
                                        for v in obj:
                                            out.extend(collect_lists(v))
                                    return out
                                ids_from_json.extend(collect_lists(item_list))
                        # Synthesize URLs containing '/video/' so downstream extractor works
                        hrefs = [f"https://www.tiktok.com/@_/video/{vid}" for vid in ids_from_json]
                except Exception:
                    pass

            # As a last resort, try the search video page if still empty
            if not hrefs:
                try:
                    search_url = f"https://www.tiktok.com/search/video?q=%23{hashtag}"
                    await page.goto(search_url, wait_until="domcontentloaded")
                    await page.wait_for_timeout(int(os.getenv("TIKTOK_PAGE_WAIT_MS", "2000")))
                    try:
                        await page.wait_for_selector('a[href*="/video/"]', timeout=int(os.getenv("TIKTOK_NAV_TIMEOUT_MS", "45000")))
                    except Exception:
                        pass
                    more = await page.eval_on_selector_all(
                        'a[href*="/video/"]', 'elements => elements.map(el => el.href)'
                    )
                    if isinstance(more, list):
                        hrefs.extend([str(x) for x in more])
                except Exception:
                    pass

            links = hrefs
        finally:
            try:
                # Save storage state for subsequent calls to reduce re-challenges
                try:
                    if storage_path:
                        await context.storage_state(path=storage_path)
                except Exception:
                    pass
                await context.close()
            except Exception:
                pass
            await browser.close()

    # Filter and deduplicate URLs containing '/video/'
    if not isinstance(links, list):
        return []
    seen = set()
    out: List[str] = []
    for h in links:
        try:
            s = str(h)
        except Exception:
            continue
        if "/video/" in s and s not in seen:
            seen.add(s)
            out.append(s)
            if len(out) >= max_urls:
                break
    return out


def _extract_video_ids_from_urls(urls: List[str]) -> List[str]:
    """Extract numeric video IDs from TikTok video URLs."""
    ids: List[str] = []
    seen = set()
    for u in urls:
        m = re.search(r"/video/(\d+)", str(u))
        if m:
            vid = m.group(1)
            if vid not in seen:
                seen.add(vid)
                ids.append(vid)
    return ids


def _map_video_dict(d: dict) -> dict:
    """Map TikTokApi video dict to our response schema."""
    stats_v = d.get("statsV2") or d.get("stats") or {}
    author_v = d.get("author") or {}
    if isinstance(author_v, str):
        author_v = {"uniqueId": author_v}
    video_node = d.get("video") or {}

    def pick_cover(vd: dict) -> str:
        return (
            vd.get("cover")
            or vd.get("originCover")
            or vd.get("dynamicCover")
            or ""
        )

    return {
        "id": d.get("id") or "",
        "desc": d.get("desc") or d.get("title") or "",
        "author": {
            "username": author_v.get("uniqueId") or author_v.get("username") or "",
            "nickname": author_v.get("nickname") or "",
            "avatar": (
                author_v.get("avatarThumb")
                or author_v.get("avatarMedium")
                or author_v.get("avatarLarger")
                or ""
            ),
        },
        "stats": {
            "plays": int(stats_v.get("playCount") or stats_v.get("play") or 0),
            "likes": int(stats_v.get("diggCount") or stats_v.get("likes") or 0),
            "comments": int(stats_v.get("commentCount") or 0),
            "shares": int(stats_v.get("shareCount") or 0),
        },
        "cover": pick_cover(video_node),
        "no_watermark_url": None,
        "createdAt": str(d.get("createTime")) if d.get("createTime") is not None else None,
    }


async def _enrich_videos_via_playwright(video_ids: List[str]) -> dict:
    """Use Playwright to open each video page and parse SIGI_STATE for details.

    Returns mapping {id: mapped_video_dict}.
    Reuses proxy, storage, UA, and locale similar to hashtag scraper.
    """
    if not video_ids:
        return {}
    try:
        from playwright.async_api import async_playwright  # type: ignore
    except Exception:
        return {}

    headless_env = os.getenv("TIKTOK_HEADLESS", "false").lower()
    headless = headless_env in ("1", "true", "yes", "on")
    browser_env = os.getenv("TIKTOK_BROWSER", "chromium").lower()

    results: dict = {}
    async with async_playwright() as p:
        browser_type = p.chromium
        if browser_env == "firefox":
            browser_type = p.firefox
        elif browser_env == "webkit":
            browser_type = p.webkit

        proxy_env = os.getenv("TIKTOK_PROXY")
        launch_kwargs = {"headless": headless}
        # Optional slow motion for low-end devices
        try:
            slow_mo_ms = int(os.getenv("PLAYWRIGHT_SLOW_MO_MS", "0"))
            if slow_mo_ms > 0:
                launch_kwargs["slow_mo"] = slow_mo_ms
        except Exception:
            pass
        if proxy_env:
            launch_kwargs["proxy"] = {"server": proxy_env}
        browser = await browser_type.launch(**launch_kwargs)
        try:
            storage_path = os.getenv(
                "PLAYWRIGHT_STORAGE",
                os.path.join(os.path.dirname(__file__), "playwright_storage.json"),
            )
            storage_state_dict = None
            try:
                if storage_path and os.path.exists(storage_path):
                    with open(storage_path, "r", encoding="utf-8") as fp:
                        storage_state_dict = json.load(fp)
            except Exception:
                storage_state_dict = None

            context = await browser.new_context(
                user_agent=os.getenv(
                    "TIKTOK_UA",
                    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                ),
                locale=os.getenv("TIKTOK_LOCALE", "en-US"),
                viewport={"width": 1280, "height": 800},
                extra_http_headers={
                    "Accept-Language": os.getenv("TIKTOK_LOCALE", "en-US"),
                },
                storage_state=storage_state_dict or None,
            )
            page = await context.new_page()

            # Warm-up if provided
            starting_warm = os.getenv("TIKTOK_STARTING_URL")
            if starting_warm:
                try:
                    await page.goto(starting_warm, wait_until="domcontentloaded")
                    await page.wait_for_timeout(500)
                except Exception:
                    pass

            for vid in video_ids:
                try:
                    candidates = [
                        f"https://www.tiktok.com/video/{vid}",
                        f"https://www.tiktok.com/@_/video/{vid}",
                    ]
                    item = None
                    for url in candidates:
                        try:
                            await page.goto(url, wait_until="domcontentloaded")
                            await page.wait_for_timeout(int(os.getenv("TIKTOK_PAGE_WAIT_MS", "2000")))
                            try:
                                await page.wait_for_selector('script#SIGI_STATE', timeout=int(os.getenv("TIKTOK_NAV_TIMEOUT_MS", "45000")))
                            except Exception:
                                pass
                            html = await page.content()
                            m = re.search(r'<script id=\"SIGI_STATE\"[^>]*>(.*?)</script>', html, re.S | re.I)
                            if not m:
                                continue
                            data = json.loads(m.group(1))
                            if isinstance(data, dict):
                                im = data.get("ItemModule") or {}
                                if isinstance(im, dict):
                                    item = im.get(str(vid)) or im.get(vid)
                            if isinstance(item, dict):
                                break
                        except Exception:
                            continue
                    if not isinstance(item, dict):
                        continue
                    # Build a dict compatible with _map_video_dict
                    author_v = item.get("author") or {}
                    d = {
                        "id": item.get("id") or str(vid),
                        "desc": item.get("desc") or item.get("title") or "",
                        "author": author_v,
                        "stats": item.get("stats") or {},
                        "video": item.get("video") or {},
                        "createTime": item.get("createTime"),
                    }
                    results[str(vid)] = _map_video_dict(d)
                except Exception:
                    continue
        finally:
            try:
                try:
                    if storage_path:
                        await context.storage_state(path=storage_path)  # type: ignore
                except Exception:
                    pass
                await context.close()  # type: ignore
            except Exception:
                pass
            await browser.close()

    return results

@app.on_event("startup")
async def _startup() -> None:
    if TikTokApi is None:
        return
    # Load tokens (file first, then env)
    ms_tokens = _load_ms_tokens_from_file()
    if ms_tokens is None:
        ms_tokens_env = os.getenv("TIKTOK_MS_TOKENS")  # comma-separated
        ms_tokens = [t.strip() for t in ms_tokens_env.split(",") if t.strip()] if ms_tokens_env else None

    app.state.ms_tokens = ms_tokens or []
    # Create a single API session for all endpoints
    app.state.api = await _create_api(ms_tokens=app.state.ms_tokens or None)


@app.on_event("shutdown")
async def _shutdown() -> None:
    await _close_api(getattr(app.state, "api", None))


async def _restart_sessions(ms_tokens: Optional[List[str]]) -> None:
    """Restart TikTokApi sessions with new ms_tokens for all endpoints."""
    if TikTokApi is None:
        return
    # Close existing api
    await _close_api(getattr(app.state, "api", None))
    app.state.api = None

    # Normalize and recreate
    tokens = [t.strip() for t in (ms_tokens or []) if t and str(t).strip()]
    app.state.api = await _create_api(ms_tokens=tokens or None)
    app.state.ms_tokens = tokens


def response_ok(data, meta: Optional[dict] = None):
    return {
        "success": True,
        "data": data,
        "meta": meta or {},
    }


@app.get("/api/health")
def health():
    return response_ok({"status": "ok"})


@app.get("/api/settings/ms-tokens")
def get_ms_tokens():
    """Return current ms-tokens used by the backend sessions."""
    tokens = getattr(app.state, "ms_tokens", [])
    return response_ok({"tokens": tokens})


@app.post("/api/settings/ms-tokens")
async def set_ms_tokens(payload: dict = Body(...)):
    """Update ms-tokens and restart sessions.

    Expected JSON body: { "tokens": ["token1", "token2", ...] }
    """
    tokens_raw = payload.get("tokens") if isinstance(payload, dict) else None
    if tokens_raw is None:
        raise HTTPException(status_code=400, detail="Missing 'tokens' field")
    if not isinstance(tokens_raw, list):
        raise HTTPException(status_code=400, detail="'tokens' must be an array of strings")

    tokens: List[str] = []
    for t in tokens_raw:
        if not isinstance(t, str):
            raise HTTPException(status_code=400, detail="All tokens must be strings")
        st = t.strip()
        if st:
            tokens.append(st)

    # Persist to file and restart sessions
    _save_ms_tokens_to_file(tokens)
    try:
        await _restart_sessions(tokens)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to restart sessions: {e}")

    return response_ok({"tokens": tokens}, meta={"restarted": True})


@app.get("/api/trending")
async def get_trending(limit: int = Query(10, ge=1, le=50), offset: int = Query(0, ge=0)):
    if TikTokApi is None:
        raise HTTPException(status_code=500, detail="TikTokApi library not available on server")
    api = getattr(app.state, "api", None)
    if api is None:
        raise HTTPException(status_code=503, detail="TikTokApi sessions are not initialized")

    items = []
    try:
        found = 0
        yielded = 0
        async for v in api.trending.videos():
            # Collect up to offset+limit, then slice by skipping offset
            if found < offset:
                found += 1
                continue
            if yielded >= limit:
                break
            d = getattr(v, "as_dict", {}) or {}
            stats_v = d.get("statsV2") or d.get("stats") or {}
            author_v = d.get("author") or {}
            if isinstance(author_v, str):
                author_v = {"uniqueId": author_v}
            video_node = d.get("video") or {}

            def pick_cover(vd: dict) -> str:
                return (
                    vd.get("cover")
                    or vd.get("originCover")
                    or vd.get("dynamicCover")
                    or ""
                )

            items.append(
                {
                    "id": d.get("id") or "",
                    "desc": d.get("desc") or d.get("title") or "",
                    "author": {
                        "username": author_v.get("uniqueId") or author_v.get("username") or "",
                        "nickname": author_v.get("nickname") or "",
                        "avatar": (
                            author_v.get("avatarThumb")
                            or author_v.get("avatarMedium")
                            or author_v.get("avatarLarger")
                            or ""
                        ),
                    },
                    "stats": {
                        "plays": int(stats_v.get("playCount") or stats_v.get("play") or 0),
                        "likes": int(stats_v.get("diggCount") or stats_v.get("likes") or 0),
                        "comments": int(stats_v.get("commentCount") or 0),
                        "shares": int(stats_v.get("shareCount") or 0),
                    },
                    "cover": pick_cover(video_node),
                    "no_watermark_url": None,
                    "createdAt": str(d.get("createTime")) if d.get("createTime") is not None else None,
                }
            )
            yielded += 1
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to fetch trending: {e}")

    return response_ok(items, meta={"limit": limit, "offset": offset, "source": "tiktokapi"})


@app.get("/api/user/{username}")
async def get_user(username: str = Path(..., min_length=1), limit: int = Query(13, ge=1, le=50)):
    """Return real user info and up to `limit` videos for the given username.

    Uses TikTokApi async sessions created at startup.
    """
    if TikTokApi is None:
        raise HTTPException(status_code=500, detail="TikTokApi library not available on server")

    api = getattr(app.state, "api", None)
    if api is None:
        raise HTTPException(status_code=503, detail="TikTokApi sessions are not initialized")

    # Build user object and fetch info
    user = api.user(username=username)
    try:
        raw_info = await user.info()
    except Exception as e:  # TikTok may throttle/block; surface a 502 to client
        raise HTTPException(status_code=502, detail=f"Failed to fetch user info: {e}")

    # The shape may be either { userInfo: { user, stats } } or directly include those keys
    user_info_root = raw_info.get("userInfo") if isinstance(raw_info, dict) else None
    user_obj = (user_info_root or {}).get("user") if isinstance(user_info_root, dict) else None
    stats_obj = (user_info_root or {}).get("stats") if isinstance(user_info_root, dict) else None
    if user_obj is None:
        # Fallbacks
        user_obj = raw_info.get("user") if isinstance(raw_info, dict) else {}
    if stats_obj is None:
        stats_obj = raw_info.get("stats") if isinstance(raw_info, dict) else {}

    # Map to frontend TikUser schema
    def pick_avatar(u: dict) -> str:
        return (
            u.get("avatarThumb")
            or u.get("avatarMedium")
            or u.get("avatarLarger")
            or ""
        )

    tik_user = {
        "username": (user_obj or {}).get("uniqueId") or (user_obj or {}).get("username") or username,
        "nickname": (user_obj or {}).get("nickname") or "",
        "avatar": pick_avatar(user_obj or {}),
        "signature": (user_obj or {}).get("signature") or (user_obj or {}).get("bio") or "",
        "stats": {
            "following": int((stats_obj or {}).get("followingCount") or 0),
            "followers": int((stats_obj or {}).get("followerCount") or 0),
            "likes": int((stats_obj or {}).get("heartCount") or (stats_obj or {}).get("diggCount") or 0),
            "videos": int((stats_obj or {}).get("videoCount") or 0),
        },
    }

    # Fetch user's videos (up to limit)
    videos = []
    try:
        found = 0
        async for v in user.videos(count=limit):
            if getattr(v, "as_dict", None) is None and hasattr(v, "info"):
                # Ensure we have data if needed (usually as_dict is present)
                try:
                    await v.info()
                except Exception:
                    pass
            d = getattr(v, "as_dict", {}) or {}

            # Map video dict to frontend Video schema
            stats_v = d.get("statsV2") or d.get("stats") or {}
            author_v = d.get("author") or {}
            if isinstance(author_v, str):
                author_v = {"uniqueId": author_v}
            video_node = d.get("video") or {}

            def pick_cover(vd: dict) -> str:
                return (
                    vd.get("cover")
                    or vd.get("originCover")
                    or vd.get("dynamicCover")
                    or ""
                )

            video_mapped = {
                "id": d.get("id") or "",
                "desc": d.get("desc") or d.get("title") or "",
                "author": {
                    "username": author_v.get("uniqueId") or author_v.get("username") or "",
                    "nickname": author_v.get("nickname") or "",
                    "avatar": (
                        author_v.get("avatarThumb")
                        or author_v.get("avatarMedium")
                        or author_v.get("avatarLarger")
                        or ""
                    ),
                },
                "stats": {
                    "plays": int(stats_v.get("playCount") or stats_v.get("play") or 0),
                    "likes": int(stats_v.get("diggCount") or stats_v.get("likes") or 0),
                    "comments": int(stats_v.get("commentCount") or 0),
                    "shares": int(stats_v.get("shareCount") or 0),
                },
                "cover": pick_cover(video_node),
                "no_watermark_url": None,
                "createdAt": str(d.get("createTime")) if d.get("createTime") is not None else None,
            }
            videos.append(video_mapped)
            found += 1
            if found >= limit:
                break
    except Exception as e:
        # If videos fail but user info succeeded, still return usable data
        return response_ok(
            {**tik_user, "videos": videos},
            meta={"username": username, "limit": limit, "source": "tiktokapi", "warning": f"Partial data: {e}"},
        )

    return response_ok(
        {**tik_user, "videos": videos},
        meta={"username": username, "limit": limit, "source": "tiktokapi"},
    )


@app.get("/api/hashtag/{tag}")
async def get_hashtag(tag: str = Path(..., min_length=1), limit: int = Query(10, ge=1, le=50), cursor: int = Query(0, ge=0)):
    if TikTokApi is None:
        raise HTTPException(status_code=500, detail="TikTokApi library not available on server")
    api = getattr(app.state, "api", None)
    if api is None:
        raise HTTPException(status_code=503, detail="TikTokApi sessions are not initialized")

    items = []
    source = "tiktokapi"
    try:
        found = 0
        tag_obj = api.hashtag(name=tag)
        # Warm-up call as per community recommendations to avoid empty iteration
        try:
            await tag_obj.info()
        except Exception:
            pass
        async for v in tag_obj.videos(count=limit, cursor=cursor):
            if found >= limit:
                break
            d = getattr(v, "as_dict", {}) or {}
            items.append(_map_video_dict(d))
            found += 1
    except Exception as e:
        # Primary path failed; try fallback below
        items = []
    # Fallback if no items
    if len(items) == 0:
        try:
            urls = await _scrape_hashtag_video_urls(tag, max_urls=max(60, limit * 3))
            ids = _extract_video_ids_from_urls(urls)[:max(0, limit)]
            mapped: List[dict] = []
            failed_ids: List[str] = []
            delay_ms = int(os.getenv("TIKTOK_DETAIL_DELAY_MS", "500"))

            for vid in ids:
                try:
                    v = api.video(id=vid)
                    d = await v.info()
                    mapped.append(_map_video_dict(d))
                except Exception:
                    failed_ids.append(vid)
                # throttle to reduce blocking
                try:
                    if delay_ms > 0:
                        await asyncio.sleep(delay_ms / 1000)
                except Exception:
                    pass

            # Enrich remaining via Playwright if TikTokApi failed
            if failed_ids:
                enriched = await _enrich_videos_via_playwright(failed_ids)
                for vid in failed_ids:
                    mv = enriched.get(str(vid))
                    if mv:
                        mapped.append(mv)

            if mapped:
                items = mapped[:limit]
                source = "tiktokapi_enriched" if len(failed_ids) == 0 else "tiktokapi+playwright_enriched"
            elif ids:
                # Return minimal items if detailed fetch fails, so frontend can render
                items = [
                    {
                        "id": vid,
                        "desc": f"#{tag}",
                        "author": {"username": "", "nickname": "", "avatar": ""},
                        "stats": {"plays": 0, "likes": 0, "comments": 0, "shares": 0},
                        "cover": "",
                        "no_watermark_url": None,
                        "createdAt": None,
                    }
                    for vid in ids
                ][:limit]
                source = "playwright_minimal"
        except Exception:
            # Keep items as is (empty) if fallback also fails
            pass

    if len(items) == 0:
        # Return success with empty list so frontend can render empty state instead of 502
        return response_ok(
            [],
            meta={
                "tag": tag,
                "limit": limit,
                "cursor": cursor,
                "source": "none",
                "note": "No hashtag videos found via API or fallback. Possibly throttled or no content.",
            },
        )
    return response_ok(items, meta={"tag": tag, "limit": limit, "cursor": cursor, "source": source})


@app.get("/api/music/{id}")
async def get_music(id: str = Path(..., min_length=1)):
    if TikTokApi is None:
        raise HTTPException(status_code=500, detail="TikTokApi library not available on server")
    api = getattr(app.state, "api", None)
    if api is None:
        raise HTTPException(status_code=503, detail="TikTokApi sessions are not initialized")

    try:
        s = api.sound(id=id)
        raw = await s.info()
        # Extract fields using Sound class attributes if present
        title = getattr(s, "title", None) or ((raw.get("musicInfo") or {}).get("music") or {}).get("title") or ((raw.get("music") or {}).get("title")) or ""
        author_obj = getattr(s, "author", None)
        author_name = ""
        if author_obj is not None:
            # TikTokApi.user instance or username string
            author_name = getattr(author_obj, "username", None) or getattr(author_obj, "uniqueId", None) or str(author_obj)
        else:
            mi = (raw.get("musicInfo") or {}).get("author")
            if isinstance(mi, dict):
                author_name = mi.get("uniqueId") or mi.get("username") or ""
            elif isinstance(mi, str):
                author_name = mi

        cover = None
        play_url = None
        stats = None
        if raw.get("musicInfo") and raw.get("musicInfo").get("music"):
            m = raw.get("musicInfo").get("music")
            cover = m.get("coverLarge") or m.get("coverMedium") or m.get("coverThumb")
            play_url = m.get("playUrl")
        elif raw.get("music"):
            m = raw.get("music")
            cover = m.get("coverLarge") or m.get("coverMedium") or m.get("coverThumb")
            play_url = m.get("playUrl")
        if raw.get("stats"):
            stats = raw.get("stats")

        resp = {
            "id": id,
            "title": title,
            "author": author_name or "",
            "cover": cover or "",
            "playUrl": play_url,
        }
        if isinstance(stats, dict):
            resp["stats"] = {
                "videos": int(stats.get("videoCount") or stats.get("videos") or 0),
                "favorites": int(stats.get("collectCount") or stats.get("favorites") or 0),
            }
        return response_ok(resp, meta={"source": "tiktokapi"})
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to fetch music: {e}")


@app.get("/api/video/{id}")
async def get_video(
    id: str = Path(..., min_length=1),
    no_watermark: bool = Query(False, description="Return URL without watermark if possible"),
):
    if TikTokApi is None:
        raise HTTPException(status_code=500, detail="TikTokApi library not available on server")
    api = getattr(app.state, "api", None)
    if api is None:
        raise HTTPException(status_code=503, detail="TikTokApi sessions are not initialized")

    try:
        v = api.video(id=id)
        d = await v.info()
        stats_v = d.get("statsV2") or d.get("stats") or {}
        author_v = d.get("author") or {}
        if isinstance(author_v, str):
            author_v = {"uniqueId": author_v}
        video_node = d.get("video") or {}

        def pick_cover(vd: dict) -> str:
            return (
                vd.get("cover")
                or vd.get("originCover")
                or vd.get("dynamicCover")
                or ""
            )

        mapped = {
            "id": d.get("id") or id,
            "desc": d.get("desc") or d.get("title") or "",
            "author": {
                "username": author_v.get("uniqueId") or author_v.get("username") or "",
                "nickname": author_v.get("nickname") or "",
                "avatar": (
                    author_v.get("avatarThumb")
                    or author_v.get("avatarMedium")
                    or author_v.get("avatarLarger")
                    or ""
                ),
            },
            "stats": {
                "plays": int(stats_v.get("playCount") or stats_v.get("play") or 0),
                "likes": int(stats_v.get("diggCount") or stats_v.get("likes") or 0),
                "comments": int(stats_v.get("commentCount") or 0),
                "shares": int(stats_v.get("shareCount") or 0),
            },
            "cover": pick_cover(video_node),
            "no_watermark_url": None,
            "createdAt": str(d.get("createTime")) if d.get("createTime") is not None else None,
        }

        # Note: Generating a no-watermark URL reliably may require bytes download; leaving as None for now.
        return response_ok(mapped, meta={"no_watermark": no_watermark, "source": "tiktokapi"})
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to fetch video: {e}")


@app.get("/api/search")
async def search(
    q: str = Query(..., min_length=1),
    type: Literal["video", "user", "music", "hashtag"] = Query("video"),
    limit: int = Query(10, ge=1, le=50),
):
    if TikTokApi is None:
        raise HTTPException(status_code=500, detail="TikTokApi library not available on server")
    api = getattr(app.state, "api", None)
    if api is None:
        raise HTTPException(status_code=503, detail="TikTokApi sessions are not initialized")

    try:
        if type == "user":
            items = []
            found = 0
            async for u in api.search.users(q):
                if found >= limit:
                    break
                # Ensure info extracted
                if getattr(u, "as_dict", None) is None:
                    try:
                        await u.info()
                    except Exception:
                        pass
                raw = getattr(u, "as_dict", {}) or {}
                user_info_root = raw.get("userInfo") if isinstance(raw, dict) else None
                user_obj = (user_info_root or {}).get("user") if isinstance(user_info_root, dict) else None
                stats_obj = (user_info_root or {}).get("stats") if isinstance(user_info_root, dict) else None
                if user_obj is None:
                    user_obj = raw.get("user") if isinstance(raw, dict) else {}
                if stats_obj is None:
                    stats_obj = raw.get("stats") if isinstance(raw, dict) else {}
                def pick_avatar(uo: dict) -> str:
                    return (
                        uo.get("avatarThumb")
                        or uo.get("avatarMedium")
                        or uo.get("avatarLarger")
                        or ""
                    )
                items.append(
                    {
                        "username": (user_obj or {}).get("uniqueId") or (user_obj or {}).get("username") or "",
                        "nickname": (user_obj or {}).get("nickname") or "",
                        "avatar": pick_avatar(user_obj or {}),
                        "signature": (user_obj or {}).get("signature") or (user_obj or {}).get("bio") or "",
                        "stats": {
                            "following": int((stats_obj or {}).get("followingCount") or 0),
                            "followers": int((stats_obj or {}).get("followerCount") or 0),
                            "likes": int((stats_obj or {}).get("heartCount") or (stats_obj or {}).get("diggCount") or 0),
                            "videos": int((stats_obj or {}).get("videoCount") or 0),
                        },
                    }
                )
                found += 1
            return response_ok(items, meta={"q": q, "type": type, "limit": limit, "source": "tiktokapi"})
        elif type == "hashtag":
            # Interpret q as a hashtag name and return videos for it
            items = []
            source = "tiktokapi"
            try:
                found = 0
                tag_obj = api.hashtag(name=q)
                # Warm-up to reduce chance of empty results
                try:
                    await tag_obj.info()
                except Exception:
                    pass
                async for v in tag_obj.videos(count=limit):
                    if found >= limit:
                        break
                    d = getattr(v, "as_dict", {}) or {}
                    items.append(_map_video_dict(d))
                    found += 1
            except Exception:
                items = []
            if len(items) == 0:
                try:
                    urls = await _scrape_hashtag_video_urls(q, max_urls=max(60, limit * 3))
                    ids = _extract_video_ids_from_urls(urls)[:max(0, limit)]
                    mapped: List[dict] = []
                    for vid in ids:
                        try:
                            v = api.video(id=vid)
                            d = await v.info()
                            mapped.append(_map_video_dict(d))
                        except Exception:
                            continue
                    if mapped:
                        items = mapped[:limit]
                        source = "tiktokapi+playwright_fallback"
                    elif ids:
                        items = [
                            {
                                "id": vid,
                                "desc": f"#{q}",
                                "author": {"username": "", "nickname": "", "avatar": ""},
                                "stats": {"plays": 0, "likes": 0, "comments": 0, "shares": 0},
                                "cover": "",
                                "no_watermark_url": None,
                                "createdAt": None,
                            }
                            for vid in ids
                        ][:limit]
                        source = "playwright_minimal"
                except Exception:
                    pass
            if len(items) == 0:
                raise HTTPException(
                    status_code=502,
                    detail="No hashtag videos found (API and Playwright fallback). Try TIKTOK_HEADLESS=false, add ms-tokens, or set a proxy.",
                )
            return response_ok(items, meta={"q": q, "type": type, "limit": limit, "source": source})
        else:
            # TikTokApi v7 only supports search for users; video/music searches are not implemented.
            raise HTTPException(status_code=501, detail=f"Search type '{type}' not implemented")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Failed to perform search: {e}")
