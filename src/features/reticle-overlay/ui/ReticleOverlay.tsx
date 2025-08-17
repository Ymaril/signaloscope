import { useMemo } from 'react'
import { Reticle } from './Reticle'

export type ReticleOverlayProps = {
  values: number[]
}

export default function ReticleOverlay({ values }: ReticleOverlayProps) {
  const sorted = useMemo(
    () => [...values].sort((a, b) => b - a),
    [values]
  )

  return (
    <svg
      viewBox="0 0 700 200"
      width="700"
      height="200"
      style={{
        mixBlendMode: 'screen',
        filter: 'drop-shadow(0 0 4px rgba(0,0,0,.8))',
      }}
    >
    {sorted.map((v, i) => (
      <g key={i} className="reticle">
        <Reticle value={v} />
      </g>
    ))}
    </svg>
  )
}
