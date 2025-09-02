import { useEffect, useState } from 'react'
import { api } from '../lib/api'

export default function SettingsPage() {
  const [tokensText, setTokensText] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    setLoading(true)
    setError(null)
    api
      .getMsTokens()
      .then((res) => {
        if (!mounted) return
        setTokensText((res.tokens || []).join('\n'))
      })
      .catch((e) => {
        if (!mounted) return
        setError(`Failed to load tokens: ${e?.message || e}`)
      })
      .finally(() => mounted && setLoading(false))
    return () => {
      mounted = false
    }
  }, [])

  const parseTokens = (text: string): string[] => {
    return text
      .split(/[\n,]/)
      .map((t) => t.trim())
      .filter((t) => !!t)
  }

  const onSave = async () => {
    setSaving(true)
    setMessage(null)
    setError(null)
    try {
      const tokens = parseTokens(tokensText)
      const res = await api.setMsTokens(tokens)
      setMessage(`Saved ${res.tokens.length} token(s). Sessions restarted.`)
    } catch (e: any) {
      setError(`Failed to save tokens: ${e?.message || e}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h1 className="text-2xl font-bold mb-4">Settings</h1>
      <div className="nb-card space-y-4">
        <div>
          <h2 className="font-semibold mb-1">TikTok ms-token(s)</h2>
          <p className="text-xs text-neutral-400 mb-2">
            Paste one token per line, or separate with commas. Updating tokens will restart the backend TikTok sessions.
          </p>
          <textarea
            className="w-full h-40 p-3 border-2 border-black bg-neutral-900 text-white nb-outline nb-scroll"
            placeholder="msToken_abcdef...\nmsToken_123456..."
            value={tokensText}
            onChange={(e) => setTokensText(e.target.value)}
            disabled={loading || saving}
          />
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onSave} className="nb-btn" disabled={saving || loading}>
            {saving ? 'Saving…' : 'Save Tokens'}
          </button>
          {loading && <span className="text-xs text-neutral-400">Loading…</span>}
        </div>
        {message && <div className="text-xs font-semibold text-[var(--neon-green)]">{message}</div>}
        {error && (
          <div className="text-xs font-semibold text-[var(--neon-pink)]">
            {error}
          </div>
        )}
      </div>
    </section>
  )
}
