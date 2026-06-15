// Mini-sparkline (area) para incrustar la tendencia de 6 meses en una card de KPI.

import Chart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

interface MiniSparklineProps {
  data: number[];
  color: string;
  height?: number;
}

export function MiniSparkline({ data, color, height = 40 }: MiniSparklineProps) {
  const options: ApexOptions = {
    colors: [color],
    chart: {
      sparkline: { enabled: true },
      animations: { enabled: false },
      parentHeightOffset: 0,
      fontFamily: "inherit",
    },
    stroke: { width: 2, curve: "smooth" },
    fill: {
      type: "gradient",
      gradient: { opacityFrom: 0.3, opacityTo: 0, stops: [0, 100] },
    },
    markers: { size: 0 },
    tooltip: { enabled: false },
  };

  return (
    <div className="ax-transparent-gridline -mx-1 -mb-1.5">
      <Chart type="area" height={height} options={options} series={[{ name: "", data }]} />
    </div>
  );
}
