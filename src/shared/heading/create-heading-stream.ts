import type { Observable } from "rxjs";
import {
  distinctENU,
  distinctQuaternion,
  smoothQuaternion,
  toENU,
  toThreeQuaternion,
} from "./operators";
import { type TrueENUVector, withTrueNorth } from "@/shared/heading/operators/with-true-north";
import type { Location, Vector3 } from "./types";
import { createDeviceQuaternion$ } from "./create-device-quaternion-stream";

const alpha = 0.2;
const quatEps = 1e-6;
const enuEps = 1e-3;
const forwardTuple: Vector3 = [0, 0, -1];

export const createHeading$ = (location$: Observable<Location>): Observable<TrueENUVector> =>
  createDeviceQuaternion$(30).pipe(
    toThreeQuaternion(),
    smoothQuaternion(alpha),
    distinctQuaternion(quatEps),
    toENU(forwardTuple),
    withTrueNorth(location$),
    distinctENU(enuEps),
  );
