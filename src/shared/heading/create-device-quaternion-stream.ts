import { Observable } from "rxjs";
import type { Quaternion } from "./types";

export const createDeviceQuaternion$ = (frequency = 30) =>
  new Observable<Quaternion>((sub) => {
    if (typeof AbsoluteOrientationSensor === "undefined") {
      sub.complete();
      return;
    }

    const sensor = new AbsoluteOrientationSensor({
      frequency,
      referenceFrame: "screen",
    });

    const onReading = () => {
      const { quaternion } = sensor;

      if (quaternion) sub.next(quaternion as unknown as Quaternion);
    };
    const onError = (e: any) => sub.error(e?.error ?? e);

    sensor.addEventListener("reading", onReading);
    sensor.addEventListener("error", onError as EventListener);

    try {
      sensor.start();
    } catch (e) {
      sub.error(e);
    }

    return () => {
      sensor.removeEventListener("reading", onReading);
      sensor.removeEventListener("error", onError as EventListener);
      try {
        sensor.stop();
      } catch {}
    };
  });
