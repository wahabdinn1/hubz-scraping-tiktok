import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Video } from '../types.ts'
import Grid from '../components/Grid'
import VideoCardPoster from '../components/VideoCardPoster'
import NBProgress from '../components/NBProgress'

export default function Dashboard() {
  const [videos, setVideos] = useState<Video[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    api
      .trending(12, 0)
      .then(setVideos)
      .finally(() => setLoading(false))
  }, [])

  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">Trending</h1>
      <div className="nb-card mb-4">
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
