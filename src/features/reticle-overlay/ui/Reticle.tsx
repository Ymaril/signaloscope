export type ReticleProps = {
  value: number
  strokeWidth?: number
}

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3)
const easeOutQuad = (x: number) => 1 - Math.pow(1 - x, 2)

export function Reticle({
  value,
  strokeWidth = 12
}: ReticleProps) {
  const FINISH = 0.95
  const PADDING = 20
  const vRaw = clamp(value)
  const v = clamp(vRaw / FINISH)

  const y1 = PADDING
  const y2 = 200 - PADDING
  const halfChord = (y2 - y1) / 2

  const tRound = easeOutCubic(v)
  const phi = Math.max(tRound * Math.PI, 1e-6)
  const R = halfChord / Math.sin(phi / 2)

  const centerX = 700 / 2
  const tAnchor = easeOutQuad(v)
  const leftX = lerp(PADDING, centerX, tAnchor)
  const rightX = lerp(700 - PADDING, centerX, tAnchor)

  const dLeft  = `M ${leftX} ${y1} A ${R} ${R} 0 0 0 ${leftX} ${y2}`
  const dRight = `M ${rightX} ${y1} A ${R} ${R} 0 0 1 ${rightX} ${y2}`

  const strokeColor = vRaw > 0.90 ? "#38c670ff" : "#691910ff"

  return (
    <g stroke={strokeColor} fill="none" strokeLinecap="round" vectorEffect="non-scaling-stroke">
      <path d={dRight} strokeWidth={strokeWidth} />
      <path d={dLeft} strokeWidth={strokeWidth} />
    </g>
  )
}
