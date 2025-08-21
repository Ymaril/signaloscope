import { createContext, useContext, type ReactNode } from "react";
import type { Observable } from "rxjs";
import type { GeoFix } from "./types";
import { createLocation$ } from "./create-location-stream";

interface LocationContextType {
  location$: Observable<GeoFix | null>;
}

const LocationContext = createContext<LocationContextType | null>(null);

interface LocationProviderProps {
  children: ReactNode;
  location$?: Observable<GeoFix | null>;
}

export const LocationProvider = ({
  children,
  location$ = createLocation$(false),
}: LocationProviderProps) => (
  <LocationContext.Provider value={{ location$ }}>
    {children}
  </LocationContext.Provider>
);

export const useLocation$ = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation$ must be used within LocationProvider");
  }

  return context.location$;
};
