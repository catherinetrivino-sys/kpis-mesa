// Dashboard de Mesa de Servicio — React + Tailux (ApexCharts).
// Estado: modo (Estado actual / Comparar) + periodo(s) + umbrales configurables.
// Por defecto arranca en el periodo en curso. Data desde la capa por periodo.

import type { ComponentType, ReactNode } from "react";
import { useMemo, useState } from "react";
import {
  BoltIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  Cog6ToothIcon,
  CursorArrowRaysIcon,
  InboxStackIcon,
} from "@heroicons/react/24/outline";
import { ArrowRightIcon } from "@heroicons/react/20/solid";

import { useThemeContext } from "@/app/contexts/theme/context";
import { useDisclosure } from "@/hooks";
import { Page } from "@/components/shared/Page";
import { Badge, Button } from "@/components/ui";

import {
  DATA,
  ETIQUETAS_MES,
  MES_CORTO,
  MES_LARGO,
  PERIODOS,
  PERIODO_ACTUAL,
} from "./data";
import type { Periodo } from "./data";
import { periodoAnterior, serieKpi, serieTendencia } from "./derive";
import { fmtHrs, fmtInt, fmtNum, fmtPct, pctOf } from "./format";
import { CHART } from "./colors";
import { kpiStatus, STATUS_TOKENS } from "./thresholds";
import type { Status } from "./thresholds";
import { useThresholds } from "./useThresholds";
import { Delta } from "./components/Delta";
import { KpiCard } from "./components/KpiCard";
import { LegendItem, Panel } from "./components/Panel";
import { PeriodChip } from "./components/PeriodChip";
import { PeriodControls } from "./components/PeriodControls";
import type { Modo } from "./components/PeriodControls";
import { StatRow } from "./components/StatRow";
import { ThresholdDrawer } from "./components/ThresholdDrawer";
import { DonutChart } from "./components/charts/DonutChart";
import { ModeloChart } from "./components/charts/ModeloChart";
import { SlaChart } from "./components/charts/SlaChart";
import { TrendChart } from "./components/charts/TrendChart";

type MainKind = "points" | "relativePct";
type RowKind = "points" | "absolute";

// Leyenda de un donut: muestra de color + conteo (%) + pill de variación en Comparar.
function DonutLegend({
  label,
  color,
  cur,
  total,
  refCur,
  isCompare,
}: {
  label: string;
  color: string;
  cur: number;
  total: number;
  refCur: number | null;
  isCompare: boolean;
}) {
  return (
    <LegendItem color={color}>
      {label} ·{" "}
      <span className="font-semibold text-gray-700 dark:text-dark-100">
        {fmtInt(cur)} ({pctOf(cur, total)}%)
      </span>
      {isCompare && refCur != null ? (
        <Delta
          cur={cur}
          reference={refCur}
          kind="absolute"
          pill
          className="ml-1.5"
        />
      ) : null}
    </LegendItem>
  );
}

// Construye el delta (modo actual) y la comparación A→B (pill) de una métrica.
function metricParts(o: {
  cur: number;
  reference: number | null;
  fmt: (n: number) => string;
  kind: "points" | "relativePct" | "absolute";
  dec?: number;
  lowerBetter?: boolean;
  refText?: string;
  isCompare: boolean;
  aLabel: string;
}): {
  delta: ReactNode;
  compare?: { fromLabel: string; fromValue: string; pill: ReactNode };
} {
  const delta = (
    <Delta
      cur={o.cur}
      reference={o.reference}
      kind={o.kind}
      dec={o.dec}
      lowerBetter={o.lowerBetter}
      refText={o.refText}
    />
  );
  const compare =
    o.isCompare && o.reference != null
      ? {
          fromLabel: o.aLabel,
          fromValue: o.fmt(o.reference),
          pill: (
            <Delta
              cur={o.cur}
              reference={o.reference}
              kind={o.kind}
              dec={o.dec}
              lowerBetter={o.lowerBetter}
              pill
            />
          ),
        }
      : undefined;
  return { delta, compare };
}

// KPI principal: arma delta (actual) o comparación A→B (pill) según el modo.
function MainKpi(props: {
  label: string;
  icon: ComponentType<{ className?: string }>;
  status: Status;
  accentColor?: string;
  sparkColor: string;
  spark: number[];
  cur: number;
  reference: number | null;
  fmt: (n: number) => string;
  kind: MainKind;
  refText?: string;
  isCompare: boolean;
  aLabel: string;
  info?: string;
}) {
  const { delta, compare } = metricParts({
    cur: props.cur,
    reference: props.reference,
    fmt: props.fmt,
    kind: props.kind,
    refText: props.refText,
    isCompare: props.isCompare,
    aLabel: props.aLabel,
  });

  return (
    <KpiCard
      label={props.label}
      value={props.fmt(props.cur)}
      icon={props.icon}
      status={props.status}
      accentColor={props.accentColor}
      spark={props.spark}
      sparkColor={props.sparkColor}
      delta={delta}
      compare={compare}
      info={props.info}
    />
  );
}

// Valor de fila (proxies/capacidad): "A → B + pill" en Comparar, "B + delta" en actual.
function RowValue(props: {
  cur: number;
  reference: number | null;
  isCompare: boolean;
  fmt: (n: number) => string;
  kind: RowKind;
  dec?: number;
  lowerBetter?: boolean;
}): ReactNode {
  const { cur, reference, isCompare, fmt, kind, dec, lowerBetter } = props;
  if (isCompare && reference != null) {
    return (
      <span className="inline-flex flex-wrap items-center justify-end gap-1">
        <span className="font-normal text-gray-400 dark:text-dark-300">
          {fmt(reference)}
        </span>
        <span className="text-gray-300 dark:text-dark-400">→</span>
        <span>{fmt(cur)}</span>
        <Delta
          cur={cur}
          reference={reference}
          kind={kind}
          dec={dec}
          lowerBetter={lowerBetter}
          pill
        />
      </span>
    );
  }
  return (
    <>
      {fmt(cur)}{" "}
      <Delta
        cur={cur}
        reference={reference}
        kind={kind}
        dec={dec}
        lowerBetter={lowerBetter}
        compact
      />
    </>
  );
}

export default function DashboardMesa() {
  const { primaryColorScheme, isDark } = useThemeContext();
  const primary = primaryColorScheme["500"];

  const { thresholds, setThresholds, reset } = useThresholds();
  const [drawerOpen, { open: openDrawer, close: closeDrawer }] =
    useDisclosure();

  const [modo, setModo] = useState<Modo>("actual");
  const [periodo, setPeriodo] = useState<Periodo>(PERIODO_ACTUAL);
  const [a, setA] = useState<Periodo>(
    periodoAnterior(PERIODO_ACTUAL) ?? PERIODO_ACTUAL,
  );
  const [b, setB] = useState<Periodo>(PERIODO_ACTUAL);

  const isCompare = modo === "comparar";
  const primaryPeriod: Periodo = isCompare ? b : periodo;
  const refPeriod: Periodo | null = isCompare
    ? a
    : periodoAnterior(primaryPeriod);

  const d = DATA[primaryPeriod];
  const r = refPeriod ? DATA[refPeriod] : null;
  const aLabel = refPeriod ? MES_CORTO[refPeriod] : "";

  // Estados por umbral.
  const escalPct = (d.escalamientos / d.recibidos) * 100;
  const st = {
    sla: kpiStatus(d.slaResolucion, thresholds.slaResolucion),
    fcr: kpiStatus(d.fcr, thresholds.fcr),
    prec: kpiStatus(d.precisionDiagnostico, thresholds.precisionDiagnostico),
    slaResp: kpiStatus(d.slaRespuesta, thresholds.slaRespuesta),
    tiempo: kpiStatus(d.tiempoRespuestaMedio, thresholds.tiempoRespuesta),
    reruteo: kpiStatus(d.reruteoLateral, thresholds.reruteoLateral),
    backlog: kpiStatus(d.backlog, thresholds.backlog),
    mttr: kpiStatus(d.mttr, thresholds.mttr),
    escal: kpiStatus(escalPct, thresholds.escalamientosPct),
  };

  const slaTarget = thresholds.slaResolucion.target;

  // Tendencia: ventana de 6 meses terminando en el periodo más reciente comparado.
  const trendEnd: Periodo = useMemo(() => {
    if (isCompare && refPeriod) {
      return PERIODOS.indexOf(refPeriod) > PERIODOS.indexOf(primaryPeriod)
        ? refPeriod
        : primaryPeriod;
    }
    return primaryPeriod;
  }, [isCompare, refPeriod, primaryPeriod]);

  const trend = serieTendencia(trendEnd);
  const highlightIdx =
    isCompare && refPeriod
      ? [
          trend.periodos.indexOf(refPeriod),
          trend.periodos.indexOf(primaryPeriod),
        ].filter((i) => i >= 0)
      : [];

  return (
    <Page title="Mesa de Servicio · Panel de control">
      <div className="min-h-screen bg-gray-50 dark:bg-dark-900">
        <div className="mx-auto max-w-screen-xl px-4 py-5 sm:px-6 lg:px-8">
          {/* Cabecera */}
          <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h1 className="text-xl font-semibold tracking-tight text-gray-800 dark:text-dark-50">
                Mesa de Servicio · Panel de control
              </h1>
              {isCompare ? (
                <span className="text-xs-plus mt-1 flex flex-wrap items-center gap-1.5">
                  <span className="text-gray-400 dark:text-dark-300">
                    Comparando
                  </span>
                  <PeriodChip label={MES_LARGO[a]} color={CHART.ref} prefix="A" />
                  <ArrowRightIcon className="size-3.5 text-gray-300 dark:text-dark-400" />
                  <PeriodChip label={MES_LARGO[b]} color={primary} prefix="B" />
                </span>
              ) : (
                <p className="text-xs-plus mt-0.5 text-gray-400 dark:text-dark-300">
                  Calidad y capacidad operativa — {ETIQUETAS_MES[primaryPeriod]}
                </p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <PeriodControls
                modo={modo}
                onModoChange={setModo}
                periodo={periodo}
                onPeriodoChange={setPeriodo}
                a={a}
                onAChange={setA}
                b={b}
                onBChange={setB}
              />
              <Button
                isIcon
                variant="outlined"
                className="size-9 rounded-lg"
                onClick={openDrawer}
                title="Configurar umbrales"
                aria-label="Configurar umbrales"
              >
                <Cog6ToothIcon className="size-5" />
              </Button>
              <Badge color="primary" variant="soft" className="gap-1.5">
                <span className="size-1.5 rounded-full bg-success" />
                Redmine · datos de prueba
              </Badge>
            </div>
          </header>

          {/* Fold: resumen + proxies/capacidad a la izquierda, donuts a la derecha */}
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[1.4fr_1fr]">
            <div className="flex flex-col gap-5">
              <Panel
                eyebrow="Resumen — señales críticas"
                legend={
                  <>
                    <LegendItem color={STATUS_TOKENS.green.hex}>
                      Objetivo
                    </LegendItem>
                    <LegendItem color={STATUS_TOKENS.yellow.hex}>
                      Atención
                    </LegendItem>
                    <LegendItem color={STATUS_TOKENS.red.hex}>Crítico</LegendItem>
                  </>
                }
              >
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <MainKpi
                    label="Requerimientos recibidos"
                    icon={InboxStackIcon}
                    status="neutral"
                    accentColor={primary}
                    sparkColor={primary}
                    spark={serieKpi("recibidos", primaryPeriod)}
                    cur={d.recibidos}
                    reference={r?.recibidos ?? null}
                    fmt={fmtInt}
                    kind="relativePct"
                    refText={r ? `vs ${fmtInt(r.recibidos)}` : undefined}
                    isCompare={isCompare}
                    aLabel={aLabel}
                    info="Tickets recibidos en el periodo (volumen de demanda)."
                  />
                  <KpiCard
                    label="SLA respuesta"
                    value={fmtPct(d.slaRespuesta)}
                    icon={ChatBubbleLeftRightIcon}
                    tabs={[
                      {
                        id: "slaResp",
                        tabLabel: "SLA respuesta",
                        value: fmtPct(d.slaRespuesta),
                        icon: ChatBubbleLeftRightIcon,
                        status: st.slaResp,
                        sparkColor: STATUS_TOKENS[st.slaResp].hex,
                        spark: serieKpi("slaRespuesta", primaryPeriod),
                        info: "% de tickets cuya primera respuesta cumple el SLA de respuesta comprometido.",
                        ...metricParts({
                          cur: d.slaRespuesta,
                          reference: r?.slaRespuesta ?? null,
                          fmt: (n) => fmtPct(n),
                          kind: "points",
                          refText: `meta ${thresholds.slaRespuesta.target}%`,
                          isCompare,
                          aLabel,
                        }),
                      },
                      {
                        id: "tiempo",
                        tabLabel: "Tiempo respuesta",
                        value: fmtHrs(d.tiempoRespuestaMedio),
                        icon: ClockIcon,
                        status: st.tiempo,
                        sparkColor: STATUS_TOKENS[st.tiempo].hex,
                        spark: serieKpi("tiempoRespuestaMedio", primaryPeriod),
                        info: "Tiempo medio de respuesta (primer contacto). Fuente: sistema externo (endpoint pendiente).",
                        ...metricParts({
                          cur: d.tiempoRespuestaMedio,
                          reference: r?.tiempoRespuestaMedio ?? null,
                          fmt: fmtHrs,
                          kind: "absolute",
                          dec: 1,
                          lowerBetter: true,
                          refText: r
                            ? `vs ${fmtHrs(r.tiempoRespuestaMedio)}`
                            : undefined,
                          isCompare,
                          aLabel,
                        }),
                      },
                    ]}
                  />
                  <MainKpi
                    label="FCR · resuelto en N1"
                    icon={BoltIcon}
                    status={st.fcr}
                    sparkColor={STATUS_TOKENS[st.fcr].hex}
                    spark={serieKpi("fcr", primaryPeriod)}
                    cur={d.fcr}
                    reference={r?.fcr ?? null}
                    fmt={(n) => fmtPct(n)}
                    kind="points"
                    refText={r ? `vs ${fmtPct(r.fcr)}` : undefined}
                    isCompare={isCompare}
                    aLabel={aLabel}
                    info="First Contact Resolution: % resuelto en el primer nivel sin escalar."
                  />
                  <MainKpi
                    label="Precisión diagnóstico inicial"
                    icon={CursorArrowRaysIcon}
                    status={st.prec}
                    sparkColor={STATUS_TOKENS[st.prec].hex}
                    spark={serieKpi("precisionDiagnostico", primaryPeriod)}
                    cur={d.precisionDiagnostico}
                    reference={r?.precisionDiagnostico ?? null}
                    fmt={(n) => fmtPct(n, 1)}
                    kind="points"
                    refText={
                      r ? `vs ${fmtPct(r.precisionDiagnostico, 1)}` : undefined
                    }
                    isCompare={isCompare}
                    aLabel={aLabel}
                    info="% de tickets cuyo nivel inicial asignado fue el correcto (sin rebote lateral)."
                  />
                </div>
              </Panel>

              <Panel eyebrow="Calidad operativa">
                <div className="mt-2 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
                  <div>
                    <StatRow
                      label="SLA resolución"
                      status={st.sla}
                      info="% de tickets resueltos dentro del SLA comprometido."
                    >
                      <RowValue
                        cur={d.slaResolucion}
                        reference={r?.slaResolucion ?? null}
                        isCompare={isCompare}
                        fmt={(n) => fmtPct(n)}
                        kind="points"
                      />
                    </StatRow>
                    <StatRow
                      label="Re-ruteo lateral"
                      status={st.reruteo}
                      info="% de tickets que rebotan lateralmente entre niveles del mismo escalón (señal de imprecisión en el diagnóstico inicial)."
                    >
                      <RowValue
                        cur={d.reruteoLateral}
                        reference={r?.reruteoLateral ?? null}
                        isCompare={isCompare}
                        fmt={(n) => fmtPct(n, 1)}
                        kind="points"
                        dec={1}
                        lowerBetter
                      />
                    </StatRow>
                    <StatRow
                      label="Tickets resueltos"
                      info="Tickets cerrados en el periodo y su % sobre los recibidos."
                    >
                      {isCompare && r ? (
                        <>
                          <span className="font-normal text-gray-400 dark:text-dark-300">
                            {fmtInt(r.resueltos)}
                          </span>{" "}
                          <span className="text-gray-300 dark:text-dark-400">
                            →
                          </span>{" "}
                        </>
                      ) : null}
                      {fmtInt(d.resueltos)}{" "}
                      <span className="text-xs font-normal text-gray-400 dark:text-dark-300">
                        {pctOf(d.resueltos, d.recibidos)}%
                      </span>
                    </StatRow>
                  </div>
                  <div>
                    <StatRow
                      label="Backlog (sin cierre)"
                      status={st.backlog}
                      info="Tickets que siguen abiertos (sin cierre) al final del periodo."
                    >
                      <RowValue
                        cur={d.backlog}
                        reference={r?.backlog ?? null}
                        isCompare={isCompare}
                        fmt={fmtInt}
                        kind="absolute"
                        lowerBetter
                      />
                    </StatRow>
                    <StatRow
                      label="MTTR ponderado"
                      status={st.mttr}
                      info="Tiempo medio de resolución, ponderado por la prioridad de los tickets."
                    >
                      <RowValue
                        cur={d.mttr}
                        reference={r?.mttr ?? null}
                        isCompare={isCompare}
                        fmt={fmtHrs}
                        kind="absolute"
                        dec={1}
                        lowerBetter
                      />
                    </StatRow>
                    <StatRow
                      label="Escalamiento post."
                      status={st.escal}
                      info="Tickets que cambiaron de nivel tras la asignación inicial, y su % sobre los recibidos."
                    >
                      {isCompare && r ? (
                        <>
                          <span className="font-normal text-gray-400 dark:text-dark-300">
                            {fmtInt(r.escalamientos)}
                          </span>{" "}
                          <span className="text-gray-300 dark:text-dark-400">
                            →
                          </span>{" "}
                        </>
                      ) : null}
                      {fmtInt(d.escalamientos)}{" "}
                      <span className="text-xs font-normal text-gray-400 dark:text-dark-300">
                        {fmtNum(escalPct, 1)}%
                      </span>
                    </StatRow>
                  </div>
                </div>
              </Panel>
            </div>

            {/* Columna derecha: gráficos "flotando" (sin card), divididos por una
                línea tenue; la columna calza en altura con la de KPIs. */}
            <div className="flex h-full flex-col">
              <Panel
                bare
                className="flex-1 justify-center pb-6"
                title="Tipo de requerimiento"
                caption={`Incidentes vs peticiones · ${ETIQUETAS_MES[primaryPeriod]}`}
                legend={
                  <>
                    <DonutLegend
                      label="Incidentes"
                      color={CHART.incidentes}
                      cur={d.tipo.incidentes}
                      total={d.recibidos}
                      refCur={r?.tipo.incidentes ?? null}
                      isCompare={isCompare}
                    />
                    <DonutLegend
                      label="Peticiones"
                      color={CHART.peticiones}
                      cur={d.tipo.peticiones}
                      total={d.recibidos}
                      refCur={r?.tipo.peticiones ?? null}
                      isCompare={isCompare}
                    />
                  </>
                }
              >
                <DonutChart
                  labels={["Incidentes", "Peticiones"]}
                  series={[d.tipo.incidentes, d.tipo.peticiones]}
                  colors={[CHART.incidentes, CHART.peticiones]}
                  isDark={isDark}
                  height={200}
                  ariaLabel="Tipo de requerimiento: incidentes vs peticiones"
                />
              </Panel>

              <div className="border-t border-gray-200/70 dark:border-dark-600/60" />

              <Panel
                bare
                className="flex-1 justify-center pt-6"
                title="Canal de ingreso"
                caption="Correo electrónico vs central telefónica"
                legend={
                  <>
                    <DonutLegend
                      label="Correo"
                      color={primary}
                      cur={d.canal.correo}
                      total={d.recibidos}
                      refCur={r?.canal.correo ?? null}
                      isCompare={isCompare}
                    />
                    <DonutLegend
                      label="Teléfono"
                      color={CHART.telefono}
                      cur={d.canal.telefono}
                      total={d.recibidos}
                      refCur={r?.canal.telefono ?? null}
                      isCompare={isCompare}
                    />
                  </>
                }
              >
                <DonutChart
                  labels={["Correo", "Teléfono"]}
                  series={[d.canal.correo, d.canal.telefono]}
                  colors={[primary, CHART.telefono]}
                  isDark={isDark}
                  height={188}
                  ariaLabel="Distribución de canal de ingreso: correo vs teléfono"
                />
              </Panel>
            </div>
          </div>

          {/* Detalle bajo el fold */}
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Panel
              title="Distribución por modelo de ticket"
              caption="N1 primer nivel · N2 terreno · N3 desarrollo — % del total"
              legend={
                <>
                  <LegendItem color={CHART.ref}>
                    {refPeriod
                      ? `${isCompare ? "A · " : ""}${MES_LARGO[refPeriod]}`
                      : "—"}
                  </LegendItem>
                  <LegendItem color={primary}>
                    {`${isCompare ? "B · " : ""}${MES_LARGO[primaryPeriod]}`}
                  </LegendItem>
                </>
              }
            >
              <ModeloChart
                categories={["N1 · primer nivel", "N2 · terreno", "N3 · desarrollo"]}
                refData={r ? [r.modelo.n1, r.modelo.n2, r.modelo.n3] : null}
                curData={[d.modelo.n1, d.modelo.n2, d.modelo.n3]}
                refLabel={refPeriod ? ETIQUETAS_MES[refPeriod] : ""}
                curLabel={ETIQUETAS_MES[primaryPeriod]}
                primary={primary}
                isDark={isDark}
                ariaLabel="Distribución por modelo de ticket N1, N2 y N3, comparación de dos periodos"
              />
            </Panel>

            <Panel
              title="Cumplimiento SLA por prioridad"
              caption={`${ETIQUETAS_MES[primaryPeriod]} · meta ${slaTarget}%`}
              legend={
                isCompare ? (
                  <>
                    <LegendItem color={CHART.ref}>A · {MES_CORTO[a]}</LegendItem>
                    <LegendItem color={primary}>B · {MES_CORTO[b]}</LegendItem>
                  </>
                ) : (
                  <>
                    <LegendItem color={CHART.good}>Cumple meta</LegendItem>
                    <LegendItem color={CHART.bad}>Bajo meta</LegendItem>
                  </>
                )
              }
            >
              <SlaChart
                categories={["P1", "P2", "P3", "P4"]}
                data={[
                  d.slaPrioridad.p1,
                  d.slaPrioridad.p2,
                  d.slaPrioridad.p3,
                  d.slaPrioridad.p4,
                ]}
                meta={slaTarget}
                isCompare={isCompare}
                refData={
                  r
                    ? [
                        r.slaPrioridad.p1,
                        r.slaPrioridad.p2,
                        r.slaPrioridad.p3,
                        r.slaPrioridad.p4,
                      ]
                    : undefined
                }
                refLabel={refPeriod ? MES_CORTO[refPeriod] : undefined}
                curLabel={MES_CORTO[primaryPeriod]}
                primary={primary}
                isDark={isDark}
                ariaLabel="Cumplimiento de SLA por prioridad P1 a P4"
              />
            </Panel>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <Panel
              title="Movimiento de tickets entre niveles"
              caption={`De ${fmtInt(d.escalamientos)} que cambiaron de nivel tras la asignación inicial`}
            >
              <div className="mt-2">
                <StatRow
                  label={
                    <span className="flex items-center gap-2">
                      <Badge color="neutral" variant="soft" className="text-tiny">
                        Normal
                      </Badge>
                      Escalamiento ascendente
                    </span>
                  }
                >
                  {fmtInt(d.movimiento.escalamiento)}
                </StatRow>
                <StatRow
                  label={
                    <span className="flex items-center gap-2">
                      <Badge color="warning" variant="soft" className="text-tiny">
                        Alerta
                      </Badge>
                      Rebote lateral / hacia atrás
                    </span>
                  }
                >
                  {fmtInt(d.movimiento.rebote)}
                </StatRow>
              </div>
              <p className="text-xs-plus mt-3 rounded-lg border border-dashed border-gray-200 bg-white p-3 text-gray-400 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-300">
                El rebote lateral (ej. N3 desarrollo → N2 terreno por falla de
                equipo) alimenta la{" "}
                <strong className="font-semibold text-gray-500 dark:text-dark-200">
                  precisión de diagnóstico inicial
                </strong>
                . El escalamiento ascendente por feedback del cliente es flujo
                normal.
              </p>
            </Panel>

            <Panel
              title="Tendencia de calidad · 6 meses"
              caption={
                isCompare && refPeriod
                  ? `SLA resolución y FCR — ${MES_CORTO[refPeriod]} vs ${MES_CORTO[primaryPeriod]}`
                  : "SLA resolución y FCR — la alerta vive aquí"
              }
              legend={
                <>
                  <LegendItem color={primary}>SLA resolución</LegendItem>
                  <LegendItem color={CHART.fcr}>FCR</LegendItem>
                  <LegendItem color={CHART.meta}>Meta {slaTarget}%</LegendItem>
                </>
              }
            >
              <TrendChart
                labels={trend.labels}
                sla={trend.sla}
                fcr={trend.fcr}
                meta={trend.meta}
                primary={primary}
                isDark={isDark}
                highlight={highlightIdx}
                ariaLabel="Tendencia de SLA de resolución y FCR en los últimos meses con meta 90%"
              />
            </Panel>
          </div>

          <footer className="mt-6 text-center text-xs text-gray-400 dark:text-dark-300">
            Prototipo · datos simulados (Redmine pendiente) · React + Tailux ·
            gráficos ApexCharts.
          </footer>
        </div>
      </div>

      <ThresholdDrawer
        isOpen={drawerOpen}
        close={closeDrawer}
        thresholds={thresholds}
        onSave={setThresholds}
        onReset={reset}
      />
    </Page>
  );
}
