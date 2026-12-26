// Cubo que avanza solo y salta al compás. Medidas en bloques. Un tiempo de la música = 4 bloques.
import { azar } from "@/lib/diario";
export const V = 9, SALTO = 18.7, G = 83, PASO = 1 / 120, MUELLE = 25;
/** Cada tramo mide un múltiplo de 4 bloques. Filas de arriba abajo; la última es el suelo ('#' firme, '_' hueco).
 *  '#' bloque, '^' pincho, 'o' muelle. */
const T: Record<string, string[]> = {
  llano: ["....", "####"],
  pincho: ["....^...", "########"],
  dos: ["....^^..", "########"],
  tres: ["...^^^..", "########"],
  parejas: ["...^....^...", "############"],
  bloque: ["....###.", "########"],
  hueco: ["........", "####__##"],
  huecoancho: ["........", "###___##"],
  escalon: ["........##..", "....######..", "############"],
  puente: ["....###.###.", "############"],
  lava: ["....###.###.###.", "####____________", ],
  subida: ["........####....", "....####^^^^....", "################"],
  tejado: ["....########....", "................", "................", "................", "......^.........", "################"],
  muelle: ["............", "......##....", "......##....", "...o..##....", "############"],
  torre: ["............####....", "........####....^...", "....####^^^^........", "####################"],
  cresta: ["......^.....", "....####....", "############"],
  doble: ["...^^...^^..", "############"],
};
export type Nivel = { nombre: string; filas: string[]; ancho: number; cortes: number[] };
const ALTO = 6; // cinco filas de aire y el suelo
function montar(nombre: string, tramos: string[]): Nivel {
  const f = Array.from({ length: ALTO }, () => ""), cortes: number[] = [];
  for (const t of ["llano", "llano", "llano", ...tramos, "llano", "llano", "llano", "llano"]) {
    const s = T[t], w = s[0].length;
    cortes.push(f[0].length);
    for (let i = 0; i < ALTO; i++) { const k = i - (ALTO - s.length); f[i] += k >= 0 ? s[k] : ".".repeat(w); }
  }
  return { nombre, filas: f, ancho: f[0].length, cortes };
}
/** Mezcla con semilla fija: el nivel es siempre el mismo y se puede aprender de memoria. */
function mezcla(sem: number, n: number, bolsas: string[][]): string[] {
  const r = azar(sem), o: string[] = [];
  for (let i = 0; i < n; i++) { const b = bolsas[Math.min(bolsas.length - 1, Math.floor((i / n) * bolsas.length))]; let t = b[Math.floor(r() * b.length)]; if (t === o[o.length - 1]) t = b[Math.floor(r() * b.length)]; o.push(t); if (i % 7 === 6) o.push("llano"); }
  return o;
}
const A = ["pincho", "bloque", "hueco", "llano"], B = ["pincho", "dos", "parejas", "escalon", "hueco", "puente"], C = ["dos", "subida", "muelle", "huecoancho", "cresta", "lava", "tejado", "parejas"], D = ["tres", "doble", "torre", "cresta", "lava", "muelle", "huecoancho", "subida"];
export const TRAMOS = Object.keys(T);
export const suelto = (t: string) => montar(t, [t]);
export const NIVELES: Nivel[] = [montar("Paseo", mezcla(11, 26, [A, A, B])), montar("Azoteas", mezcla(23, 34, [A, B, C])), montar("Vértigo", mezcla(37, 42, [B, C, D]))];
export const infinito = (sem: number): Nivel => montar("Sin fin", mezcla(sem, 260, [A, B, B, C, C, D, D, D]));

export type Cubo = { x: number; y: number; vy: number; suelo: boolean; muerto: boolean; fin: boolean; giro: number };
export const salida = (x = 0): Cubo => ({ x, y: 0, vy: 0, suelo: true, muerto: false, fin: false, giro: 0 });
const celda = (n: Nivel, c: number, f: number) => (f < 0 || f >= ALTO - 1 ? "." : n.filas[ALTO - 2 - f][c] ?? "."); // f = altura desde el suelo
const firme = (n: Nivel, c: number) => (n.filas[ALTO - 1][c] ?? "#") === "#";
/** Avanza 1/120 s. */
export function paso(n: Nivel, q: Cubo, pulsa: boolean): Cubo {
  if (q.muerto || q.fin) return q;
  const c = { ...q };
  if (c.suelo && pulsa) { c.vy = SALTO; c.suelo = false; }
  const antes = c.y;
  c.x += V * PASO;
  c.vy = Math.max(-26, c.vy - G * PASO); c.y += c.vy * PASO;
  c.suelo = false;
  const a = Math.floor(c.x + 0.08), b = Math.floor(c.x + 0.92);
  for (let k = a; k <= b; k++) {
    for (let f = Math.max(0, Math.floor(c.y)); f <= Math.floor(c.y + 0.98); f++) if (celda(n, k, f) === "#") {
      if (antes >= f + 1 - 0.3 && c.vy <= 0) { c.y = f + 1; c.vy = 0; c.suelo = true; } else c.muerto = true;
    }
  }
  if (c.y <= 0 && !c.suelo) {
    if ((firme(n, a) || firme(n, b)) && antes > -0.3) { c.y = 0; c.vy = 0; c.suelo = true; } else if (c.y < -1.5) c.muerto = true; else if (antes <= -0.3 && firme(n, b)) c.muerto = true;
  }
  for (let k = a; k <= b; k++) for (let f = Math.floor(c.y); f <= Math.floor(c.y + 0.9); f++) {
    const t = celda(n, k, f);
    if (t === "^" && c.x + 0.85 > k + 0.32 && c.x + 0.15 < k + 0.68 && c.y < f + 0.62) c.muerto = true;
    if (t === "o" && c.y < f + 0.35 && c.x + 0.7 > k && c.x + 0.3 < k + 1) { c.vy = MUELLE; c.suelo = false; }
  }
  c.giro = c.suelo ? Math.round(c.giro / 90) * 90 : c.giro + 400 * PASO;
  if (c.x >= n.ancho - 4) c.fin = true;
  return c;
}
/** ¿Se puede pasar? Busca una serie de pulsaciones decidiendo cada `cada` pasos. Devuelve hasta dónde llega y los instantes. */
export function resolver(n: Nivel, cada = 4): { ok: boolean; x: number; pulsa: boolean[] } {
  type E = { q: Cubo; i: number; h: number; de: number; p: boolean };
  const S: E[] = [{ q: salida(), i: 0, h: 0, de: -1, p: false }], pila = [0], visto = new Set<string>();
  let lejos = 0;
  while (pila.length) {
    const id = pila.pop()!, e = S[id];
    if (e.q.fin) { const o: boolean[] = []; for (let k = id; k > 0; k = S[k].de) o.push(S[k].p); return { ok: true, x: e.q.x, pulsa: o.reverse() }; }
    lejos = Math.max(lejos, e.q.x);
    for (const p of e.q.suelo ? [true, false] : [false]) {
      let q = e.q; for (let k = 0; k < cada && !q.muerto; k++) q = paso(n, q, p && k === 0);
      if (q.muerto) continue;
      const k = `${e.i + 1}|${Math.round(q.y * 50)}|${Math.round(q.vy)}`; if (visto.has(k)) continue; visto.add(k);
      S.push({ q, i: e.i + 1, h: 0, de: id, p }); pila.push(S.length - 1);
    }
  }
  return { ok: false, x: lejos, pulsa: [] };
}
