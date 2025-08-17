import { useId, useState } from "react";
import { Camera } from "@/entities/camera";
import { ReticleOverlay } from "@/features/reticle-overlay";
import s from "./App.module.css";

export default function App() {
  const [roundnessA, setRoundnessA] = useState(0.5);
  const [roundnessB, setRoundnessB] = useState(0.5);

  const RETICLE_H = 200;
  const RETICLE_W = 1000;

  const idA = useId();
  const idB = useId();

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
        <label htmlFor={idA}>Скругление: {roundnessA.toFixed(3)}</label>
        <input
          id={idA}
          type="range"
          min={0}
          max={1}
          step={0.001}
          value={roundnessA}
          onChange={(e) => setRoundnessA(parseFloat(e.target.value))}
          className={s.slider}
        />

        <label htmlFor={idB}>Скругление 2: {roundnessB.toFixed(3)}</label>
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

      <div className={s.bottom}>
        <p>Здесь будет нижняя панель: статус/подсказки/кнопки</p>
      </div>
    </>
  );
}
