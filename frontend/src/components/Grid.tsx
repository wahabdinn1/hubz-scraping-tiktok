import type { ReactNode } from 'react'

export default function Grid({ children }: { children: ReactNode }) {
  return (
    <div
      className="grid gap-3 sm:gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-4"
    >
      {children}
    </div>
  )
}
