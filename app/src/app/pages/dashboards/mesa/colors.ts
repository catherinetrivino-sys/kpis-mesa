// Paleta semántica para los gráficos del dashboard, coherente con los tokens de Tailux.
// El color "primary" se inyecta en runtime desde el tema (useThemeContext().primaryColorScheme).

export const CHART = {
  good: "#10b981", // emerald-500 (cumple meta / FCR / teléfono)
  bad: "#FF4F1A", // --color-error de Tailux (bajo meta / línea de meta)
  meta: "#FF4F1A",
  fcr: "#10b981",
  telefono: "#10b981",
  incidentes: "#F59200", // --color-warning de Tailux
  peticiones: "#7C6CF0", // violeta
  ref: "#94A3B8", // slate-400 (mes de referencia en barras agrupadas)
} as const;
