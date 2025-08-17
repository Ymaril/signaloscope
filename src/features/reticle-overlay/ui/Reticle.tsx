export type ReticleProps = {
  value: number;
  width: number;
  height: number;
  padding?: number;
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeOutQuad = (x: number) => 1 - Math.pow(1 - x, 2);

export function Reticle({ value, width, height, padding = 20 }: ReticleProps) {
  const FINISH = 0.95;
  const RATIO_TARGET = 6.65;
  const RATIO_MIN = 6;
  const RATIO_MAX = 7.5;

  const vRaw = clamp01(value);
  const v = clamp01(vRaw / FINISH);

  const py = Math.max(0, Math.min(padding, height / 2 - 1));
  const y1 = py;
  const y2 = height - py;
  const halfChord = (y2 - y1) / 2;

  const tRound = easeOutCubic(v);
  const phi = Math.max(tRound * Math.PI, 1e-6);
  const R = halfChord / Math.sin(phi / 2);

  const R0 = halfChord;
  const swDesired = R0 / RATIO_TARGET;
  const swMin = R0 / RATIO_MAX;
  const swMax = R0 / RATIO_MIN;
  const swFinal = Math.max(1, Math.min(swMax, Math.max(swMin, swDesired)));

  const centerX = width / 2;
  const pxBase = Math.max(0, Math.min(padding, width / 2 - 1));
  const px = Math.max(pxBase, swFinal / 2);

  const tAnchor = easeOutQuad(v);
  const leftX = lerp(px, centerX, tAnchor);
  const rightX = lerp(width - px, centerX, tAnchor);

  const sw = lerp(swFinal * 0.5, swFinal, tAnchor);

  const dLeft = `M ${leftX} ${y1} A ${R} ${R} 0 0 0 ${leftX} ${y2}`;
  const dRight = `M ${rightX} ${y1} A ${R} ${R} 0 0 1 ${rightX} ${y2}`;

  const strokeColor = vRaw > 0.9 ? "#38c670ff" : "#971d0fff";

  return (
    <g
      stroke={strokeColor}
      fill="none"
      strokeLinecap="round"
      vectorEffect="non-scaling-stroke"
    >
      <path d={dRight} strokeWidth={sw} />
      <path d={dLeft} strokeWidth={sw} />
    </g>
  );
}
