import { useEffect, useState } from 'react'

/**
 * Neobrutalist progress bar
 * - If `indeterminate` is true (default), it shows an animated sliding bar when `active` is true
 * - If `value` provided (0-100), it renders a determinate bar
 */
export default function NBProgress({ active, indeterminate = true, value }: { active: boolean; indeterminate?: boolean; value?: number }) {
  const [visible, setVisible] = useState(active)

  useEffect(() => {
    if (active) setVisible(true)
    else {
      // allow quick fade-out after load completes
      const t = setTimeout(() => setVisible(false), 250)
      return () => clearTimeout(t)
    }
  }, [active])

  if (!visible) return null

  const pct = Math.max(0, Math.min(value ?? 0, 100))

  return (
    <div className="relative h-3 border-4 border-black bg-black overflow-hidden rounded-sm shadow-[var(--nb-shadow)]">
      {indeterminate ? (
        <div
          className={`absolute inset-y-0 left-0 w-1/3 bg-[var(--neon-pink)] animate-[nbprogress_1.2s_linear_infinite] ${
            active ? '' : 'opacity-0'
          }`}
          style={{ boxShadow: '0 0 var(--glow-2) var(--neon-pink), 0 0 var(--glow-1) var(--neon-blue)' }}
        />
      ) : (
        <div
          className="h-full bg-[var(--neon-blue)]"
          style={{ width: `${pct}%`, boxShadow: '0 0 var(--glow-2) var(--neon-blue)' }}
        />
      )}
    </div>
  )
}
