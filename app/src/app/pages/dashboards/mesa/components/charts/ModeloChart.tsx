// Distribución por modelo de ticket (barras agrupadas N1/N2/N3): mes ref vs mes actual.

import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import { CHART } from "../../colors";

interface ModeloChartProps {
  categories: string[];
  refData: number[] | null;
  curData: number[];
  refLabel: string;
  curLabel: string;
  primary: string;
  isDark: boolean;
  ariaLabel: string;
  height?: number;
}

export function ModeloChart({
  categories,
  refData,
  curData,
  refLabel,
  curLabel,
  primary,
  isDark,
  ariaLabel,
  height = 210,
}: ModeloChartProps) {
  const gridColor = isDark ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.06)";
  const axisColor = isDark ? "#8b95a5" : "#94a3b8";

  const series = refData
    ? [
        { name: refLabel, data: refData },
        { name: curLabel, data: curData },
      ]
    : [{ name: curLabel, data: curData }];

  const options: ApexOptions = {
    colors: refData ? [CHART.ref, primary] : [primary],
    chart: {
      type: "bar",
      toolbar: { show: false },
      parentHeightOffset: 0,
      fontFamily: "inherit",
    },
    plotOptions: {
      bar: {
        columnWidth: "55%",
        borderRadius: 4,
        borderRadiusApplication: "end",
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
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: { formatter: (v: number) => `${v}%` },
    },
  };

  return (
    <div className="ax-transparent-gridline" role="img" aria-label={ariaLabel}>
      <Chart type="bar" height={height} options={options} series={series} />
    </div>
  );
}
