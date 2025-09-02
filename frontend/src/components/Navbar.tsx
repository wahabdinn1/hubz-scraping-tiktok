import { Link, NavLink } from 'react-router-dom'
import { FireIcon, HomeIcon, LogoIcon, MusicIcon, TagIcon, UserIcon, VideoIcon, SettingsIcon } from './RetroIcon'

export default function Navbar({ className = '' }: { className?: string }) {
  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `nb-btn text-xs sm:text-sm whitespace-nowrap shrink-0 ${isActive ? 'outline outline-2 outline-[var(--neon-pink)] glow-strong' : ''}`

  return (
    <header className={`retro-navbar glow-strong sticky top-0 z-50 backdrop-blur-sm ${className}`}>
      <div className="container mx-auto px-4 py-4 flex items-center gap-4">
        <Link to="/" className="nb-btn font-bold">
          <LogoIcon size={18} glow="strong" />
          TikTok Scraper App
        </Link>
        <nav className="flex gap-2 overflow-x-auto whitespace-nowrap">
          <NavLink to="/" className={linkClass}>
            <HomeIcon size={16} />
            Dashboard
          </NavLink>
          <NavLink to="/search/trending" className={linkClass}>
            <FireIcon size={16} />
            Trending
          </NavLink>
          <NavLink to="/search/user" className={linkClass}>
            <UserIcon size={16} />
            Users
          </NavLink>
          <NavLink to="/search/hashtag" className={linkClass}>
            <TagIcon size={16} />
            Hashtags
          </NavLink>
          <NavLink to="/search/music" className={linkClass}>
            <MusicIcon size={16} />
            Music
          </NavLink>
          <NavLink to="/search/video" className={linkClass}>
            <VideoIcon size={16} />
            Videos
          </NavLink>
          <NavLink to="/settings" className={linkClass}>
            <SettingsIcon size={16} />
            Settings
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
