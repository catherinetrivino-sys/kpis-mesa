// Cumplimiento SLA por prioridad (barras P1–P4).
// Modo actual: una serie, cada barra coloreada por umbral (verde/rojo) + línea de meta.
// Modo Comparar: barras agrupadas A (gris) vs B (primary), con la meta como anotación.

import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import { CHART } from "../../colors";

interface SlaChartProps {
  categories: string[];
  data: number[];
  meta: number;
  isCompare: boolean;
  refData?: number[];
  refLabel?: string;
  curLabel?: string;
  primary?: string;
  isDark: boolean;
  ariaLabel: string;
  height?: number;
}

export function SlaChart({
  categories,
  data,
  meta,
  isCompare,
  refData,
  refLabel,
  curLabel,
  primary,
  isDark,
  ariaLabel,
  height = 210,
}: SlaChartProps) {
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const axisColor = isDark ? "#8b95a5" : "#94a3b8";
  const grouped = isCompare && refData != null;

  const barColors = grouped
    ? [CHART.ref, primary ?? CHART.good]
    : data.map((v) => (v >= meta ? CHART.good : CHART.bad));

  const series = grouped
    ? [
        { name: refLabel ?? "A", data: refData as number[] },
        { name: curLabel ?? "B", data },
      ]
    : [{ name: "SLA", data }];

  const options: ApexOptions = {
    colors: barColors,
    chart: {
      type: "bar",
      toolbar: { show: false },
      parentHeightOffset: 0,
      fontFamily: "inherit",
    },
    plotOptions: {
      bar: {
        columnWidth: grouped ? "70%" : "45%",
        borderRadius: 4,
        borderRadiusApplication: "end",
        distributed: !grouped,
      },
    },
    dataLabels: { enabled: false },
    grid: {
      borderColor: gridColor,
      strokeDashArray: 3,
      padding: { left: 8, right: 8, top: 0, bottom: 0 },
    },
    xaxis: {
      categories,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: axisColor, fontSize: "11px" } },
    },
    yaxis: {
      min: 0,
      max: 100,
      tickAmount: 4,
      labels: {
        style: { colors: axisColor, fontSize: "11px" },
        formatter: (v: number) => `${Math.round(v)}%`,
      },
    },
    legend: { show: false },
    annotations: {
      yaxis: [
        {
          y: meta,
          borderColor: CHART.bad,
          strokeDashArray: 4,
          label: {
            text: `meta ${meta}%`,
            position: "right",
            borderColor: "transparent",
            style: {
              background: "transparent",
              color: axisColor,
              fontSize: "10px",
            },
          },
        },
      ],
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      shared: grouped,
      intersect: !grouped,
      y: { formatter: (v: number) => `${v}% (meta ${meta}%)` },
    },
  };

  return (
    <div className="ax-transparent-gridline" role="img" aria-label={ariaLabel}>
      <Chart type="bar" height={height} options={options} series={series} />
    </div>
  );
}
