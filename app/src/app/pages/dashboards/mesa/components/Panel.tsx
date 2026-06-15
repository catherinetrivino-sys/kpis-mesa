// Panel base: Card de Tailux con cabecera (eyebrow / título / caption / leyenda).

import type { ReactNode } from "react";
import clsx from "clsx";

import { Card } from "@/components/ui";

interface PanelProps {
  /** Etiqueta superior en mayúsculas (estilo "señales críticas"). */
  eyebrow?: string;
  title?: string;
  caption?: ReactNode;
  legend?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export function Panel({
  eyebrow,
  title,
  caption,
  legend,
  children,
  className,
  bodyClassName,
}: PanelProps) {
  return (
    <Card skin="shadow" className={clsx("flex flex-col p-4", className)}>
      {eyebrow ? (
        <p className="text-tiny mb-3 font-semibold tracking-wider text-gray-400 uppercase dark:text-dark-300">
          {eyebrow}
        </p>
      ) : null}
      {title ? (
        <h3 className="truncate font-medium tracking-wide text-gray-800 dark:text-dark-100">
          {title}
        </h3>
      ) : null}
      {caption ? (
        <p className="text-xs-plus mt-0.5 text-gray-400 dark:text-dark-300">
          {caption}
        </p>
      ) : null}
      {legend ? (
        <div className="text-xs-plus mt-2 flex flex-wrap gap-x-4 gap-y-1 text-gray-500 dark:text-dark-300">
          {legend}
        </div>
      ) : null}
      <div className={clsx("min-w-0", bodyClassName)}>{children}</div>
    </Card>
  );
}

/** Item de leyenda: muestra de color + texto. */
export function LegendItem({
  color,
  children,
}: {
  color: string;
  children: ReactNode;
}) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        className="size-2.5 shrink-0 rounded-sm"
        style={{ backgroundColor: color }}
      />
      <span className="min-w-0">{children}</span>
    </span>
  );
}
