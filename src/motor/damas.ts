// Damas españolas: 8×8, dama que recorre toda la diagonal, el peón no come hacia atrás,
// comer es obligatorio y hay que comer lo máximo posible (a igualdad de piezas, el mayor número de damas).
export type Tablero = number[]; // 64 casillas: 1 peón y 2 dama de abajo (blancas); -1 y -2, de arriba (negras)
export type Jugada = { de: number; pasos: number[]; come: number[] };
export type Nivel = "facil" | "medio" | "dificil";
export const jugable = (i: number) => ((i >> 3) + (i & 7)) % 2 === 0;
export const inicial = (): Tablero => Array.from({ length: 64 }, (_, i) => (!jugable(i) ? 0 : i < 24 ? -1 : i >= 40 ? 1 : 0));
const mover = (i: number, df: number, dc: number) => { const f = (i >> 3) + df, c = (i & 7) + dc; return f < 0 || f > 7 || c < 0 || c > 7 ? -1 : f * 8 + c; };
const DIR = [[-1, -1], [-1, 1], [1, -1], [1, 1]] as const;

function capturas(t: Tablero, de: number, lado: number, out: Jugada[]) {
  const pieza = t[de], dama = Math.abs(pieza) === 2;
  t[de] = 0;
  const seguir = (i: number, pasos: number[], come: number[]) => {
    let alguna = false;
    for (const [df, dc] of DIR) {
      if (!dama && df !== -lado) continue;
      let k = mover(i, df, dc);
      if (dama) while (k >= 0 && t[k] === 0) k = mover(k, df, dc);
      if (k < 0 || t[k] * lado >= 0 || come.includes(k)) continue;
      let a = mover(k, df, dc);
      while (a >= 0 && t[a] === 0) {
        alguna = true;
        seguir(a, [...pasos, a], [...come, k]);
        if (!dama) break;
        a = mover(a, df, dc);
      }
    }
    if (!alguna && come.length) out.push({ de, pasos, come });
  };
  seguir(de, [], []);
  t[de] = pieza;
}
export function jugadas(t: Tablero, lado: number): Jugada[] {
  let c: Jugada[] = [];
  for (let i = 0; i < 64; i++) if (t[i] * lado > 0) capturas(t, i, lado, c);
  if (c.length) {
    const max = Math.max(...c.map((m) => m.come.length));
    c = c.filter((m) => m.come.length === max);
    const damas = (m: Jugada) => m.come.filter((k) => Math.abs(t[k]) === 2).length, md = Math.max(...c.map(damas));
    return c.filter((m) => damas(m) === md);
  }
  const s: Jugada[] = [];
  for (let i = 0; i < 64; i++) {
    if (t[i] * lado <= 0) continue;
    const dama = Math.abs(t[i]) === 2;
    for (const [df, dc] of DIR) {
      if (!dama && df !== -lado) continue;
      let k = mover(i, df, dc);
      while (k >= 0 && t[k] === 0) { s.push({ de: i, pasos: [k], come: [] }); if (!dama) break; k = mover(k, df, dc); }
    }
  }
  return s;
}
export function aplicar(t: Tablero, m: Jugada): Tablero {
  const n = [...t], p = n[m.de], a = m.pasos[m.pasos.length - 1];
  n[m.de] = 0;
  for (const k of m.come) n[k] = 0;
  n[a] = p === 1 && a < 8 ? 2 : p === -1 && a >= 56 ? -2 : p;
  return n;
}
function valor(t: Tablero, lado: number): number {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = t[i];
    if (!p) continue;
    const f = i >> 3, c = i & 7, q = p > 0 ? 1 : -1;
    s += q * (Math.abs(p) === 2 ? 340 + (c > 1 && c < 6 && f > 1 && f < 6 ? 12 : 0) : 100 + (p > 0 ? 7 - f : f) * 4 + (c > 1 && c < 6 ? 5 : 0) + ((p > 0 ? f === 7 : f === 0) ? 14 : 0));
  }
  return s * lado;
}
let fin = 0;
const TIEMPO = new Error("tiempo");
function buscar(t: Tablero, lado: number, d: number, a: number, b: number, ply: number): number {
  if ((ply & 1) === 0 && Date.now() > fin) throw TIEMPO;
  const ms = jugadas(t, lado);
  if (!ms.length) return -100000 + ply;
  if ((d <= 0 && !ms[0].come.length) || ply > 40) return valor(t, lado);
  for (const m of ms) {
    const v = -buscar(aplicar(t, m), -lado, d - 1, -b, -a, ply + 1);
    if (v >= b) return v;
    if (v > a) a = v;
  }
  return a;
}
export function elegir(t: Tablero, lado: number, nivel: Nivel, ms = 900): Jugada | null {
  const op = jugadas(t, lado);
  if (op.length < 2) return op[0] ?? null;
  const prof = nivel === "facil" ? 1 : nivel === "medio" ? 4 : 14, ruido = nivel === "facil" ? 70 : nivel === "medio" ? 14 : 3;
  fin = Date.now() + ms;
  let orden = op.map((m) => ({ m, v: 0 }));
  for (let d = 1; d <= prof; d++) {
    try {
      const r = orden.map(({ m }) => ({ m, v: -buscar(aplicar(t, m), -lado, d - 1, -1e9, 1e9, 1) + Math.random() * ruido }));
      orden = r.sort((x, y) => y.v - x.v);
    } catch (e) { if (e !== TIEMPO) throw e; break; }
  }
  return orden[0].m;
}
