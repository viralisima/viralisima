// Mahjong solitario: disposición de las fichas y reparto que siempre tiene solución.
export type Lugar = { x: number; y: number; z: number }; // en medias fichas
export type Tamano = "pequeno" | "mediano" | "tortuga";
const bloque = (z: number, x: number, y: number, c: number, f: number): Lugar[] => Array.from({ length: c * f }, (_, i) => ({ z, x: x + (i % c) * 2, y: y + Math.floor(i / c) * 2 }));
export const TABLEROS: Record<Tamano, Lugar[]> = {
  pequeno: [...bloque(0, 0, 0, 7, 6), ...bloque(1, 2, 2, 5, 4), ...bloque(2, 4, 4, 3, 2), ...bloque(3, 5, 4, 2, 2)],
  mediano: [...bloque(0, 0, 0, 9, 8), ...bloque(1, 2, 4, 7, 4), ...bloque(2, 5, 6, 4, 2), ...bloque(3, 7, 6, 2, 2)],
  tortuga: [
    ...bloque(0, 2, 0, 12, 1), ...bloque(0, 6, 2, 8, 1), ...bloque(0, 4, 4, 10, 1), ...bloque(0, 2, 6, 12, 2), ...bloque(0, 4, 10, 10, 1), ...bloque(0, 6, 12, 8, 1), ...bloque(0, 2, 14, 12, 1),
    { z: 0, x: 0, y: 7 }, { z: 0, x: 26, y: 7 }, { z: 0, x: 28, y: 7 },
    ...bloque(1, 8, 2, 6, 6), ...bloque(2, 10, 4, 4, 4), ...bloque(3, 12, 6, 2, 2), { z: 4, x: 13, y: 7 },
  ],
};
/** Una ficha está libre si no tiene nada encima y le queda libre la izquierda o la derecha. */
export function libre(L: Lugar[], viva: readonly boolean[], i: number): boolean {
  if (!viva[i]) return false;
  const a = L[i];
  let izq = false, der = false;
  for (let k = 0; k < L.length; k++) {
    if (k === i || !viva[k]) continue;
    const b = L[k];
    if (Math.abs(b.y - a.y) >= 2) continue;
    if (b.z > a.z && Math.abs(b.x - a.x) < 2) return false;
    if (b.z === a.z) { if (b.x === a.x - 2) izq = true; if (b.x === a.x + 2) der = true; }
  }
  return !(izq && der);
}
export const libres = (L: Lugar[], v: readonly boolean[]) => L.map((_, i) => i).filter((i) => libre(L, v, i));
/** Clases 0-33: cuatro iguales de cada. 34 (flores) y 35 (estaciones): cuatro distintas que casan entre sí. */
export const NCLASES = 36;
/** Se desmonta el tablero al azar y se asigna una pareja a cada par retirado: recorrido al revés, es una solución. */
export function repartir(L: Lugar[], viva: readonly boolean[], parejas: number[], r: () => number): number[] | null {
  const v = [...viva], cara = L.map(() => -1);
  for (const p of parejas) {
    const l = libres(L, v);
    if (l.length < 2) return null;
    const a = l.splice(Math.floor(r() * l.length), 1)[0], b = l[Math.floor(r() * l.length)];
    cara[a] = cara[b] = p; v[a] = v[b] = false;
  }
  return cara;
}
export function nuevo(t: Tamano, r: () => number): number[] {
  const L = TABLEROS[t], n = L.length / 2;
  for (;;) {
    const clases = Array.from({ length: NCLASES }, (_, i) => i);
    for (let i = clases.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [clases[i], clases[j]] = [clases[j], clases[i]]; }
    const p = [...clases, ...clases].slice(0, n);
    for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    const c = repartir(L, L.map(() => true), p, r);
    if (c) return c;
  }
}
/** Vuelve a repartir las que quedan. Devuelve null si por la forma del tablero ya no hay salida posible. */
export function mezclar(L: Lugar[], viva: readonly boolean[], cara: readonly number[], r: () => number): number[] | null {
  const quedan = cara.filter((_, i) => viva[i]).sort((a, b) => a - b), p = quedan.filter((_, i) => i % 2 === 0);
  for (let t = 0; t < 200; t++) {
    for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    const c = repartir(L, viva, p, r);
    if (c) return c.map((x, i) => (viva[i] ? x : cara[i]));
  }
  return null;
}
export function pareja(L: Lugar[], v: readonly boolean[], cara: readonly number[]): [number, number] | null {
  const l = libres(L, v);
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if (cara[l[i]] === cara[l[j]]) return [l[i], l[j]];
  return null;
}
