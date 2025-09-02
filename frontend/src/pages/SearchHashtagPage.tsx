import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import type { Video } from '../types.ts'
import Grid from '../components/Grid'
import VideoCardPoster from '../components/VideoCardPoster'
import SearchBar from '../components/SearchBar'
import NBProgress from '../components/NBProgress'

export default function SearchHashtagPage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onSearch = async (tag: string) => {
    if (!tag) return
    setLoading(true)
    setError(null)
    try {
      const res = await api.hashtag(tag, 20)
      setVideos(res)
    } catch (e: any) {
      setError(
        `Failed to load hashtag videos. This may require a valid TikTok ms-token due to stricter endpoints. Go to Settings to add your token(s). (${e?.message || e})`,
      )
      setVideos([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">Search Hashtag</h1>
      <div className="nb-card mb-4 space-y-3">
        <SearchBar placeholder="Enter hashtag (without #)" onSubmit={onSearch} />
        <NBProgress active={loading} />
        {error && (
          <div className="text-xs sm:text-sm font-semibold text-[var(--neon-pink)]">
            {error}{' '}
            <Link to="/settings" className="underline text-[var(--neon-blue)]">
              Open Settings
            </Link>
          </div>
        )}
      </div>
      <Grid>
        {videos.map((v) => (
          <VideoCardPoster key={v.id} video={v} />
        ))}
      </Grid>
    </section>
  )
}
