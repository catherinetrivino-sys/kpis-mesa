// Capa de datos del dashboard de Mesa de Servicio.
// Una sola fuente de verdad keyed por periodo 'YYYY-MM' con campos atómicos por mes.
// Deltas, serie de tendencia y porcentajes se derivan en runtime (ver derive.ts).
//
// Invariantes del mock (para que el periodo en curso sea coherente y la tendencia consistente):
//   canal.correo + canal.telefono === recibidos
//   tipo.incidentes + tipo.peticiones === recibidos
//   modelo.n1 + n2 + n3 === 100
//   movimiento.escalamiento + rebote === escalamientos
//   las series slaResolucion/fcr mes a mes reproducen la tendencia histórica de 6 meses

export interface PeriodData {
  // 4 KPIs principales
  recibidos: number;
  slaResolucion: number;
  fcr: number;
  precisionDiagnostico: number;
  // Proxies de calidad
  slaRespuesta: number;
  tiempoRespuestaMedio: number; // horas — tiempo medio de respuesta (SLA medio)
  reruteoLateral: number;
  csat: number | null;
  // Capacidad operativa
  resueltos: number;
  backlog: number;
  mttr: number;
  escalamientos: number;
  // Gráficos
  canal: { correo: number; telefono: number };
  modelo: { n1: number; n2: number; n3: number };
  slaPrioridad: { p1: number; p2: number; p3: number; p4: number };
  tipo: { incidentes: number; peticiones: number };
  movimiento: { escalamiento: number; rebote: number };
}

export const PERIODOS = [
  "2026-01",
  "2026-02",
  "2026-03",
  "2026-04",
  "2026-05",
  "2026-06",
] as const;

export type Periodo = (typeof PERIODOS)[number];

export const PERIODO_ACTUAL: Periodo = PERIODOS[PERIODOS.length - 1]; // '2026-06'
export const META_SLA = 90;

export const MES_LARGO: Record<Periodo, string> = {
  "2026-01": "Enero",
  "2026-02": "Febrero",
  "2026-03": "Marzo",
  "2026-04": "Abril",
  "2026-05": "Mayo",
  "2026-06": "Junio",
};

export const MES_CORTO: Record<Periodo, string> = {
  "2026-01": "Ene",
  "2026-02": "Feb",
  "2026-03": "Mar",
  "2026-04": "Abr",
  "2026-05": "May",
  "2026-06": "Jun",
};

export const ETIQUETAS_MES: Record<Periodo, string> = PERIODOS.reduce(
  (acc, p) => {
    acc[p] = `${MES_LARGO[p]} 2026`;
    return acc;
  },
  {} as Record<Periodo, string>,
);

export const DATA: Record<Periodo, PeriodData> = {
  "2026-01": {
    recibidos: 1085,
    slaResolucion: 86,
    fcr: 68,
    precisionDiagnostico: 92.1,
    slaRespuesta: 88,
    tiempoRespuestaMedio: 2.9,
    reruteoLateral: 6.0,
    csat: null,
    resueltos: 1058,
    backlog: 210,
    mttr: 14.2,
    escalamientos: 184,
    canal: { correo: 690, telefono: 395 },
    modelo: { n1: 68, n2: 23, n3: 9 },
    slaPrioridad: { p1: 97, p2: 91, p3: 84, p4: 88 },
    tipo: { incidentes: 495, peticiones: 590 },
    movimiento: { escalamiento: 142, rebote: 42 },
  },
  "2026-02": {
    recibidos: 1120,
    slaResolucion: 87,
    fcr: 69,
    precisionDiagnostico: 92.8,
    slaRespuesta: 89,
    tiempoRespuestaMedio: 2.7,
    reruteoLateral: 5.8,
    csat: null,
    resueltos: 1092,
    backlog: 198,
    mttr: 13.8,
    escalamientos: 179,
    canal: { correo: 715, telefono: 405 },
    modelo: { n1: 69, n2: 22, n3: 9 },
    slaPrioridad: { p1: 98, p2: 92, p3: 85, p4: 89 },
    tipo: { incidentes: 502, peticiones: 618 },
    movimiento: { escalamiento: 140, rebote: 39 },
  },
  "2026-03": {
    recibidos: 1098,
    slaResolucion: 91,
    fcr: 70,
    precisionDiagnostico: 93.5,
    slaRespuesta: 92,
    tiempoRespuestaMedio: 2.4,
    reruteoLateral: 4.9,
    csat: null,
    resueltos: 1075,
    backlog: 185,
    mttr: 13.1,
    escalamientos: 176,
    canal: { correo: 700, telefono: 398 },
    modelo: { n1: 70, n2: 22, n3: 8 },
    slaPrioridad: { p1: 100, p2: 93, p3: 90, p4: 93 },
    tipo: { incidentes: 489, peticiones: 609 },
    movimiento: { escalamiento: 138, rebote: 38 },
  },
  "2026-04": {
    recibidos: 1150,
    slaResolucion: 90,
    fcr: 71,
    precisionDiagnostico: 94.2,
    slaRespuesta: 90,
    tiempoRespuestaMedio: 2.3,
    reruteoLateral: 5.3,
    csat: null,
    resueltos: 1127,
    backlog: 176,
    mttr: 12.9,
    escalamientos: 190,
    canal: { correo: 742, telefono: 408 },
    modelo: { n1: 72, n2: 20, n3: 8 },
    slaPrioridad: { p1: 99, p2: 94, p3: 88, p4: 91 },
    tipo: { incidentes: 512, peticiones: 638 },
    movimiento: { escalamiento: 150, rebote: 40 },
  },
  "2026-05": {
    recibidos: 1180,
    slaResolucion: 90,
    fcr: 71,
    precisionDiagnostico: 94.9,
    slaRespuesta: 91,
    tiempoRespuestaMedio: 2.1,
    reruteoLateral: 5.1,
    csat: null,
    resueltos: 1148,
    backlog: 168,
    mttr: 12.6,
    escalamientos: 187,
    canal: { correo: 760, telefono: 420 },
    modelo: { n1: 71, n2: 21, n3: 8 },
    slaPrioridad: { p1: 100, p2: 95, p3: 86, p4: 90 },
    tipo: { incidentes: 521, peticiones: 659 },
    movimiento: { escalamiento: 149, rebote: 38 },
  },
  "2026-06": {
    recibidos: 1247,
    slaResolucion: 88,
    fcr: 75,
    precisionDiagnostico: 96.6,
    slaRespuesta: 94,
    tiempoRespuestaMedio: 1.8,
    reruteoLateral: 3.4,
    csat: null,
    resueltos: 1221,
    backlog: 142,
    mttr: 11.4,
    escalamientos: 198,
    canal: { correo: 811, telefono: 436 },
    modelo: { n1: 75, n2: 18, n3: 7 },
    slaPrioridad: { p1: 100, p2: 96, p3: 89, p4: 92 },
    tipo: { incidentes: 549, peticiones: 698 },
    movimiento: { escalamiento: 156, rebote: 42 },
  },
};
