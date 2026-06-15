// Chip de periodo con punto de color (para identificar A y B en modo Comparar).

interface PeriodChipProps {
  label: string;
  color: string;
  prefix?: string;
}

export function PeriodChip({ label, color, prefix }: PeriodChipProps) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-xs font-medium text-gray-700 dark:border-dark-500 dark:bg-dark-700 dark:text-dark-100">
      <span
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
      />
      {prefix ? (
        <span className="text-gray-400 dark:text-dark-300">{prefix}</span>
      ) : null}
      {label}
    </span>
  );
}
