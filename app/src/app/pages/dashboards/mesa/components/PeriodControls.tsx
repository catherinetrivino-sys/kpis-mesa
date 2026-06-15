// Controles de periodo: toggle "Estado actual / Comparar" + selector(es) de mes.

import clsx from "clsx";
import { ArrowRightIcon } from "@heroicons/react/20/solid";

import { Select } from "@/components/ui";
import { ETIQUETAS_MES, PERIODOS } from "../data";
import type { Periodo } from "../data";

export type Modo = "actual" | "comparar";

interface PeriodControlsProps {
  modo: Modo;
  onModoChange: (m: Modo) => void;
  periodo: Periodo;
  onPeriodoChange: (p: Periodo) => void;
  a: Periodo;
  onAChange: (p: Periodo) => void;
  b: Periodo;
  onBChange: (p: Periodo) => void;
}

// Opciones de mes, más reciente primero.
const PERIOD_OPTIONS = [...PERIODOS]
  .reverse()
  .map((p) => ({ label: ETIQUETAS_MES[p], value: p }));

function SegButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={clsx(
        "text-xs-plus rounded-md px-3 py-1.5 font-medium transition-colors",
        active
          ? "bg-primary-600 text-white shadow-sm dark:bg-primary-500"
          : "text-gray-600 hover:text-gray-800 dark:text-dark-200 dark:hover:text-dark-100",
      )}
    >
      {children}
    </button>
  );
}

export function PeriodControls({
  modo,
  onModoChange,
  periodo,
  onPeriodoChange,
  a,
  onAChange,
  b,
  onBChange,
}: PeriodControlsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="Modo de comparación"
        className="flex rounded-lg border border-gray-200 bg-white p-0.5 dark:border-dark-500 dark:bg-dark-700"
      >
        <SegButton active={modo === "actual"} onClick={() => onModoChange("actual")}>
          Estado actual
        </SegButton>
        <SegButton
          active={modo === "comparar"}
          onClick={() => onModoChange("comparar")}
        >
          Comparar
        </SegButton>
      </div>

      {modo === "actual" ? (
        <Select
          aria-label="Periodo"
          data={PERIOD_OPTIONS}
          value={periodo}
          onChange={(e) => onPeriodoChange(e.target.value as Periodo)}
          className="text-xs-plus"
        />
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1 text-xs font-semibold text-gray-500 dark:text-dark-300">
            <span className="size-2 rounded-full bg-gray-400" />A
          </span>
          <Select
            aria-label="Periodo A"
            data={PERIOD_OPTIONS}
            value={a}
            onChange={(e) => onAChange(e.target.value as Periodo)}
            className="text-xs-plus"
          />
          <ArrowRightIcon className="size-3.5 text-gray-400 dark:text-dark-300" />
          <span className="flex items-center gap-1 text-xs font-semibold text-gray-500 dark:text-dark-300">
            <span className="bg-primary-500 size-2 rounded-full" />B
          </span>
          <Select
            aria-label="Periodo B"
            data={PERIOD_OPTIONS}
            value={b}
            onChange={(e) => onBChange(e.target.value as Periodo)}
            className="text-xs-plus"
          />
        </div>
      )}
    </div>
  );
}
