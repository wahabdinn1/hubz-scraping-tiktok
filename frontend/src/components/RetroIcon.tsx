import type { ReactNode } from 'react'

export type GlowIntensity = 'off' | 'soft' | 'default' | 'strong'

type IconProps = {
  size?: number
  className?: string
  glow?: GlowIntensity
}

function glowClass(glow: GlowIntensity = 'default') {
  switch (glow) {
    case 'off':
      return 'glow-off'
    case 'soft':
      return 'glow-soft'
    case 'strong':
      return 'glow-strong'
    default:
      return 'glow'
  }
}

function BaseIcon({ size = 18, className = '', glow = 'default', children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`neon-glow ${glowClass(glow)} ${className}`}
      style={{ shapeRendering: 'crispEdges' }}
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="square"
      strokeLinejoin="bevel"
      aria-hidden
    >
      {children}
    </svg>
  )
}

export function LogoIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="6" width="14" height="12" rx="1" />
      <polygon points="11,12 16,9 16,15" fill="currentColor" />
      <rect x="19" y="9" width="2" height="6" />
    </BaseIcon>
  )
}

export function HomeIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <polygon points="4,11 12,4 20,11 20,20 4,20" />
      <rect x="10" y="14" width="4" height="6" />
    </BaseIcon>
  )
}

export function FireIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3c3 4-1 5 2 8 1.5 1.5 2 3 2 4 0 3-2.5 5-6 5s-6-2-6-5c0-2 1.2-3.8 3.5-5.5C8 8 8 6 9 5c.5-.5 1.5-1.5 3-2z" />
    </BaseIcon>
  )
}

export function UserIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="8" r="4" />
      <rect x="6" y="14" width="12" height="6" rx="2" />
    </BaseIcon>
  )
}

export function TagIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M3 12l9-9h6v6l-9 9L3 12z" />
      <rect x="15" y="6" width="2" height="2" />
    </BaseIcon>
  )
}

export function MusicIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M9 5v11.5A2.5 2.5 0 1 1 7 14V7h10v7.5a2.5 2.5 0 1 1-2-2.5V5H9z" />
    </BaseIcon>
  )
}

export function VideoIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="3" y="6" width="14" height="12" rx="1" />
      <polygon points="11,12 16,9 16,15" />
    </BaseIcon>
  )
}

export function SettingsIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1" />
    </BaseIcon>
  )
}
