// Derivaciones puras a partir de la capa de datos (data.ts).
// No se almacenan: se calculan desde los campos atómicos por mes.

import { DATA, META_SLA, MES_CORTO, PERIODOS } from "./data";
import type { Periodo, PeriodData } from "./data";

/** Claves numéricas de nivel superior de PeriodData (para sparklines). */
export type NumericKpiKey = {
  [K in keyof PeriodData]: PeriodData[K] extends number ? K : never;
}[keyof PeriodData];

/** Mes inmediatamente anterior dentro de PERIODOS (null si es el primero). */
export const periodoAnterior = (p: Periodo): Periodo | null =>
  PERIODOS[PERIODOS.indexOf(p) - 1] ?? null;

/** Los (hasta) 6 meses que terminan en el periodo dado. */
export const ventana6 = (p: Periodo): Periodo[] => {
  const i = PERIODOS.indexOf(p);
  return PERIODOS.slice(Math.max(0, i - 5), i + 1);
};

export interface SerieTendencia {
  periodos: Periodo[];
  labels: string[];
  sla: number[];
  fcr: number[];
  meta: number[];
}

/** Serie de 6 meses para la línea de tendencia (SLA, FCR y meta). */
export const serieTendencia = (p: Periodo): SerieTendencia => {
  const v = ventana6(p);
  return {
    periodos: v,
    labels: v.map((x) => MES_CORTO[x]),
    sla: v.map((x) => DATA[x].slaResolucion),
    fcr: v.map((x) => DATA[x].fcr),
    meta: v.map(() => META_SLA),
  };
};

/** Serie de (hasta) 6 meses de un KPI numérico, para alimentar mini-sparklines. */
export const serieKpi = (key: NumericKpiKey, p: Periodo): number[] =>
  ventana6(p).map((x) => DATA[x][key]);
