import { map, scan, distinctUntilChanged, type Observable } from "rxjs";
import { Quaternion, Vector3 as ThreeVector3 } from "three";
import type { Quaternion as ApiQuaternion, ENUVector, Vector3 } from "../types";

export const toThreeQuaternion = () => (source: Observable<ApiQuaternion>) =>
  source.pipe(map((q) => new Quaternion().fromArray(q)));

export const smoothQuaternion =
  (alpha = 0.2) =>
  (source: Observable<Quaternion>) =>
    source.pipe(
      scan<Quaternion, Quaternion | null>(
        (acc, cur) => (acc ? acc.clone().slerp(cur, alpha) : cur.clone()),
        null,
      ),
      map((q) => q as Quaternion),
    );

export const distinctQuaternion =
  (eps = 1e-6) =>
  (source: Observable<Quaternion>) =>
    source.pipe(
      distinctUntilChanged(
        (a, b) =>
          Math.abs(a.x - b.x) < eps &&
          Math.abs(a.y - b.y) < eps &&
          Math.abs(a.z - b.z) < eps &&
          Math.abs(a.w - b.w) < eps,
      ),
    );

export const toENU =
  (forward: Vector3 = [0, 0, -1] as const) =>
  (source: Observable<Quaternion>) => {
    const f = new ThreeVector3(forward[0], forward[1], forward[2]).normalize();
    return source.pipe(
      map((q) => {
        const v = f.clone().applyQuaternion(q).normalize();
        return [v.x, v.y, v.z] as ENUVector;
      }),
    );
  };

export const distinctENU =
  <T extends ENUVector>(eps = 1e-3) =>
  (source: Observable<T>): Observable<T> =>
    source.pipe(
      distinctUntilChanged(
        (a, b) =>
          Math.abs(a[0] - b[0]) < eps &&
          Math.abs(a[1] - b[1]) < eps &&
          Math.abs(a[2] - b[2]) < eps,
      ),
    );
