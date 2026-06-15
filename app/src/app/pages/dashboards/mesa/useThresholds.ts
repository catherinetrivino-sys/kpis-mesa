// Hook que persiste los umbrales de KPIs en localStorage.
// Sólo se conservan los valores editables (target/critical); la estructura
// (label, group, direction, unit) viene siempre de DEFAULT_THRESHOLDS, de modo
// que cambios estructurales (KPIs nuevos, regrupar) no quedan "congelados".

import { useCallback } from "react";

import { useLocalStorage } from "@/hooks";
import { DEFAULT_THRESHOLDS } from "./thresholds";
import type { KpiKey, ThresholdMap } from "./thresholds";

const STORAGE_KEY = "kpi-thresholds-v1";

export function useThresholds() {
  const [stored, setStored] = useLocalStorage<Partial<ThresholdMap>>(
    STORAGE_KEY,
    {},
  );

  const thresholds = {} as ThresholdMap;
  (Object.keys(DEFAULT_THRESHOLDS) as KpiKey[]).forEach((k) => {
    const s = stored?.[k];
    thresholds[k] = s
      ? { ...DEFAULT_THRESHOLDS[k], target: s.target, critical: s.critical }
      : DEFAULT_THRESHOLDS[k];
  });

  const reset = useCallback(() => setStored({}), [setStored]);

  return { thresholds, setThresholds: setStored, reset };
}
