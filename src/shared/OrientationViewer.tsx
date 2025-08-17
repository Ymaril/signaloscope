import { useOrientation } from "./useOrientation";

export default function OrientationViewer() {
  const o = useOrientation({
    frequency: 30,
    referenceFrame: "device",
    smoothWindow: 10,
    autoStart: false,
  });

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", padding: 16 }}>
      <h2>Orientation Viewer</h2>
      <button onClick={o.requestPermission} style={{ marginBottom: 12 }}>
        Включить датчики
      </button>
      <div>status: {o.status}</div>
      <div>Yaw (heading): {o.headingDeg?.toFixed(1) ?? "—"}°</div>
      <div>Pitch: {o.pitchDeg?.toFixed(1) ?? "—"}°</div>
      <div>Roll: {o.rollDeg?.toFixed(1) ?? "—"}°</div>
      <div>
        Forward ENU:{" "}
        {o.forwardENU ? o.forwardENU.map((v) => v.toFixed(3)).join(", ") : "—"}
      </div>
      <div>
        σ(heading): {o.quality.headingStdDeg?.toFixed(2) ?? "—"}° (n=
        {o.quality.samples})
      </div>
    </div>
  );
}
