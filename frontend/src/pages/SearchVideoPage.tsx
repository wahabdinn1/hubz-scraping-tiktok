import { useState } from 'react'
import { api } from '../lib/api'
import type { Video } from '../types.ts'
import Grid from '../components/Grid'
import VideoCardPoster from '../components/VideoCardPoster'
import SearchBar from '../components/SearchBar'
import NBProgress from '../components/NBProgress'

export default function SearchVideoPage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(false)

  const onSearch = async (q: string) => {
    if (!q) return
    setLoading(true)
    try {
      const res = (await api.search(q, 'video', 20)) as unknown as Video[]
      setVideos(res)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">Search Videos</h1>
      <div className="nb-card mb-4 space-y-3">
        <SearchBar placeholder="Enter keyword or video ID" onSubmit={onSearch} />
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
