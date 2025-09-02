import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { api } from '../lib/api'
import type { TikUser } from '../types.ts'
import { UserCard } from '../components/Card'
import VideoCardPoster from '../components/VideoCardPoster'
import Grid from '../components/Grid'

export default function UserDetailPage() {
  const { username } = useParams()
  const [user, setUser] = useState<TikUser | null>(null)

  useEffect(() => {
    if (username) api.user(username).then(setUser)
  }, [username])

  if (!username) return <div>Missing username</div>

  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">User: @{username}</h1>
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
