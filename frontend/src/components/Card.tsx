import type { Music, TikUser, Video } from '../types.ts'
import type { ReactNode } from 'react'
import NBScrollArea from './NBScrollArea'

interface BaseProps {
  className?: string
}

// Inline SVG icons (minimalistic, currentColor-driven) and StatPill
const IconEye = () => (
  <svg viewBox="0 0 24 24" width="9" height="9" aria-hidden className="shrink-0">
    <path d="M2 12c2.5-4 6.5-6 10-6s7.5 2 10 6c-2.5 4-6.5 6-10 6s-7.5-2-10-6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" fill="currentColor" />
  </svg>
)

const IconHeart = () => (
  <svg viewBox="0 0 24 24" width="9" height="9" aria-hidden className="shrink-0">
    <path d="M12 21s-6-4.35-8.5-7.02C1.62 11.95 2.1 8.9 4.4 7.6c1.7-1 3.9-.62 5.1.85L12 10l2.5-1.55c1.2-1.47 3.4-1.85 5.1-.85 2.3 1.3 2.78 4.35.9 6.38C18 16.65 12 21 12 21Z" fill="currentColor" />
  </svg>
)

const IconComment = () => (
  <svg viewBox="0 0 24 24" width="9" height="9" aria-hidden className="shrink-0">
    <path d="M4 5h16v10H8l-4 4V5Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
)

const IconBookmark = () => (
  <svg viewBox="0 0 24 24" width="9" height="9" aria-hidden className="shrink-0">
    <path d="M6 4h12v16l-6-4-6 4V4Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
)

const IconShare = () => (
  <svg viewBox="0 0 24 24" width="9" height="9" aria-hidden className="shrink-0">
    <circle cx="6" cy="12" r="2" fill="currentColor" />
    <circle cx="18" cy="6" r="2" fill="currentColor" />
    <circle cx="18" cy="18" r="2" fill="currentColor" />
    <path d="M8 12l8-6M8 12l8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

function StatPill({ icon, value }: { icon: ReactNode; value: string }) {
  return (
    <div className="border-2 border-black bg-black/80 text-white px-0.5 rounded-sm text-center leading-[1] truncate flex items-center justify-center gap-0.5 h-4 sm:h-5 tabular-nums">
      {icon}
      <span>{value}</span>
    </div>
  )
}

export function VideoCard({ video, className }: { video: Video } & BaseProps) {
  const ttUrl = `https://www.tiktok.com/@${video.author.username}/video/${video.id}`
  const saves = video.stats.saves ?? null
  return (
    <div className={`nb-card nb-card--compact ${className ?? ''}`}>
      <a href={ttUrl} target="_blank" rel="noopener noreferrer" className="block">
        <img
          src={video.cover}
          alt={video.desc}
          className="w-full aspect-[9/16] object-cover border-2 border-black retro-pixel-hover neon-glow transition-transform duration-200 hover:scale-[1.01]"
        />
      </a>
      <div className="mt-1">
        <div className="flex items-center gap-1.5 min-w-0">
          <img
            src={video.author.avatar}
            alt={video.author.username}
            className="w-5 h-5 border-2 border-black object-cover retro-pixel-hover neon-glow"
          />
          <p className="font-medium truncate text-[10px] sm:text-[11px]">@{video.author.username}</p>
        </div>
      </div>
      <NBScrollArea className="mt-2 nb-scroll max-h-14 sm:max-h-16 md:max-h-20 p-2">
        <p className="font-normal text-[10px] sm:text-[11px] leading-tight break-words">{video.desc}</p>
      </NBScrollArea>
      <div className="mt-2 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-1 sm:gap-2 text-[8px] sm:text-[9px]">
        <StatPill icon={<IconEye />} value={video.stats.plays.toLocaleString()} />
        <StatPill icon={<IconHeart />} value={video.stats.likes.toLocaleString()} />
        <StatPill icon={<IconComment />} value={video.stats.comments.toLocaleString()} />
        <StatPill icon={<IconBookmark />} value={saves != null ? saves.toLocaleString() : '-'} />
        <StatPill icon={<IconShare />} value={video.stats.shares.toLocaleString()} />
      </div>
    </div>
  )
}

export function UserCard({ user, className }: { user: TikUser } & BaseProps) {
  return (
    <div className={`nb-card nb-card--compact ${className ?? ''}`}>
      <div className="flex items-center gap-2.5">
        <img src={user.avatar} className="w-12 h-12 border-2 border-black object-cover retro-pixel-hover neon-glow" alt={user.username} />
        <div className="min-w-0">
          <p className="font-bold leading-tight truncate text-sm">@{user.username}</p>
          <p className="text-[12px] text-pink-200 leading-tight truncate">{user.nickname}</p>
          <p className="text-[11px] text-cyan-200 mt-1">Followers: {user.stats.followers.toLocaleString()}</p>
        </div>
      </div>
    </div>
  )
}

export function MusicCard({ music, className }: { music: Music } & BaseProps) {
  return (
    <div className={`nb-card nb-card--compact ${className ?? ''}`}>
      <div className="flex items-center gap-2.5">
        <img src={music.cover} className="w-12 h-12 border-2 border-black object-cover retro-pixel-hover neon-glow" alt={music.title} />
        <div className="min-w-0">
          <p className="font-bold leading-tight truncate text-sm">{music.title}</p>
          <p className="text-[12px] text-pink-200 leading-tight truncate">{music.author}</p>
        </div>
      </div>
    </div>
  )
}
