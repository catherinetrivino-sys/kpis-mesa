// Donut reutilizable para "Canal de ingreso" y "Tipo de requerimiento".

import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import { fmtInt } from "../../format";

interface DonutChartProps {
  labels: string[];
  series: number[];
  colors: string[];
  isDark: boolean;
  ariaLabel: string;
  height?: number;
}

export function DonutChart({
  labels,
  series,
  colors,
  isDark,
  ariaLabel,
  height = 184,
}: DonutChartProps) {
  const labelColor = isDark ? "#c2c9d6" : "#475569";
  const valueColor = isDark ? "#f1f5f9" : "#1f2937";

  const options: ApexOptions = {
    labels,
    colors,
    chart: { type: "donut", fontFamily: "inherit" },
    stroke: { width: 0 },
    dataLabels: { enabled: false },
    legend: { show: false },
    plotOptions: {
      pie: {
        donut: {
          size: "72%",
          labels: {
            show: true,
            name: { fontSize: "12px", color: labelColor },
            value: {
              fontSize: "20px",
              fontWeight: 600,
              color: valueColor,
              formatter: (val: string) => fmtInt(Number(val)),
            },
            total: {
              show: true,
              label: "Total",
              color: labelColor,
              formatter: (w) =>
                fmtInt(
                  w.globals.seriesTotals.reduce(
                    (a: number, b: number) => a + b,
                    0,
                  ),
                ),
            },
          },
        },
      },
    },
    tooltip: {
      theme: isDark ? "dark" : "light",
      y: { formatter: (v: number) => fmtInt(v) },
    },
  };

  return (
    <div role="img" aria-label={ariaLabel}>
      <Chart type="donut" height={height} options={options} series={series} />
    </div>
  );
}
