// Indicador de variación (delta) entre el valor actual y una referencia.
// Reproduce la lógica del prototipo: flecha + magnitud con color según sea bueno/malo.
// Con `pill` se muestra como badge con fondo de color (para el modo Comparar).

import clsx from "clsx";

import { fmtSigned, fmtNum, signo } from "../format";

type DeltaKind = "points" | "relativePct" | "absolute";

interface DeltaProps {
  cur: number | null;
  reference: number | null;
  kind: DeltaKind;
  /** true si "menos es mejor" (backlog, mttr, re-ruteo, escalamientos…). */
  lowerBetter?: boolean;
  dec?: number;
  /** Texto neutro de contexto, ej. "vs 1.180" o "meta 90%". */
  refText?: string;
  /** Variante compacta para filas (sin "pts", sin espacio tras la flecha). */
  compact?: boolean;
  /** Variante badge con fondo de color suave. */
  pill?: boolean;
  className?: string;
}

export function Delta({
  cur,
  reference,
  kind,
  lowerBetter = false,
  dec = 0,
  refText,
  compact = false,
  pill = false,
  className,
}: DeltaProps) {
  if (cur == null || reference == null) {
    return <span className="text-gray-400 dark:text-dark-300">—</span>;
  }

  const diff = cur - reference;
  const flat = Math.abs(diff) < 0.05;

  let mag: string;
  if (kind === "relativePct") {
    mag = `${signo(diff)}${fmtNum(Math.abs((cur - reference) / reference) * 100, 1)}%`;
  } else if (kind === "points") {
    mag = fmtSigned(diff, dec) + (compact || pill ? "" : " pts");
  } else {
    mag = fmtSigned(diff, dec);
  }

  const good = lowerBetter ? diff < 0 : diff > 0;
  const arrow = flat ? "" : diff > 0 ? "▲" : "▼";

  if (pill) {
    const pillCls = flat
      ? "bg-gray-150 text-gray-500 dark:bg-dark-500 dark:text-dark-200"
      : good
        ? "bg-success/10 text-success"
        : "bg-error/10 text-error";
    return (
      <span
        className={clsx(
          "inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold",
          pillCls,
          className,
        )}
      >
        {arrow}
        {mag}
      </span>
    );
  }

  const colorCls = flat
    ? "text-gray-400 dark:text-dark-300"
    : good
      ? "text-success"
      : "text-error";

  return (
    <span className={clsx("font-medium", className)}>
      <span className={colorCls}>
        {arrow}
        {arrow && !compact ? " " : ""}
        {mag}
      </span>
      {refText ? (
        <span className="ml-1 font-normal text-gray-400 dark:text-dark-300">
          {refText}
        </span>
      ) : null}
    </span>
  );
}
