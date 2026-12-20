import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

export const regions = [
  { code: "AO", name: "Angola", city: "Luanda", currency: "kwanzas" },
  { code: "PT", name: "Portugal", city: "Lisboa", currency: "euros" },
  { code: "BR", name: "Brasil", city: "São Paulo", currency: "reais" },
] as const;

export type RegionCode = (typeof regions)[number]["code"];
export const DEFAULT_REGION: RegionCode = "AO";
const STORAGE_KEY = "region";

function group(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Converte um preço demonstrativo (base em euros) para a moeda da região. */
export function formatPrice(eur: number, region: RegionCode): string {
  if (region === "AO") return `${group(eur * 1000)} Kz`;
  if (region === "BR") return `R$ ${group(eur * 6)}`;
  return `${group(eur)} €`;
}

type RegionContextValue = {
  region: RegionCode;
  regionName: string;
  city: string;
  setRegion: (code: RegionCode) => void;
  price: (eur: number) => string;
};

const RegionContext = createContext<RegionContextValue | null>(null);

function isRegion(value: string | null): value is RegionCode {
  return regions.some((r) => r.code === value);
}

export function RegionProvider({ children }: { children: ReactNode }) {
  const [region, setRegionState] = useState<RegionCode>(DEFAULT_REGION);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isRegion(saved)) setRegionState(saved);
    } catch {
      /* armazenamento indisponível: mantém a região inicial */
    }
  }, []);

  const setRegion = useCallback((code: RegionCode) => {
    setRegionState(code);
    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch {
      /* ignora */
    }
  }, []);

  const value = useMemo<RegionContextValue>(
    () => ({
      region,
      regionName: regions.find((r) => r.code === region)?.name ?? "Angola",
      city: regions.find((r) => r.code === region)?.city ?? "Luanda",
      setRegion,
      price: (eur: number) => formatPrice(eur, region),
    }),
    [region, setRegion],
  );

  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
}

export function useRegion(): RegionContextValue {
  const ctx = useContext(RegionContext);
  if (!ctx) throw new Error("useRegion deve ser usado dentro de RegionProvider");
  return ctx;
}
