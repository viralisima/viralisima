// Rival de ajedrez: búsqueda alfa-beta con tablas de posición. Corre aparte para no congelar la página.
import { Chess, type Move } from "chess.js";

const VALOR: Record<string, number> = { p: 100, n: 320, b: 335, r: 500, q: 900, k: 0 };
// Bonificación por casilla vista desde las blancas (fila 8 primero)
const PEON = [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 27, 27, 10, 5, 5, 0, 0, 0, 25, 25, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -25, -25, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0];
const centro = (i: number) => 14 - 4 * (Math.abs(3.5 - (i % 8)) + Math.abs(3.5 - ((i / 8) | 0)));

function evaluar(j: Chess): number {
  let s = 0, piezas = 0;
  const t = j.board();
  for (let f = 0; f < 8; f++) for (let c = 0; c < 8; c++) { const p = t[f][c]; if (p && p.type !== "p" && p.type !== "k") piezas++; }
  for (let f = 0; f < 8; f++) for (let c = 0; c < 8; c++) {
    const p = t[f][c];
    if (!p) continue;
    const i = (p.color === "w" ? f : 7 - f) * 8 + c;
    const pos = p.type === "p" ? PEON[i] : p.type === "k" ? (piezas > 5 ? (i >= 56 ? 20 - centro(i) : -30) : centro(i)) : p.type === "r" ? (i < 16 && i > 7 ? 15 : 0) : p.type === "q" ? centro(i) / 3 : centro(i) * 1.5;
    s += (p.color === "w" ? 1 : -1) * (VALOR[p.type] + pos);
  }
  return j.turn() === "w" ? s : -s;
}
const orden = (m: Move[]) => m.sort((a, b) => peso(b) - peso(a));
const peso = (m: Move) => (m.captured ? 10 * VALOR[m.captured] - VALOR[m.piece] + 1000 : 0) + (m.promotion ? 900 : 0);

let limite = 0;
class Tiempo extends Error {}
function buscar(j: Chess, d: number, a: number, b: number, ply: number): number {
  if (Date.now() > limite) throw new Tiempo();
  if (d <= 0) {
    const e = evaluar(j);
    if (e >= b || d <= -4) return e;
    a = Math.max(a, e);
    for (const m of orden(j.moves({ verbose: true }).filter((x) => x.captured || x.promotion))) {
      j.move(m); const v = -buscar(j, d - 1, -b, -a, ply + 1); j.undo();
      if (v >= b) return v;
      a = Math.max(a, v);
    }
    return a;
  }
  const ms = j.moves({ verbose: true });
  if (!ms.length) return j.inCheck() ? -100000 + ply : 0;
  if (j.isInsufficientMaterial() || j.isThreefoldRepetition()) return 0;
  for (const m of orden(ms)) {
    j.move(m);
    let v: number;
    try { v = -buscar(j, d - 1, -b, -a, ply + 1); } finally { j.undo(); }
    if (v >= b) return v;
    a = Math.max(a, v);
  }
  return a;
}

export function elegir(fen: string, nivel: "facil" | "medio" | "dificil"): { from: string; to: string; promotion?: string } | null {
  const j = new Chess(fen);
  const ms = orden(j.moves({ verbose: true }));
  if (!ms.length) return null;
  const ruido = nivel === "facil" ? 160 : nivel === "medio" ? 30 : 6;
  const prof = nivel === "facil" ? 1 : nivel === "medio" ? 2 : 4;
  limite = Date.now() + (nivel === "dificil" ? 2500 : 1500);
  let mejor = ms[0];
  for (let d = 1; d <= prof; d++) {
    let top = -Infinity, m1 = mejor;
    try {
      for (const m of [mejor, ...ms.filter((x) => x !== mejor)]) {
        const k = new Chess(fen);
        k.move(m);
        const v = -buscar(k, d - 1, -1e9, nivel === "dificil" ? -top + 12 : 1e9, 1) + Math.random() * ruido;
        if (v > top) { top = v; m1 = m; }
      }
      mejor = m1;
    } catch (e) {
      if (!(e instanceof Tiempo)) throw e;
      break;
    }
  }
  return { from: mejor.from, to: mejor.to, promotion: mejor.promotion };
}

if (typeof self !== "undefined" && typeof (self as { postMessage?: unknown }).postMessage === "function") {
  self.onmessage = (e: MessageEvent) => self.postMessage({ id: e.data.id, jugada: elegir(e.data.fen, e.data.nivel) });
}
