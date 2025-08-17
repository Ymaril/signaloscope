import { useId, useEffect, useMemo, useState } from "react";
import { Camera } from "@/entities/camera";
import { ReticleOverlay } from "@/features/reticle-overlay";
import s from "./App.module.css";
import { useRotation } from "@/shared/useRotation";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export default function App() {
  const [roundnessA, setRoundnessA] = useState(0.5);
  const [roundnessB, setRoundnessB] = useState(0.5);

  const RETICLE_H = 200;
  const RETICLE_W = 1000;
  const idB = useId();

  // задай цель напрямую в виде вектора (пример — нормализованный)
  const target = useMemo<[number, number, number]>(() => {
    const v: [number, number, number] = [0.34, 0.94, 0.34];
    const L = Math.hypot(v[0], v[1], v[2]) || 1;
    return [v[0] / L, v[1] / L, v[2] / L];
  }, []);

  // порог конуса (например, 60°) — считаем cos один раз
  const cosLimit = useMemo(() => Math.cos((60 * Math.PI) / 180), []);

  const { direction, requestPermission } = useRotation({
    frequency: 30,
    alpha: 0.25,
  });

  useEffect(() => {
    if (!direction) return;
    const dot =
      direction[0] * target[0] +
      direction[1] * target[1] +
      direction[2] * target[2];
    const score = dot <= cosLimit ? 0 : (dot - cosLimit) / (1 - cosLimit);
    setRoundnessA(clamp01(score));
  }, [direction, target, cosLimit]);

  return (
    <>
      <div className={s.background} aria-hidden>
        <Camera />
      </div>

      <div
        className={s.reticleWrap}
        style={{ width: `min(92vw, ${RETICLE_W}px)` }}
      >
        <ReticleOverlay
          values={[roundnessA, roundnessB]}
          height={RETICLE_H}
          width={RETICLE_W}
        />
      </div>

      <div
        className={s.controls}
        style={{ top: `calc(50% + ${RETICLE_H / 2}px + 16px)` }}
      >
        <div className={s.row}>
          <strong>Наведение на цель:</strong>{" "}
          {direction
            ? `${(roundnessA * 100).toFixed(0)}%`
            : "нужно включить датчики"}
        </div>

        <button
          onClick={requestPermission}
          className={s.button}
          style={{ marginTop: 8 }}
        >
          Включить датчики
        </button>

        <label htmlFor={idB} style={{ marginTop: 16 }}>
          Скругление 2: {roundnessB.toFixed(3)}
        </label>
        <input
          id={idB}
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={roundnessB}
          onChange={(e) => setRoundnessB(parseFloat(e.target.value))}
          className={s.slider}
        />
      </div>
    </>
  );
}
