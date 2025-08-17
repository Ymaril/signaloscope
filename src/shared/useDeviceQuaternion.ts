import { useEffect, useMemo, useState } from "react";
import type { Quat } from "./types";

export function useDeviceQuaternion(frequency = 30) {
  const [quaternion, setQuaternion] = useState<Quat>(null);
  const supported = useMemo(() => {
    return (
      typeof AbsoluteOrientationSensor !== "undefined" &&
      typeof DeviceOrientationEvent !== "undefined"
    );
  }, []);

  const requestPermission = useMemo(() => {
    return (
      (DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      }) ?? {}
    )?.requestPermission;
  }, []);

  useEffect(() => {
    if (!supported) return;
    const sensor = new AbsoluteOrientationSensor({
      frequency,
      referenceFrame: "screen",
    });

    const onReading = () => {
      const { quaternion } = sensor;

      if (!quaternion) return;

      setQuaternion(quaternion as unknown as Quat);
    };

    sensor.addEventListener("reading", onReading);
    sensor.start();

    return () => {
      sensor.removeEventListener("reading", onReading);
      sensor.stop();
    };
  }, [supported, frequency]);

  return { quaternion, requestPermission, supported };
}
