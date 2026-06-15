// Tendencia de calidad (línea, 6 meses): SLA resolución y FCR, con la meta como
// línea de anotación. Los puntos se ven siempre; en Comparar se resaltan A y B.

import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import { CHART } from "../../colors";

interface TrendChartProps {
  labels: string[];
  sla: number[];
  fcr: number[];
  meta: number[];
  primary: string;
  isDark: boolean;
  ariaLabel: string;
  /** Índices a resaltar (puntos A/B en modo Comparar). */
  highlight?: number[];
  height?: number;
}

export function TrendChart({
  labels,
  sla,
  fcr,
  meta,
  primary,
  isDark,
  ariaLabel,
  highlight = [],
  height = 210,
}: TrendChartProps) {
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const axisColor = isDark ? "#8b95a5" : "#94a3b8";
  const metaY = meta[0] ?? 90;

  // Resaltado de los periodos comparados (puntos más grandes).
  const discrete = highlight.flatMap((idx) => [
    {
      seriesIndex: 0,
      dataPointIndex: idx,
      fillColor: primary,
      strokeColor: isDark ? "#1f2937" : "#ffffff",
      size: 7,
    },
    {
      seriesIndex: 1,
      dataPointIndex: idx,
      fillColor: CHART.fcr,
      strokeColor: isDark ? "#1f2937" : "#ffffff",
      size: 7,
    },
  ]);

  const options: ApexOptions = {
    colors: [primary, CHART.fcr],
    chart: {
      type: "line",
      toolbar: { show: false },
      parentHeightOffset: 0,
      fontFamily: "inherit",
      zoom: { enabled: false },
    },
    stroke: { width: 2.5, curve: "smooth" },
    // `discrete` solo cuando hay resaltado: un array vacío definido hace que
    // ApexCharts no pinte los markers base.
    markers: {
      size: 4,
      strokeWidth: 2,
      hover: { size: 6 },
      ...(discrete.length ? { discrete } : {}),
    },
    dataLabels: { enabled: false },
    grid: {
      borderColor: gridColor,
      strokeDashArray: 3,
      padding: { left: 8, right: 8, top: 0, bottom: 0 },
    },
    xaxis: {
      categories: labels,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: { style: { colors: axisColor, fontSize: "11px" } },
      tooltip: { enabled: false },
    },
    yaxis: {
      min: 60,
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
          y: metaY,
          borderColor: CHART.meta,
          strokeDashArray: 5,
          label: {
            text: `meta ${metaY}%`,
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
      y: { formatter: (v: number) => `${v}%` },
    },
  };

  const series = [
    { name: "SLA resolución", data: sla },
    { name: "FCR", data: fcr },
  ];

  return (
    <div className="ax-transparent-gridline" role="img" aria-label={ariaLabel}>
      <Chart type="line" height={height} options={options} series={series} />
    </div>
  );
}
