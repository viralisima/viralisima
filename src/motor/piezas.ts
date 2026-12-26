// Contorno de las piezas del rompecabezas. El tablero mide 100×100.
import { azar } from "@/lib/diario";
export type Pieza = { f: number; c: number; d: string };
export function cortar(n: number, semilla: number): Pieza[] {
  const r = azar(semilla), l = 100 / n, P: Pieza[] = [];
  const signo = () => (r() > 0.5 ? 1 : -1);
  const H = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n }, () => (i === 0 || i === n ? 0 : signo()))); // lados horizontales
  const V = Array.from({ length: n }, () => Array.from({ length: n + 1 }, (_, i) => (i === 0 || i === n ? 0 : signo()))); // lados verticales
  // Lado de (x,y) en la dirección (ux,uy); la lengüeta sale hacia (nx,ny)·s
  const lado = (x: number, y: number, ux: number, uy: number, nx: number, ny: number, s: number) => {
    const p = (a: number, b: number) => `${(x + (ux * a + nx * b * s) * l).toFixed(2)} ${(y + (uy * a + ny * b * s) * l).toFixed(2)}`;
    return s ? `L${p(0.38, 0)}C${p(0.46, 0.02)} ${p(0.32, 0.1)} ${p(0.35, 0.16)}C${p(0.38, 0.26)} ${p(0.62, 0.26)} ${p(0.65, 0.16)}C${p(0.68, 0.1)} ${p(0.54, 0.02)} ${p(0.62, 0)}L${p(1, 0)}` : `L${p(1, 0)}`;
  };
  for (let f = 0; f < n; f++) for (let c = 0; c < n; c++) {
    const x = c * l, y = f * l;
    P.push({ f, c, d: `M${x.toFixed(2)} ${y.toFixed(2)}${lado(x, y, 1, 0, 0, 1, H[f][c])}${lado(x + l, y, 0, 1, 1, 0, V[f][c + 1])}${lado(x + l, y + l, -1, 0, 0, 1, H[f + 1][c])}${lado(x, y + l, 0, -1, 1, 0, V[f][c])}Z` });
  }
  return P;
}
