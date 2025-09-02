import type { Music, TikUser, Video } from '../types.ts'

const API_BASE = import.meta.env.DEV ? '' : (import.meta.env.VITE_API_BASE_URL || '')
const ENABLE_DUMMY = (import.meta.env.VITE_ENABLE_DUMMY ?? 'false') === 'true'

function dummyVideo(i = 1): Video {
  return {
    id: `v${i}`,
    desc: `Sample video ${i}`,
    author: { username: `user${i}`, nickname: `User ${i}`, avatar: 'https://via.placeholder.com/80' },
    stats: { plays: 1000 * i, likes: 200 * i, comments: 50 * i, shares: 10 * i },
    cover: 'https://via.placeholder.com/480x800',
    no_watermark_url: null,
    createdAt: '2024-01-01T00:00:00Z',
  }
}

async function http<T>(path: string, fallback?: () => T): Promise<T> {
  const url = `${API_BASE}${path}`
  try {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const json = await res.json()
    return json.data as T
  } catch (e) {
    if (ENABLE_DUMMY && fallback) {
      console.warn('API error, using dummy for', path, e)
      return fallback()
    }
    throw e
  }
}

async function httpPost<T>(path: string, body: any): Promise<T> {
  const url = `${API_BASE}${path}`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {}),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const json = await res.json()
  return json.data as T
}

export const api = {
  trending: (limit = 12, offset = 0) =>
    http<Video[]>(`/api/trending?limit=${limit}&offset=${offset}`, () =>
      Array.from({ length: limit }, (_, idx) => dummyVideo(idx + 1 + offset)),
    ),

  user: (username: string) =>
    http<TikUser>(`/api/user/${encodeURIComponent(username)}`, () => ({
      username,
      nickname: username,
      avatar: 'https://via.placeholder.com/120',
      signature: 'Dummy user signature',
      stats: { following: 1, followers: 2345, likes: 6789, videos: 3 },
      videos: [dummyVideo(1), dummyVideo(2), dummyVideo(3)],
    })),

  hashtag: (tag: string, limit = 12) =>
    http<Video[]>(`/api/hashtag/${encodeURIComponent(tag)}?limit=${limit}`, () =>
      Array.from({ length: limit }, (_, idx) => ({ ...dummyVideo(idx + 1), desc: `#${tag} video ${idx + 1}` })),
    ),

  music: (id: string) =>
    http<Music>(`/api/music/${encodeURIComponent(id)}`, () => ({
      id,
      title: 'Sample Music',
      author: 'Sample Artist',
      cover: 'https://via.placeholder.com/300',
      playUrl: 'https://example.com/music.mp3',
      stats: { videos: 42, favorites: 777 },
    })),

  video: (id: string, noWatermark = false) =>
    http<Video>(`/api/video/${encodeURIComponent(id)}?no_watermark=${noWatermark}`, () => ({
      ...dummyVideo(1),
      id,
      no_watermark_url: noWatermark ? 'https://example.com/video_no_wm.mp4' : null,
    })),

  search: (q: string, type: 'video' | 'user' | 'music' | 'hashtag', limit = 12) =>
    http<any[]>(`/api/search?q=${encodeURIComponent(q)}&type=${type}&limit=${limit}`, () => {
      if (type === 'video') return Array.from({ length: limit }, (_, i) => dummyVideo(i + 1))
      if (type === 'user')
        return Array.from({ length: Math.min(limit, 10) }, (_, i) => ({
          username: `user${i + 1}`,
          nickname: `User ${i + 1}`,
          avatar: 'https://via.placeholder.com/120',
          signature: 'Dummy user',
          stats: { following: 1, followers: 1000 * (i + 1), likes: 100 * (i + 1), videos: 3 },
        }))
      if (type === 'music')
        return Array.from({ length: limit }, (_, i) => ({
          id: `music${i + 1}`,
          title: `Music ${i + 1}`,
          author: `Artist ${i + 1}`,
          cover: 'https://via.placeholder.com/300',
        }))
      // hashtag
      return Array.from({ length: limit }, (_, i) => ({ ...dummyVideo(i + 1), desc: `#${q} video ${i + 1}` }))
    }),

  // Settings: ms-tokens management
  getMsTokens: () => http<{ tokens: string[] }>(`/api/settings/ms-tokens`),
  setMsTokens: (tokens: string[]) => httpPost<{ tokens: string[] }>(`/api/settings/ms-tokens`, { tokens }),
}
