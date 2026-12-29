import { useId } from 'react'

// A twisted bundle of filaments, drawn from a single cycle with a phase offset.
const filaments = Array.from({ length: 20 }, (_, i) => {
  const phase = (i / 19 - 0.5) * 1.2
  return Array.from({ length: 67 }, (_, n) => {
    const u = n / 66
    const envelope = Math.sin(Math.PI * u) ** 0.69
    const y = Math.sin(2 * Math.PI * u + phase) * (0.91 + 0.46 * phase) * envelope
    return `${n ? 'L' : 'M'}${(u * 180).toFixed(2)},${(44 - 41 * y - 7 * (u - 0.5)).toFixed(2)}`
  }).join(' ')
})

export function Waveform({ className = '' }) {
  const id = useId()
  return (
    <svg
      viewBox="0 0 180 88"
      className={`waveform ${className}`}
      aria-hidden="true"
      fill="none"
      strokeWidth="1.32"
    >
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.3" gradientUnits="objectBoundingBox">
          <stop stopColor="var(--tint,#7651ff)" />
          <stop offset=".39" stopColor="var(--highlight,#d9c8ff)" />
          <stop offset=".61" stopColor="var(--tint,#7651ff)" />
          <stop offset=".92" stopColor="var(--highlight,#d9c8ff)" />
        </linearGradient>
      </defs>
      <g stroke={`url(#${id})`}>
        {filaments.map((d, i) => (
          <path key={i} d={d} style={{ '--line-no': i }} />
        ))}
      </g>
    </svg>
  )
}
