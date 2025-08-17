import { useMemo } from "react";
import { Reticle } from "./Reticle";

export type ReticleOverlayProps = {
  values: number[];
  width?: number;
  height?: number;
  padding?: number;
};

export default function ReticleOverlay({
  values,
  width = 700,
  height = 200,
  padding = 20,
}: ReticleOverlayProps) {
  const sorted = useMemo(() => [...values].sort((a, b) => b - a), [values]);

  const softnessPx = Math.max(0.5, width * 0.002);
  const alpha = 0.18;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      style={{ isolation: "isolate" }}
    >
      <g opacity={alpha} style={{ filter: `blur(${softnessPx}px)` }}>
        {sorted.map((v, i) => (
          <Reticle
            key={`halo-${i}`}
            value={v}
            width={width}
            height={height}
            padding={padding}
          />
        ))}
      </g>

      <g>
        {sorted.map((v, i) => (
          <Reticle
            key={`main-${i}`}
            value={v}
            width={width}
            height={height}
            padding={padding}
          />
        ))}
      </g>
    </svg>
  );
}
