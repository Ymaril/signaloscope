import { Observable } from "rxjs";
import { shareReplay } from "rxjs/operators";
import type { GeoFix } from "./types";

export function createLocation$(
  enableHighAccuracy = false,
  maximumAge = 30000,
  timeout = 10000,
) {
  return new Observable<GeoFix>((sub) => {
    const id = navigator.geolocation.watchPosition(
      (p) => {
        const c = p.coords;
        sub.next({
          lat: c.latitude,
          lon: c.longitude,
          accuracy: c.accuracy,
          altitude: c.altitude ?? null,
          altitudeAccuracy: c.altitudeAccuracy ?? null,
          heading: c.heading ?? null,
          speed: c.speed ?? null,
          timestamp: p.timestamp,
        });
      },
      (e) => sub.error(e),
      { enableHighAccuracy, maximumAge, timeout },
    );
    return () => navigator.geolocation.clearWatch(id);
  }).pipe(shareReplay({ bufferSize: 1, refCount: true }));
}
