import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './App.css'
import Navbar from './components/Navbar'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import SearchTrendingPage from './pages/SearchTrendingPage'
import SearchUserPage from './pages/SearchUserPage'
import SearchHashtagPage from './pages/SearchHashtagPage'
import SearchMusicPage from './pages/SearchMusicPage'
import SearchVideoPage from './pages/SearchVideoPage'
import UserDetailPage from './pages/UserDetailPage'
import SettingsPage from './pages/SettingsPage'

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex">
        <Sidebar />
        <div className="flex-1 min-h-screen flex flex-col">
          <Navbar className="md:hidden" />
          <main className="container mx-auto px-4 py-6 flex-1">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/search/trending" element={<SearchTrendingPage />} />
              <Route path="/search/user" element={<SearchUserPage />} />
              <Route path="/search/hashtag" element={<SearchHashtagPage />} />
              <Route path="/search/music" element={<SearchMusicPage />} />
              <Route path="/search/video" element={<SearchVideoPage />} />
              <Route path="/user/:username" element={<UserDetailPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </main>
          <footer className="text-center py-6 text-sm text-neutral-500">TikTok Scraper App</footer>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
