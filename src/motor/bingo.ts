import { azar } from "@/lib/diario";
export type Tipo = "90" | "75";
export const MAXCARTON = 99999;
/** El número de cartón es la semilla: el mismo número da siempre el mismo cartón, y así se puede comprobar desde otro móvil. */
export function carton(tipo: Tipo, num: number): (number | null)[][] {
  const r = azar(num * 2 + (tipo === "75" ? 1 : 0));
  const coger = (a: number, b: number, n: number) => { const l = Array.from({ length: b - a + 1 }, (_, i) => a + i); return Array.from({ length: n }, () => l.splice(Math.floor(r() * l.length), 1)[0]); };
  if (tipo === "75") {
    const col = [0, 1, 2, 3, 4].map((c) => coger(c * 15 + 1, c * 15 + 15, 5));
    return [0, 1, 2, 3, 4].map((f) => col.map((c, i) => (f === 2 && i === 2 ? null : c[f])));
  }
  for (;;) {
    const m = [0, 1, 2].map(() => { const s = new Set(coger(0, 8, 5)); return Array.from({ length: 9 }, (_, c) => s.has(c)); });
    if (![...Array(9)].every((_, c) => m.some((f) => f[c]))) continue;
    const g: (number | null)[][] = [0, 1, 2].map(() => Array(9).fill(null));
    for (let c = 0; c < 9; c++) {
      const fs = [0, 1, 2].filter((f) => m[f][c]), n = coger(c ? c * 10 : 1, c === 8 ? 90 : c * 10 + 9, fs.length).sort((a, b) => a - b);
      fs.forEach((f, i) => { g[f][c] = n[i]; });
    }
    return g;
  }
}
/** Filas completas (en el de 75 valen también columnas y diagonales) y si está lleno. */
export function premio(tipo: Tipo, c: (number | null)[][], sale: (n: number) => boolean): { lineas: number; bingo: boolean } {
  const ok = (x: number | null) => x === null || sale(x), L = c.map((f) => f.every(ok));
  if (tipo === "75") { for (let i = 0; i < 5; i++) L.push(c.every((f) => ok(f[i]))); L.push(c.every((f, i) => ok(f[i])), c.every((f, i) => ok(f[4 - i]))); }
  return { lineas: L.filter(Boolean).length, bingo: c.every((f) => f.every(ok)) };
}
