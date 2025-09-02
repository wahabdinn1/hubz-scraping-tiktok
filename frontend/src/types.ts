export interface Video {
  id: string
  desc: string
  author: { username: string; nickname: string; avatar: string }
  stats: { plays: number; likes: number; comments: number; shares: number; saves?: number }
  cover: string
  no_watermark_url?: string | null
  createdAt?: string
}

export interface TikUser {
  username: string
  nickname: string
  avatar: string
  signature?: string
  stats: { following: number; followers: number; likes: number; videos: number }
  videos?: Video[]
}

export interface Music {
  id: string
  title: string
  author: string
  cover: string
  playUrl?: string
  stats?: { videos: number; favorites: number }
}
