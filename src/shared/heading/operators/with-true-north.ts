import { Observable, of } from "rxjs";
import {
  withLatestFrom,
  switchMap,
  map,
  distinctUntilChanged,
  shareReplay,
} from "rxjs/operators";
import geomagnetism from "geomagnetism";
import type { Location, ENUVector } from "../types";

export type TrueENUVector = ENUVector

const yawRotateENU = ([E, N, U]: ENUVector, yaw: number): ENUVector => {
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return [E * c - N * s, E * s + N * c, U] as const;
};

export function withTrueNorth(location$: Observable<Location>) {
  const declination$ = location$.pipe(
    switchMap((loc) => {
      if (!loc) return of(0);
      const model = geomagnetism.model(new Date());
      const info = model.point([loc.lat, loc.lon]);
      return of(info.decl);
    }),
    map((deg) => (deg * Math.PI) / 180),
    distinctUntilChanged((a, b) => Math.abs(a - b) < 1e-3),
    shareReplay({ bufferSize: 1, refCount: true }),
  );
  return (source: Observable<ENUVector>) =>
    source.pipe(
      withLatestFrom(declination$),
      map(([v, dec]) => yawRotateENU(v, dec)),
    ) as  Observable<TrueENUVector>;
}
