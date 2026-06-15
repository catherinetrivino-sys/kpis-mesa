// Formateo de números en es-CL (puntos de miles, comas decimales) y helpers de signo.

const nf0 = new Intl.NumberFormat("es-CL");
const nf1 = new Intl.NumberFormat("es-CL", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export const fmtNum = (n: number, dec = 0): string =>
  (dec === 1 ? nf1 : nf0).format(n);

export const fmtInt = (n: number): string => nf0.format(n);

export const fmtPct = (n: number, dec = 0): string => `${fmtNum(n, dec)}%`;

export const fmtHrs = (n: number): string => `${nf1.format(n)} h`;

/** Signo visible: '+', '−' (U+2212) o '' para cero. */
export const signo = (n: number): string => (n > 0 ? "+" : n < 0 ? "−" : "");

/** Magnitud con signo, ej. fmtSigned(-1.7, 1) → "−1,7". */
export const fmtSigned = (diff: number, dec = 0): string =>
  signo(diff) + fmtNum(Math.abs(diff), dec);

/** Porcentaje del total redondeado a entero, ej. pctOf(811, 1247) → 65. */
export const pctOf = (part: number, total: number): number =>
  Math.round((part / total) * 100);
