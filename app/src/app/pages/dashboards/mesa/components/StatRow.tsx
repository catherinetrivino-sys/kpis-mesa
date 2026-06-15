// Fila de métrica clave→valor. `status` tiñe el valor cuando el KPI está en
// amarillo/rojo según su umbral. `info` muestra un ícono (?) con tooltip.

import type { ReactNode } from "react";
import clsx from "clsx";
import { QuestionMarkCircleIcon } from "@heroicons/react/24/outline";

import type { Status } from "../thresholds";

export function StatRow({
  label,
  status = "neutral",
  info,
  children,
}: {
  label: ReactNode;
  status?: Status;
  info?: string;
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
      <span className="text-xs-plus flex items-center gap-1 text-gray-500 dark:text-dark-300">
        {label}
        {info ? (
          <span
            title={info}
            tabIndex={0}
            className="cursor-help text-gray-300 transition-colors hover:text-gray-500 dark:text-dark-400 dark:hover:text-dark-200"
          >
            <QuestionMarkCircleIcon className="size-3.5" />
          </span>
        ) : null}
      </span>
      <span className={clsx("text-sm font-semibold", valCls)}>{children}</span>
    </div>
  );
}
