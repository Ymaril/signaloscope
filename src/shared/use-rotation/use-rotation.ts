import { useEffect, useState, useCallback } from "react";
import { deviceQuaternion$ } from "../heading/create-device-quaternion-stream";
import {
  toThreeQuaternion,
  smoothQuaternion,
  distinctQuaternion,
  toDirection,
  distinctDirection,
} from "../heading/operators";

type Dir = readonly [number, number, number] | null;

export default function useRotation(frequency: number = 30) {
  const alpha = 0.2;
  const quatEps = 1e-6;
  const dirEps = 1e-3;
  const forwardTuple = [0, 0, -1] as const;

  const supported = typeof AbsoluteOrientationSensor !== "undefined";

  const [direction, setDirection] = useState<Dir>(null);

  const requestPermission = useCallback(async () => {
    const { requestPermission } =
      (DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      }) ?? {};
    if (!requestPermission) return true;

    return (await requestPermission()) === "granted";
  }, []);

  useEffect(() => {
    if (!supported) return;

    let q$ = deviceQuaternion$(frequency)
      .pipe(
        toThreeQuaternion(),
        smoothQuaternion(alpha),
        distinctQuaternion(quatEps),
        toDirection(forwardTuple),
        distinctDirection(dirEps),
      )
      .subscribe(setDirection);

    return () => q$.unsubscribe();
  }, [supported]);

  return { direction, supported, requestPermission };
}
