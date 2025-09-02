import { useState } from 'react'
import { api } from '../lib/api'
import type { Music } from '../types.ts'
import { MusicCard } from '../components/Card'
import SearchBar from '../components/SearchBar'
import NBProgress from '../components/NBProgress'

export default function SearchMusicPage() {
  const [items, setItems] = useState<Music[]>([])
  const [loading, setLoading] = useState(false)

  const onSearch = async (q: string) => {
    if (!q) return
    setLoading(true)
    try {
      const res = (await api.search(q, 'music', 20)) as unknown as Music[]
      setItems(res)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">Search Music</h1>
      <div className="nb-card mb-4 space-y-3">
        <SearchBar placeholder="Enter keyword" onSubmit={onSearch} />
        <NBProgress active={loading} />
      </div>
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {items.map((m) => (
          <MusicCard key={m.id} music={m} />
        ))}
      </div>
    </section>
  )
}
