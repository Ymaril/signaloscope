import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type Quat = [number, number, number, number];
export type Vec3 = [number, number, number];

export type OrientationData = {
  quaternion: Quat | null;
  headingDeg: number | null;
  pitchDeg: number | null;
  rollDeg: number | null;
  forwardENU: Vec3 | null;
  azEl: { az: number; el: number } | null;
  quality: {
    headingStdDeg: number | null;
    samples: number;
    absoluteNorth: boolean;
    lastUpdated: number | null;
  };
  status:
    | "idle"
    | "need-permission"
    | "starting"
    | "ok"
    | "denied"
    | `error:${string}`
    | "unsupported";
  requestPermission: () => Promise<boolean>;
};

export type UseOrientationOptions = {
  frequency?: number;
  referenceFrame?: "device" | "screen";
  smoothWindow?: number;
  autoStart?: boolean;
};

const deg2rad = (d: number) => (d * Math.PI) / 180;
const rad2deg = (r: number) => (r * 180) / Math.PI;
const norm360 = (a: number) => ((a % 360) + 360) % 360;
const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

function quatConj([x, y, z, w]: Quat): Quat {
  return [-x, -y, -z, w];
}
function quatMul([ax, ay, az, aw]: Quat, [bx, by, bz, bw]: Quat): Quat {
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ];
}
function rotateVecByQuat(v: Vec3, q: Quat): Vec3 {
  const vq: Quat = [v[0], v[1], v[2], 0];
  const res = quatMul(quatMul(q, vq), quatConj(q));
  return [res[0], res[1], res[2]];
}
function eulerFromQuatZYX([x, y, z, w]: Quat) {
  const ysqr = y * y;
  const t0 = 2 * (w * x + y * z);
  const t1 = 1 - 2 * (x * x + ysqr);
  const roll = Math.atan2(t0, t1);
  let t2 = 2 * (w * y - z * x);
  t2 = clamp(t2, -1, 1);
  const pitch = Math.asin(t2);
  const t3 = 2 * (w * z + x * y);
  const t4 = 1 - 2 * (ysqr + z * z);
  const yaw = Math.atan2(t3, t4);
  return { yaw, pitch, roll };
}
function vecNorm(v: Vec3): Vec3 {
  const L = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / L, v[1] / L, v[2] / L];
}
function smoothCircular(degArr: number[]): number | null {
  if (!degArr.length) return null;
  const rads = degArr.map(deg2rad);
  const sx = rads.reduce((s, r) => s + Math.cos(r), 0) / rads.length;
  const sy = rads.reduce((s, r) => s + Math.sin(r), 0) / rads.length;
  return norm360(rad2deg(Math.atan2(sy, sx)));
}
function circularStd(degArr: number[]): number | null {
  if (degArr.length < 2) return null;
  const rads = degArr.map(deg2rad);
  const C = rads.reduce((s, r) => s + Math.cos(r), 0) / degArr.length;
  const S = rads.reduce((s, r) => s + Math.sin(r), 0) / degArr.length;
  const R = Math.hypot(C, S);
  const varCirc = -2 * Math.log(R || 1e-9);
  return rad2deg(Math.sqrt(varCirc));
}
function smoothVec(vs: Vec3[]): Vec3 {
  if (!vs.length) return [0, 0, 0];
  let x = 0,
    y = 0,
    z = 0;
  for (const v of vs) {
    x += v[0];
    y += v[1];
    z += v[2];
  }
  return [x / vs.length, y / vs.length, z / vs.length];
}

export function useOrientation(
  opts: UseOrientationOptions = {},
): OrientationData {
  const {
    frequency = 30,
    referenceFrame = "device",
    smoothWindow = 10,
    autoStart = true,
  } = opts;

  const [status, setStatus] = useState<OrientationData["status"]>("idle");
  const [q, setQ] = useState<Quat | null>(null);
  const [headingDeg, setHeadingDeg] = useState<number | null>(null);
  const [pitchDeg, setPitchDeg] = useState<number | null>(null);
  const [rollDeg, setRollDeg] = useState<number | null>(null);
  const [forwardENU, setForwardENU] = useState<Vec3 | null>(null);
  const [azEl, setAzEl] = useState<{ az: number; el: number } | null>(null);
  const [absoluteNorth, setAbsoluteNorth] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  const sensorRef = useRef<AbsoluteOrientationSensor | null>(null);
  const stoppedRef = useRef(false);

  const yawBuf = useRef<number[]>([]);
  const fwdBuf = useRef<Vec3[]>([]);

  const requestPermission = useCallback(async () => {
    const DOE: any = (window as any).DeviceOrientationEvent;
    if (DOE?.requestPermission) {
      try {
        if ((await DOE.requestPermission()) !== "granted") return false;
      } catch {
        return false;
      }
    }
    return true;
  }, []);

  useEffect(() => {
    if (!autoStart) {
      setStatus("need-permission");
      return;
    }
    (async () => {
      const ok = await requestPermission();
      if (!ok) {
        setStatus("need-permission");
        return;
      }
      startSensor();
    })();
    return () => {
      stoppedRef.current = true;
      sensorRef.current?.stop();
    };
  }, [autoStart, requestPermission, frequency, referenceFrame]);

  const startSensor = useCallback(() => {
    try {
      if (!("AbsoluteOrientationSensor" in window)) {
        setStatus("unsupported");
        return;
      }
      setStatus("starting");
      const sensor = new AbsoluteOrientationSensor({
        frequency,
        referenceFrame,
      });
      sensorRef.current = sensor;

      sensor.addEventListener("reading", () => {
        if (stoppedRef.current) return;
        const qq = sensor.quaternion as Quat | null;
        if (!qq) return;

        setQ(qq);

        const { yaw, pitch, roll } = eulerFromQuatZYX(qq);
        const yawDegRaw = norm360(rad2deg(yaw));
        const pitchD = rad2deg(pitch);
        const rollD = rad2deg(roll);

        yawBuf.current.push(yawDegRaw);
        if (yawBuf.current.length > smoothWindow) yawBuf.current.shift();
        const yawSmoothed = smoothCircular(yawBuf.current);

        const forwardDevice: Vec3 = [0, 0, -1];
        const fwdWorld = vecNorm(rotateVecByQuat(forwardDevice, qq));
        fwdBuf.current.push(fwdWorld);
        if (fwdBuf.current.length > smoothWindow) fwdBuf.current.shift();
        const fwdSmoothed = vecNorm(smoothVec(fwdBuf.current));

        setHeadingDeg(yawSmoothed);
        setPitchDeg(pitchD);
        setRollDeg(rollD);
        setForwardENU(fwdSmoothed);

        if (fwdSmoothed) {
          const [E, N, U] = fwdSmoothed;
          const az = norm360(rad2deg(Math.atan2(E, N)));
          const el = rad2deg(Math.asin(Math.max(-1, Math.min(1, U))));
          setAzEl({ az, el });
        } else {
          setAzEl(null);
        }

        setLastUpdated(performance.now());
        setStatus("ok");
      });

      sensor.addEventListener("error", (e: any) => {
        setStatus(`error:${e.error?.name ?? e.message ?? "unknown"}`);
      });

      sensor.start();
      setAbsoluteNorth(true);
    } catch (e: any) {
      setStatus(`error:${e?.message ?? "unknown"}`);
    }
  }, [frequency, referenceFrame, smoothWindow]);

  const quality = useMemo(() => {
    const std = circularStd(yawBuf.current);
    return {
      headingStdDeg: std,
      samples: yawBuf.current.length,
      absoluteNorth,
      lastUpdated,
    };
  }, [absoluteNorth, lastUpdated, yawBuf.current.length]);

  return {
    quaternion: q,
    headingDeg,
    pitchDeg,
    rollDeg,
    forwardENU,
    azEl,
    quality,
    status,
    requestPermission: async () => {
      const ok = await requestPermission();
      if (!ok) {
        setStatus("denied");
        return false;
      }
      startSensor();
      return true;
    },
  };
}
