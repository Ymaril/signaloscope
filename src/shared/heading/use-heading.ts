import { useCallback, useMemo } from "react";
import type { Location } from "./types";
import type { Observable } from "rxjs";
import { createHeading$ } from "./create-heading-stream";

export function useHeading$(location$: Observable<Location>) {
  const requestPermission = useCallback(async () => {
    const { requestPermission } =
      (DeviceOrientationEvent as unknown as {
        requestPermission?: () => Promise<"granted" | "denied">;
      }) ?? {};
    if (!requestPermission) return true;

    return (await requestPermission()) === "granted";
  }, []);

  const heading$ = useMemo(() => createHeading$(location$), [location$]);

  return { requestPermission, heading$ }
}