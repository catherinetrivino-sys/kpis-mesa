// Sistema de umbrales configurables para colorear KPIs en verde / amarillo / rojo.
// Cada KPI define un "objetivo" (verde) y un "crítico" (rojo); el rango intermedio
// se muestra en amarillo. La dirección indica si "mayor es mejor" o "menor es mejor".

import { META_SLA } from "./data";

export type KpiKey =
  | "slaResolucion"
  | "fcr"
  | "precisionDiagnostico"
  | "slaRespuesta"
  | "tiempoRespuesta"
  | "reruteoLateral"
  | "backlog"
  | "mttr"
  | "escalamientosPct";

export type Status = "green" | "yellow" | "red" | "neutral";

export type ThresholdGroup =
  | "Principales"
  | "Proxies de calidad"
  | "Capacidad operativa";

export interface Threshold {
  label: string;
  group: ThresholdGroup;
  direction: "higher" | "lower"; // higher = mayor es mejor
  target: number; // límite verde
  critical: number; // límite rojo
  unit: "%" | "h" | "n";
}

export type ThresholdMap = Record<KpiKey, Threshold>;

export const DEFAULT_THRESHOLDS: ThresholdMap = {
  slaResolucion: {
    label: "SLA resolución",
    group: "Principales",
    direction: "higher",
    target: META_SLA,
    critical: 80,
    unit: "%",
  },
  fcr: {
    label: "FCR · N1",
    group: "Principales",
    direction: "higher",
    target: 75,
    critical: 65,
    unit: "%",
  },
  precisionDiagnostico: {
    label: "Precisión diagnóstico",
    group: "Principales",
    direction: "higher",
    target: 95,
    critical: 90,
    unit: "%",
  },
  slaRespuesta: {
    label: "SLA respuesta",
    group: "Proxies de calidad",
    direction: "higher",
    target: 90,
    critical: 80,
    unit: "%",
  },
  tiempoRespuesta: {
    label: "Tiempo respuesta",
    group: "Principales",
    direction: "lower",
    target: 2,
    critical: 4,
    unit: "h",
  },
  reruteoLateral: {
    label: "Re-ruteo lateral",
    group: "Proxies de calidad",
    direction: "lower",
    target: 4,
    critical: 6,
    unit: "%",
  },
  backlog: {
    label: "Backlog abierto",
    group: "Capacidad operativa",
    direction: "lower",
    target: 150,
    critical: 200,
    unit: "n",
  },
  mttr: {
    label: "MTTR ponderado",
    group: "Capacidad operativa",
    direction: "lower",
    target: 12,
    critical: 15,
    unit: "h",
  },
  escalamientosPct: {
    label: "Escalamientos %",
    group: "Capacidad operativa",
    direction: "lower",
    target: 15,
    critical: 20,
    unit: "%",
  },
};

/** Clasifica un valor en verde / amarillo / rojo según el umbral (o neutral si no aplica). */
export function kpiStatus(
  value: number | null | undefined,
  t: Threshold | undefined,
): Status {
  if (value == null || !t) return "neutral";
  if (t.direction === "higher") {
    if (value >= t.target) return "green";
    if (value < t.critical) return "red";
    return "yellow";
  }
  // lower es mejor
  if (value <= t.target) return "green";
  if (value > t.critical) return "red";
  return "yellow";
}

export interface StatusToken {
  /** ColorType de Tailux para Avatar/Badge. */
  color: "success" | "warning" | "error" | "primary";
  /** Clase de texto. */
  text: string;
  /** Color hex para gráficos / borde inline. */
  hex: string;
  /** Etiqueta de badge (o null si no se muestra). */
  badge: string | null;
}

export const STATUS_TOKENS: Record<Status, StatusToken> = {
  green: { color: "success", text: "text-success", hex: "#10b981", badge: null },
  yellow: { color: "warning", text: "text-warning", hex: "#f59200", badge: "Atención" },
  red: { color: "error", text: "text-error", hex: "#ff4f1a", badge: "Crítico" },
  neutral: {
    color: "primary",
    text: "text-gray-800 dark:text-dark-100",
    hex: "#94a3b8",
    badge: null,
  },
};
