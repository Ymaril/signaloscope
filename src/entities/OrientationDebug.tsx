import { useCallback, useEffect, useMemo, useState } from "react";
import orientation$ from "./orientation/orientation.stream";

type Vec = readonly [number, number, number];

const TAU = Math.PI * 2;
const wrap = (a: number) => ((a % TAU) + TAU) % TAU;

function toAzAlt([E, N, U]: Vec) {
  const alt = Math.asin(Math.max(-1, Math.min(1, U)));
  const az = wrap(Math.atan2(E, N));
  return { az, alt };
}

export default function OrientationDebug() {
  const [v, setV] = useState<Vec | null>(null);
  const supported = typeof AbsoluteOrientationSensor !== "undefined";

  const requestPermission = useCallback(async () => {
    const { requestPermission } =
      (DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      }) ?? {};
    if (!requestPermission) return true;
    return (await requestPermission()) === "granted";
  }, []);

  useEffect(() => {
    const sub = orientation$.subscribe(setV);
    return () => sub.unsubscribe();
  }, []);

  const azAlt = useMemo(() => (v ? toAzAlt(v) : null), [v]);

  return (
    <div
      style={{
        fontFamily: "system-ui, sans-serif",
        padding: 12,
        lineHeight: 1.35,
      }}
    >
      <div style={{ marginBottom: 8 }}>
        <strong>Датчики:</strong> {supported ? "доступны" : "недоступны"}
      </div>
      <button
        onClick={requestPermission}
        style={{ padding: "8px 12px", borderRadius: 8 }}
      >
        Включить датчики
      </button>
      <div style={{ marginTop: 12 }}>
        <div>
          <strong>Вектор ENU:</strong>{" "}
          {v
            ? `[${v[0].toFixed(4)}, ${v[1].toFixed(4)}, ${v[2].toFixed(4)}]`
            : "—"}
        </div>
        <div>
          <strong>Азимут (истинный):</strong>{" "}
          {azAlt ? `${((azAlt.az * 180) / Math.PI).toFixed(1)}°` : "—"}
        </div>
        <div>
          <strong>Высота:</strong>{" "}
          {azAlt ? `${((azAlt.alt * 180) / Math.PI).toFixed(1)}°` : "—"}
        </div>
      </div>
    </div>
  );
}
