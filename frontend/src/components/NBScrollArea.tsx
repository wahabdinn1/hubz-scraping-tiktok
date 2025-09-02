import type { ReactNode } from 'react'

interface NBScrollAreaProps {
  className?: string
  children: ReactNode
}

// Neobrutalist Scroll Area: thick borders, dark bg, neon glow, vertical scroll
export default function NBScrollArea({ className, children }: NBScrollAreaProps) {
  return (
    <div
      className={`border-2 border-black bg-black/70 rounded-sm neon-glow overflow-y-auto nb-scroll ${className ?? ''}`}
    >
      {children}
    </div>
  )
}
