// useRotation.ts
import { useCallback, useEffect, useRef, useState } from "react";
import { Quaternion, Vector3 } from "three";

type Dir = [number, number, number] | null;

export function useRotation(options?: { frequency?: number; alpha?: number }) {
  const frequency = options?.frequency ?? 30;
  const alpha = options?.alpha ?? 0.2;

  const [direction, setDirection] = useState<Dir>(null);
  const qFilt = useRef(new Quaternion());
  const hasQ = useRef(false);
  const forward = useRef(new Vector3(0, 0, -1));
  const out = useRef(new Vector3());

  const requestPermission = useCallback(async () => {
    const w: any = window;
    if (typeof w.DeviceOrientationEvent?.requestPermission === "function") {
      try {
        return (
          (await w.DeviceOrientationEvent.requestPermission()) === "granted"
        );
      } catch {
        return false;
      }
    }
    return true;
  }, []);

  useEffect(() => {
    const w: any = window;
    if (!("AbsoluteOrientationSensor" in w)) return;

    let stopped = false;
    const sensor = new w.AbsoluteOrientationSensor({
      frequency,
      referenceFrame: "screen",
    });

    const onReading = () => {
      if (stopped) return;
      const arr = sensor.quaternion as [number, number, number, number] | null;
      if (!arr) return;
      const qNext = new Quaternion(arr[0], arr[1], arr[2], arr[3]);
      if (!hasQ.current) {
        qFilt.current.copy(qNext);
        hasQ.current = true;
      } else {
        qFilt.current.slerp(qNext, alpha);
      }
      out.current
        .copy(forward.current)
        .applyQuaternion(qFilt.current)
        .normalize();
      setDirection([out.current.x, out.current.y, out.current.z]);
    };

    sensor.addEventListener("reading", onReading);
    try {
      sensor.start();
    } catch {}
    return () => {
      stopped = true;
      sensor.removeEventListener("reading", onReading);
      sensor.stop();
    };
  }, [frequency, alpha]);

  return { direction, requestPermission };
}
