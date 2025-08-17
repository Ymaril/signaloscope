import { useId, useMemo, useEffect, useState } from "react";
import { Camera } from "@/entities/camera";
import { ReticleOverlay } from "@/features/reticle-overlay";
import s from "./App.module.css";
import { useOrientation } from "@/shared/useOrientation";

const deg2rad = (d: number) => (d * Math.PI) / 180;
const rad2deg = (r: number) => (r * 180) / Math.PI;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

function azElToENU(azDeg: number, elDeg: number): [number, number, number] {
  const az = deg2rad(azDeg),
    el = deg2rad(elDeg);
  const ce = Math.cos(el),
    sa = Math.sin(az),
    ca = Math.cos(az);
  const x = ce * sa;
  const y = ce * ca;
  const z = Math.sin(el);
  const L = Math.hypot(x, y, z) || 1;
  return [x / L, y / L, z / L];
}
function angleBetween(
  u: [number, number, number],
  v: [number, number, number],
) {
  const dot = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const cu = Math.min(1, Math.max(-1, dot));
  return Math.acos(cu);
}
// было: scoreGaussian(...)
function scoreCosineWindow(angleDeg: number, maxDeg = 60) {
  // 0..maxDeg → 1..0 по полуволне косинуса, за пределами — 0
  if (angleDeg >= maxDeg) return 0;
  const t = angleDeg / maxDeg; // 0..1
  return clamp01((Math.cos(Math.PI * t) + 1) / 2);
}

export default function App() {
  const [roundnessA, setRoundnessA] = useState(0.5);
  const [roundnessB, setRoundnessB] = useState(0.5);

  const RETICLE_H = 200;
  const RETICLE_W = 1000;

  const idB = useId();

  const TARGET_AZ = 110;
  const TARGET_EL = 20;
  const targetENU = useMemo(
    () => azElToENU(TARGET_AZ, TARGET_EL),
    [TARGET_AZ, TARGET_EL],
  );

  const o = useOrientation({
    frequency: 30,
    referenceFrame: "device",
    smoothWindow: 12,
    autoStart: false,
  });

  useEffect(() => {
    if (!o.forwardENU) return;
    const angRad = angleBetween(o.forwardENU, targetENU);
    const angDeg = rad2deg(angRad);
    const score = scoreCosineWindow(angDeg, 60); // ← тут конус 60°
    setRoundnessA(score);
  }, [o.forwardENU, targetENU]);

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
          {o.status === "ok"
            ? `${(roundnessA * 100).toFixed(0)}%`
            : o.status === "need-permission"
              ? "нужно включить датчики"
              : o.status}
        </div>
        <button
          onClick={o.requestPermission}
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

      <div
        className={s.bottom}
        style={{ marginTop: 8, fontSize: 12, opacity: 0.75 }}
      >
        Цель: az={TARGET_AZ}°, el={TARGET_EL}°
        {o.azEl && (
          <>
            {" "}
            Текущее: az={o.azEl.az.toFixed(0)}°, el={o.azEl.el.toFixed(0)}°
          </>
        )}
      </div>
    </>
  );
}
