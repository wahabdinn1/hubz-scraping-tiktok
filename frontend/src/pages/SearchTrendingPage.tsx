import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Video } from '../types.ts'
import Grid from '../components/Grid'
import VideoCardPoster from '../components/VideoCardPoster'
import SearchBar from '../components/SearchBar'
import NBProgress from '../components/NBProgress'

export default function SearchTrendingPage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(false)

  const onSearch = (value: string) => {
    const limit = Math.max(1, Math.min(parseInt(value) || 12, 50))
    setLoading(true)
    api
      .trending(limit)
      .then(setVideos)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    setLoading(true)
    api
      .trending(12)
      .then(setVideos)
      .finally(() => setLoading(false))
  }, [])

  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">Search Trending</h1>
      <div className="nb-card mb-4 space-y-3">
        <p className="mb-2 text-sm text-neutral-600">Enter a number to set the limit (1-50).</p>
        <SearchBar placeholder="Limit e.g. 12" onSubmit={onSearch} buttonText="Load" />
        <NBProgress active={loading} />
      </div>
      <Grid>
        {videos.map((v) => (
          <VideoCardPoster key={v.id} video={v} />
        ))}
      </Grid>
    </section>
  )
}
