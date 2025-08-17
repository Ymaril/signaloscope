import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import { Camera } from '@/entities/camera'
import s from './App.module.css'
import { ReticleOverlay } from '@/features/reticle-overlay'

export default function App() {
  const [count, setCount] = useState(0)
  const [roundness, setRoundness] = useState(0.5); // 0..1
  const [roundness2, setRoundness2] = useState(0.5); // 0..1

  const values = [0.5, 0, 1]

  return (
    <>
      <div className={s.background} aria-hidden>
        <Camera />
      </div>

      {/* Контент – центрирован по экрану */}
      <div className={s.page}>
        <div className={s.logoRow}>
          <a href="https://vite.dev" target="_blank">
            <img src={viteLogo} className={s.logo} alt="Vite logo" />
          </a>
          <a href="https://react.dev" target="_blank">
            <img src={reactLogo} className={`${s.logo} ${s.logoReact}`} alt="React logo" />
          </a>
        </div>

        <h1 className={s.title}>Vite + React</h1>

        <ReticleOverlay values={[roundness, roundness2]} height={200} width={1000}/>
        <div style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
          <label style={{ display: "block", marginBottom: 8 }}>
            Уровень скругления: {roundness.toFixed(3)}
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={roundness}
            onChange={(e) => setRoundness(parseFloat(e.target.value))}
            style={{ width: 400, marginBottom: 16 }}
          />
        </div>
        <div style={{ padding: 24, fontFamily: "system-ui, sans-serif" }}>
          <label style={{ display: "block", marginBottom: 8 }}>
            Уровень скругления2: {roundness2.toFixed(3)}
          </label>
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={roundness2}
            onChange={(e) => setRoundness2(parseFloat(e.target.value))}
            style={{ width: 400, marginBottom: 16 }}
          />
        </div>

        <div className={s.card}>
          <button onClick={() => setCount(c => c + 1)}>
            count is {count}
          </button>
          <p className={s.helper}>
            Edit <code>src/App.tsx</code> and save to test HMR
          </p>
        </div>

        <p className={s.readDocs}>
          Click on the Vite and React logos to learn more
        </p>
      </div>
    </>
  )
}
