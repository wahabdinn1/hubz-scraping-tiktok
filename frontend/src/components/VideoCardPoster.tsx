import type { Video } from '../types.ts'
import NBScrollArea from './NBScrollArea'
import type { ReactNode } from 'react'

interface BaseProps {
  className?: string
}

// Compact number formatter (e.g., 1234 -> 1,2 rb / 1,2K) using Indonesian locale
const Compact = typeof Intl !== 'undefined' && 'NumberFormat' in Intl
  ? new Intl.NumberFormat('id', { notation: 'compact', maximumFractionDigits: 1 })
  : null
function formatCount(n: number | null | undefined): string {
  if (n == null) return '-'
  if (Compact) return Compact.format(n)
  const abs = Math.abs(n)
  if (abs >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`
  if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`
  if (abs >= 1_000) return `${(n / 1_000).toFixed(1)}K`
  return n.toString()
}

// Minimal inline SVG icons (currentColor)
const IconTT = () => (
  <svg viewBox="0 0 24 24" width={12} height={12} aria-hidden className="shrink-0">
    <path d="M4 3h4v12.5a3.5 3.5 0 1 1-3.5-3.5H9v-4a7 7 0 0 0 7 7h1V9h-3V3h-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)
const IconEye = () => (
  <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden className="shrink-0">
    <path d="M2 12c2.5-4 6.5-6 10-6s7.5 2 10 6c-2.5 4-6.5 6-10 6s-7.5-2-10-6Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="12" cy="12" r="3" fill="currentColor" />
  </svg>
)
const IconHeart = () => (
  <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden className="shrink-0">
    <path d="M12 21s-6-4.35-8.5-7.02C1.62 11.95 2.1 8.9 4.4 7.6c1.7-1 3.9-.62 5.1.85L12 10l2.5-1.55c1.2-1.47 3.4-1.85 5.1-.85 2.3 1.3 2.78 4.35.9 6.38C18 16.65 12 21 12 21Z" fill="currentColor" />
  </svg>
)
const IconComment = () => (
  <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden className="shrink-0">
    <path d="M4 5h16v10H8l-4 4V5Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
)
const IconBookmark = () => (
  <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden className="shrink-0">
    <path d="M6 4h12v16l-6-4-6 4V4Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
)
const IconShare = () => (
  <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden className="shrink-0">
    <circle cx="6" cy="12" r="2" fill="currentColor" />
    <circle cx="18" cy="6" r="2" fill="currentColor" />
    <circle cx="18" cy="18" r="2" fill="currentColor" />
    <path d="M8 12l8-6M8 12l8 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
)

function StatTile({ icon, value, label, colorVar }: { icon: ReactNode; value: string; label: string; colorVar: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-0.5 border-2 sm:border-4 border-black bg-black rounded-sm py-1 sm:py-1.5">
      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-sm text-black border-2 border-black flex items-center justify-center glow-strong" style={{ background: colorVar }}>
        {icon}
      </div>
      <div className="text-base sm:text-lg font-extrabold tabular-nums tracking-tight text-white nb-outline">{value}</div>
      <div className="hidden sm:block text-[10px] font-bold uppercase tracking-wider text-neutral-100">{label}</div>
    </div>
  )
}

export default function VideoCardPoster({ video, className }: { video: Video } & BaseProps) {
  const ttUrl = `https://www.tiktok.com/@${video.author.username}/video/${video.id}`
  const saves = video.stats.saves ?? null
  const profileUrl = `https://www.tiktok.com/@${video.author.username}`

  return (
    <div className={`nb-card nb-card--compact ${className ?? ''}`}>
      {/* Top handle bar */}
      <div className="-mx-4 -mt-4 mb-2 px-4 py-2 border-b-4 border-black bg-black/80 flex items-center justify-between">
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm">
          <span className="inline-flex items-center gap-1 text-cyan-200">
            <IconTT />
            <span className="font-semibold">@{video.author.username}</span>
          </span>
        </a>
      </div>

      {/* Poster video */}
      <a href={ttUrl} target="_blank" rel="noopener noreferrer" className="block">
        <img
          src={video.cover}
          alt={video.desc}
          className="w-full h-[200px] sm:h-[240px] md:h-[280px] object-cover border-4 border-black retro-pixel-hover neon-glow transition-transform duration-200 hover:scale-[1.01]"
        />
      </a>

      {/* Top stats under poster: Views, Likes */}
      <div className="mt-1 grid grid-cols-2 gap-1 sm:gap-1.5">
        <StatTile icon={<IconEye />} value={formatCount(video.stats.plays)} label="Tayang" colorVar="var(--neon-blue)" />
        <StatTile icon={<IconHeart />} value={formatCount(video.stats.likes)} label="Suka" colorVar="var(--neon-pink)" />
      </div>

      {/* Secondary stats row: Comments, Share, Saves */}
      <div className="mt-1 grid grid-cols-2 md:grid-cols-3 gap-1 sm:gap-1.5">
        <StatTile icon={<IconComment />} value={formatCount(video.stats.comments)} label="Komentar" colorVar="var(--neon-yellow)" />
        <StatTile icon={<IconShare />} value={formatCount(video.stats.shares)} label="Bagikan" colorVar="var(--neon-cyan)" />
        <StatTile icon={<IconBookmark />} value={formatCount(saves)} label="Simpan" colorVar="var(--neon-lime)" />
      </div>

      {/* Description panel (neo-brutalist box) */}
      <NBScrollArea className="mt-2.5 max-h-20 sm:max-h-24 md:max-h-28 p-3 bg-purple-900/70 border-2 border-black">
        <p className="font-bold text-white text-xs sm:text-sm leading-snug">{video.desc}</p>
      </NBScrollArea>
    </div>
  )
}
