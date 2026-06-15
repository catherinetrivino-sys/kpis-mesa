// Fila de métrica clave→valor (paneles de proxies de calidad y capacidad operativa).
// `status` tiñe el valor cuando el KPI está en amarillo/rojo según su umbral.

import type { ReactNode } from "react";
import clsx from "clsx";

import type { Status } from "../thresholds";

export function StatRow({
  label,
  status = "neutral",
  children,
}: {
  label: ReactNode;
  status?: Status;
  children: ReactNode;
}) {
  const valCls =
    status === "red"
      ? "text-error"
      : status === "yellow"
        ? "text-warning"
        : "text-gray-800 dark:text-dark-100";

  return (
    <div className="flex items-baseline justify-between gap-3 border-b border-gray-150 py-2.5 last:border-b-0 dark:border-dark-500">
      <span className="text-xs-plus text-gray-500 dark:text-dark-300">
        {label}
      </span>
      <span className={clsx("text-sm font-semibold", valCls)}>{children}</span>
    </div>
  );
}
