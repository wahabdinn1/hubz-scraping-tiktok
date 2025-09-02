import { Link, NavLink } from 'react-router-dom'
import { FireIcon, HomeIcon, LogoIcon, MusicIcon, TagIcon, UserIcon, VideoIcon, SettingsIcon } from './RetroIcon'

export default function Sidebar() {
  return (
    <aside className="hidden md:flex md:flex-col sticky top-0 h-[100dvh] w-72 p-4 gap-4 border-r-4 border-black bg-black/90 text-white glow-strong">
      {/* Logo block */}
      <Link to="/" className="border-4 border-black bg-black px-4 py-3 font-extrabold text-lg flex items-center gap-2 neon-glow transition-transform duration-150 hover:-translate-y-[1px]">
        <LogoIcon size={18} glow="strong" />
        TikTok Scraper App
      </Link>

      <nav className="flex-1 overflow-y-auto pr-1 flex flex-col gap-5 nb-scroll">
        {/* Discover section */}
        <div>
          <h3 className="text-[11px] uppercase tracking-widest text-neutral-400 border-b-2 border-black pb-1 mb-2">Discover</h3>
          <ul className="flex flex-col gap-2">
            <li>
              <NavLink to="/" className="block">
                {({ isActive }) => (
                  <div className={`group relative pl-4 pr-3 py-2 border-2 border-black bg-neutral-900 hover:bg-neutral-800 transition ${isActive ? 'outline outline-2 outline-[var(--neon-pink)] glow-strong font-semibold' : ''}`}>
                    <span className={`absolute left-0 top-0 h-full w-1 ${isActive ? 'bg-[var(--neon-pink)]' : 'bg-neutral-700 group-hover:bg-[var(--neon-blue)]'}`} aria-hidden></span>
                    <div className="flex items-center gap-2 text-sm">
                      <HomeIcon size={16} />
                      Dashboard
                    </div>
                  </div>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink to="/search/trending" className="block">
                {({ isActive }) => (
                  <div className={`group relative pl-4 pr-3 py-2 border-2 border-black bg-neutral-900 hover:bg-neutral-800 transition ${isActive ? 'outline outline-2 outline-[var(--neon-pink)] glow-strong font-semibold' : ''}`}>
                    <span className={`absolute left-0 top-0 h-full w-1 ${isActive ? 'bg-[var(--neon-pink)]' : 'bg-neutral-700 group-hover:bg-[var(--neon-blue)]'}`} aria-hidden></span>
                    <div className="flex items-center gap-2 text-sm">
                      <FireIcon size={16} />
                      Trending
                    </div>
                  </div>
                )}
              </NavLink>
            </li>
          </ul>
        </div>

        {/* Search section */}
        <div>
          <h3 className="text-[11px] uppercase tracking-widest text-neutral-400 border-b-2 border-black pb-1 mb-2">Search</h3>
          <ul className="flex flex-col gap-2">
            <li>
              <NavLink to="/search/user" className="block">
                {({ isActive }) => (
                  <div className={`group relative pl-4 pr-3 py-2 border-2 border-black bg-neutral-900 hover:bg-neutral-800 transition ${isActive ? 'outline outline-2 outline-[var(--neon-pink)] glow-strong font-semibold' : ''}`}>
                    <span className={`absolute left-0 top-0 h-full w-1 ${isActive ? 'bg-[var(--neon-pink)]' : 'bg-neutral-700 group-hover:bg-[var(--neon-blue)]'}`} aria-hidden></span>
                    <div className="flex items-center gap-2 text-sm">
                      <UserIcon size={16} />
                      Users
                    </div>
                  </div>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink to="/search/hashtag" className="block">
                {({ isActive }) => (
                  <div className={`group relative pl-4 pr-3 py-2 border-2 border-black bg-neutral-900 hover:bg-neutral-800 transition ${isActive ? 'outline outline-2 outline-[var(--neon-pink)] glow-strong font-semibold' : ''}`}>
                    <span className={`absolute left-0 top-0 h-full w-1 ${isActive ? 'bg-[var(--neon-pink)]' : 'bg-neutral-700 group-hover:bg-[var(--neon-blue)]'}`} aria-hidden></span>
                    <div className="flex items-center gap-2 text-sm">
                      <TagIcon size={16} />
                      Hashtags
                    </div>
                  </div>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink to="/search/music" className="block">
                {({ isActive }) => (
                  <div className={`group relative pl-4 pr-3 py-2 border-2 border-black bg-neutral-900 hover:bg-neutral-800 transition ${isActive ? 'outline outline-2 outline-[var(--neon-pink)] glow-strong font-semibold' : ''}`}>
                    <span className={`absolute left-0 top-0 h-full w-1 ${isActive ? 'bg-[var(--neon-pink)]' : 'bg-neutral-700 group-hover:bg-[var(--neon-blue)]'}`} aria-hidden></span>
                    <div className="flex items-center gap-2 text-sm">
                      <MusicIcon size={16} />
                      Music
                    </div>
                  </div>
                )}
              </NavLink>
            </li>
            <li>
              <NavLink to="/search/video" className="block">
                {({ isActive }) => (
                  <div className={`group relative pl-4 pr-3 py-2 border-2 border-black bg-neutral-900 hover:bg-neutral-800 transition ${isActive ? 'outline outline-2 outline-[var(--neon-pink)] glow-strong font-semibold' : ''}`}>
                    <span className={`absolute left-0 top-0 h-full w-1 ${isActive ? 'bg-[var(--neon-pink)]' : 'bg-neutral-700 group-hover:bg-[var(--neon-blue)]'}`} aria-hidden></span>
                    <div className="flex items-center gap-2 text-sm">
                      <VideoIcon size={16} />
                      Videos
                    </div>
                  </div>
                )}
              </NavLink>
            </li>
          </ul>
        </div>
      </nav>

      {/* Settings section */}
      <div className="mt-auto">
        <h3 className="text-[11px] uppercase tracking-widest text-neutral-400 border-b-2 border-black pb-1 mb-2">Settings</h3>
        <ul>
          <li>
            <NavLink to="/settings" className="block">
              {({ isActive }) => (
                <div className={`group relative pl-4 pr-3 py-2 border-2 border-black bg-neutral-900 hover:bg-neutral-800 transition ${isActive ? 'outline outline-2 outline-[var(--neon-pink)] glow-strong font-semibold' : ''}`}>
                  <span className={`absolute left-0 top-0 h-full w-1 ${isActive ? 'bg-[var(--neon-pink)]' : 'bg-neutral-700 group-hover:bg-[var(--neon-blue)]'}`} aria-hidden></span>
                  <div className="flex items-center gap-2 text-sm">
                    <SettingsIcon size={16} />
                    Settings
                  </div>
                </div>
              )}
            </NavLink>
          </li>
        </ul>
      </div>
    </aside>
  )
}
