import { useState } from 'react'
import { api } from '../lib/api'
import type { TikUser } from '../types.ts'
import { UserCard } from '../components/Card'
import Grid from '../components/Grid'
import VideoCardPoster from '../components/VideoCardPoster'
import SearchBar from '../components/SearchBar'
import NBProgress from '../components/NBProgress'

export default function SearchUserPage() {
  const [user, setUser] = useState<TikUser | null>(null)
  const [loading, setLoading] = useState(false)

  const onSearch = async (username: string) => {
    if (!username) return
    setLoading(true)
    try {
      const data = await api.user(username)
      setUser(data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">Search User</h1>
      <div className="nb-card mb-4 space-y-3">
        <SearchBar placeholder="Enter username" onSubmit={onSearch} />
        <NBProgress active={loading} />
      </div>

      {user && (
        <div className="space-y-4">
          <UserCard user={user} />
          <h2 className="text-xl font-semibold">Videos</h2>
          <Grid>
            {(user.videos || []).map((v) => (
              <VideoCardPoster key={v.id} video={v} />
            ))}
          </Grid>
        </div>
      )}
    </section>
  )
}
