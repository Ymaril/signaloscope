import { useMemo } from "react"
import { Reticle } from "./Reticle"

export type ReticleOverlayProps = {
  values: number[]
  strokeWidth?: number
  spread?: number
  softness?: number
  alpha?: number
}

export default function ReticleOverlay({
  values,
  strokeWidth = 12,
  spread = 4,
  softness = 1.5,
  alpha = 0.22
}: ReticleOverlayProps) {
  const sorted = useMemo(() => [...values].sort((a, b) => b - a), [values])

  return (
    <svg viewBox="0 0 700 200" width={700} height={200} style={{ isolation: "isolate" }}>
      <g opacity={alpha} style={{ filter: `blur(${softness}px)` }}>
        {sorted.map((v, i) => (
          <Reticle key={`halo-${i}`} value={v} strokeWidth={strokeWidth + spread * 2} />
        ))}
      </g>

      <g>
        {sorted.map((v, i) => (
          <Reticle key={`main-${i}`} value={v} strokeWidth={strokeWidth} />
        ))}
      </g>
    </svg>
  )
}
