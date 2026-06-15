// Card de KPI: ícono en avatar, valor grande, delta/comparación y mini-sparkline.
// El estado (verde/amarillo/rojo) viene de los umbrales configurables.
// Opcionalmente admite pestañas (`tabs`): cada pestaña es un KPI con su propio
// valor, estado, delta y sparkline (p.ej. "SLA resolución" / "Tiempo respuesta").

import type { ComponentType, ReactNode } from "react";
import { useState } from "react";
import clsx from "clsx";
import { InformationCircleIcon } from "@heroicons/react/24/outline";

import { Avatar, Badge } from "@/components/ui";
import { STATUS_TOKENS } from "../thresholds";
import type { Status } from "../thresholds";
import { MiniSparkline } from "./MiniSparkline";

interface KpiContent {
  value: string;
  icon: ComponentType<{ className?: string }>;
  status?: Status;
  /** Color del borde/acento; por defecto el del estado. */
  accentColor?: string;
  /** Serie de 6 meses para el sparkline. */
  spark?: number[];
  sparkColor?: string;
  /** Delta en modo "actual". */
  delta?: ReactNode;
  /** En modo Comparar: periodo A + pill de variación. */
  compare?: { fromLabel: string; fromValue: string; pill: ReactNode };
  /** Definición/fórmula del KPI (tooltip). */
  info?: string;
}

export interface KpiTab extends KpiContent {
  id: string;
  tabLabel: string;
}

interface KpiCardProps extends KpiContent {
  label: string;
  /** Si se pasan pestañas, la card alterna entre varios KPIs. */
  tabs?: KpiTab[];
}

export function KpiCard(props: KpiCardProps) {
  const { label, tabs, ...single } = props;
  const [active, setActive] = useState(0);

  const hasTabs = !!tabs && tabs.length > 0;
  const idx = hasTabs ? Math.min(active, tabs!.length - 1) : 0;
  const view: KpiContent = hasTabs ? tabs![idx] : single;

  const token = STATUS_TOKENS[view.status ?? "neutral"];
  const Icon = view.icon;
  const hex = view.accentColor ?? token.hex;

  const badgeEl = token.badge ? (
    <Badge color={token.color} variant="soft" className="text-tiny">
      {token.badge}
    </Badge>
  ) : null;

  const infoEl = view.info ? (
    <span
      title={view.info}
      className="cursor-help text-gray-300 dark:text-dark-400"
    >
      <InformationCircleIcon className="size-3.5" />
    </span>
  ) : null;

  const avatarEl = (
    <Avatar size={11} initialColor={token.color} initialVariant="soft">
      <Icon className="size-5" />
    </Avatar>
  );

  const meta = (
    <div className="text-xs-plus mt-1.5 min-h-[18px]">
      {view.compare ? (
        <span className="flex flex-wrap items-center gap-1.5">
          <span className="text-gray-400 dark:text-dark-300">
            {view.compare.fromLabel} {view.compare.fromValue}
          </span>
          <span className="text-gray-300 dark:text-dark-400">→</span>
          {view.compare.pill}
        </span>
      ) : (
        view.delta
      )}
    </div>
  );

  const sparkEl =
    view.spark && view.spark.length > 1 ? (
      <div className="mt-2">
        <MiniSparkline data={view.spark} color={view.sparkColor ?? token.hex} />
      </div>
    ) : null;

  return (
    <div
      className="relative flex flex-col overflow-hidden rounded-lg border-l-4 bg-gray-50 p-3.5 dark:bg-dark-800"
      style={{ borderLeftColor: hex }}
    >
      {hasTabs ? (
        <>
          <div className="dark:border-dark-600 flex items-center justify-between gap-2 border-b border-gray-150">
            <div className="flex gap-3">
              {tabs!.map((t, i) => {
                const isActive = i === idx;
                const tHex =
                  t.accentColor ?? STATUS_TOKENS[t.status ?? "neutral"].hex;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActive(i)}
                    title={t.info}
                    aria-pressed={isActive}
                    className={clsx(
                      "text-xs-plus relative pb-2 font-medium transition-colors",
                      isActive
                        ? "text-gray-800 dark:text-dark-100"
                        : "text-gray-400 hover:text-gray-600 dark:text-dark-300",
                    )}
                  >
                    {t.tabLabel}
                    {isActive ? (
                      <span
                        className="absolute inset-x-0 -bottom-px h-0.5 rounded-full"
                        style={{ backgroundColor: tHex }}
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
            {avatarEl}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-3xl font-semibold tracking-tight text-gray-800 dark:text-dark-50">
              {view.value}
            </span>
            {badgeEl}
            {infoEl}
          </div>
          {meta}
          {sparkEl}
        </>
      ) : (
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-xs-plus flex flex-wrap items-center gap-1 text-gray-500 dark:text-dark-300">
                <span>{label}</span>
                {infoEl}
                {badgeEl}
              </div>
              <div className="mt-1.5 text-3xl font-semibold tracking-tight text-gray-800 dark:text-dark-50">
                {view.value}
              </div>
            </div>
            {avatarEl}
          </div>
          {meta}
          {sparkEl}
        </>
      )}
    </div>
  );
}
