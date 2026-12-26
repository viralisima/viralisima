// Comecocos (antes «El gato glotón»): laberintos simétricos generados con semilla, croquetas y robots aspiradores.
import { azar } from "@/lib/diario";
export const W = 19, H = 21;
export type Dir = 0 | 1 | 2 | 3; // derecha, abajo, izquierda, arriba
const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];
export type Ser = { x: number; y: number; d: Dir; p: number; quieto: boolean };
export type Robot = Ser & { tipo: number; estado: "normal" | "huye" | "apagado"; espera: number };
export type Juego = {
  muro: boolean[]; cosa: number[]; // 0 nada, 1 croqueta, 2 ovillo
  gato: Ser & { quiere: Dir }; robots: Robot[]; quedan: number; puntos: number; vidas: number; nivel: number;
  ovillo: number; racha: number; reloj: number; pez: number; estado: "listo" | "juega" | "pillado" | "pasa" | "fin"; pausa: number; r: () => number; suceso: string;
};
export const I = (x: number, y: number) => y * W + ((x + W) % W);
const BX = 9, BY = 9; // base de los robots
/** Árbol al azar en la mitad izquierda, reflejado, y después se abren los callejones para que siempre haya dos salidas. */
export function laberinto(sem: number): boolean[] {
  const r = azar(sem), m = Array(W * H).fill(true) as boolean[], C = 5, F = 10; // celdas de la mitad: columnas 1,3,5,7,9
  const abre = (x: number, y: number) => { m[I(x, y)] = false; m[I(W - 1 - x, y)] = false; };
  const v = new Set<number>(), pila: [number, number][] = [[0, 0]]; v.add(0); abre(1, 1);
  while (pila.length) {
    const [c, f] = pila[pila.length - 1], o = [0, 1, 2, 3].filter((d) => { const a = c + DX[d], b = f + DY[d]; return a >= 0 && a < C && b >= 0 && b < F && !v.has(b * C + a); });
    if (!o.length) { pila.pop(); continue; }
    const d = o[Math.floor(r() * o.length)], a = c + DX[d], b = f + DY[d];
    v.add(b * C + a); abre(c * 2 + 1 + DX[d], f * 2 + 1 + DY[d]); abre(a * 2 + 1, b * 2 + 1); pila.push([a, b]);
  }
  for (let f = 0; f < F; f++) for (let c = 0; c < C; c++) {
    const x = c * 2 + 1, y = f * 2 + 1;
    for (;;) {
      const cerr = [0, 1, 2, 3].filter((d) => m[I(x + DX[d], y + DY[d])]), dentro = cerr.filter((d) => { const a = x + DX[d], b = y + DY[d]; return a > 0 && a < W - 1 && b > 0 && b < H - 1; });
      if (cerr.length < 3 && !(cerr.length === 2 && dentro.length && r() < 0.45)) break;
      const d = dentro[Math.floor(r() * dentro.length)]; abre(x + DX[d], y + DY[d]);
    }
  }
  abre(0, 9); abre(0, 13); // dos gateras que comunican los lados
  return m;
}
export function empezar(nivel = 1, puntos = 0, vidas = 3, sem = Math.floor(Math.random() * 1e6)): Juego {
  const muro = laberinto(sem), cosa: number[] = muro.map((m) => (m ? 0 : 1));
  for (const [x, y] of [[1, 3], [17, 3], [1, 17], [17, 17]]) cosa[I(x, y)] = 2;
  cosa[I(BX, BY)] = 0; cosa[I(BX, 15)] = 0;
  const j: Juego = { muro, cosa, gato: null!, robots: [], quedan: cosa.filter(Boolean).length, puntos, vidas, nivel, ovillo: 0, racha: 0, reloj: 0, pez: 0, estado: "listo", pausa: 1.6, r: azar(sem + 5), suceso: "" };
  colocar(j); return j;
}
function colocar(j: Juego) {
  j.gato = { x: BX, y: 15, d: 2, quiere: 2, p: 0, quieto: true };
  j.robots = (j.nivel === 1 ? [0, 1, 3] : [0, 1, 2, 3]).map((t) => ({ x: BX, y: BY, d: (t % 2 ? 0 : 2) as Dir, p: 0, quieto: true, tipo: t, estado: "normal", espera: 0.5 + t * 4 }));
  j.ovillo = 0; j.reloj = 0;
}
const libre = (j: Juego, x: number, y: number) => y >= 0 && y < H && !j.muro[I(x, y)];
export const posicion = (s: Ser): [number, number] => (s.quieto ? [s.x, s.y] : [s.x + DX[s.d] * s.p, s.y + DY[s.d] * s.p]);
const mod = (x: number) => (x + W) % W;
function elige(j: Juego, q: Robot): Dir {
  let o = ([0, 1, 2, 3] as Dir[]).filter((d) => d !== (q.d + 2) % 4 && libre(j, q.x + DX[d], q.y + DY[d]));
  if (!o.length) o = [((q.d + 2) % 4) as Dir];
  const g = j.gato;
  if (q.estado === "huye") { const lejos = (d: Dir) => Math.hypot(q.x + DX[d] - g.x, q.y + DY[d] - g.y); return j.r() < 0.35 ? o[Math.floor(j.r() * o.length)] : o.sort((a, b) => lejos(b) - lejos(a))[0]; }
  let tx = g.x, ty = g.y;
  const patrulla = j.reloj % 25 < Math.max(4, 12 - j.nivel * 2); // cada tanto se van a su rincón y dan un respiro
  if (q.estado === "apagado") { tx = BX; ty = BY; }
  else if (patrulla) { tx = q.tipo % 2 ? 17 : 1; ty = q.tipo < 2 ? 1 : 19; }
  else if (q.tipo === 1) { tx = g.x + DX[g.d] * 5; ty = g.y + DY[g.d] * 5; }
  else if (q.tipo === 2 && Math.hypot(q.x - g.x, q.y - g.y) < 5) { tx = 1; ty = 19; }
  else if (q.tipo === 3) { if (j.r() < 0.45) return o[Math.floor(j.r() * o.length)]; }
  return o.sort((a, b) => Math.hypot(q.x + DX[a] - tx, q.y + DY[a] - ty) - Math.hypot(q.x + DX[b] - tx, q.y + DY[b] - ty))[0];
}
/** Avanza el juego. Modifica `j` (se llama 60 veces por segundo) y deja en `suceso` lo último que ha pasado, para los sonidos. */
export function avanzar(j: Juego, dt: number) {
  j.suceso = "";
  if (j.pausa > 0) {
    j.pausa -= dt; if (j.pausa > 0) return;
    if (j.estado === "listo") j.estado = "juega";
    else if (j.estado === "pillado") { colocar(j); j.estado = "listo"; j.pausa = 1.2; }
    else if (j.estado === "pasa") Object.assign(j, empezar(j.nivel + 1, j.puntos, j.vidas, Math.floor(j.r() * 1e6)));
    return;
  }
  if (j.estado !== "juega") return;
  j.reloj += dt; j.ovillo = Math.max(0, j.ovillo - dt); j.pez = Math.max(0, j.pez - dt);
  if (!j.ovillo) { j.racha = 0; for (const q of j.robots) if (q.estado === "huye") q.estado = "normal"; }
  const g = j.gato, vg = Math.min(8.4, 6.6 + j.nivel * 0.25);
  if (!g.quieto && g.quiere === (g.d + 2) % 4) { g.x = mod(g.x + DX[g.d]); g.y += DY[g.d]; g.d = g.quiere; g.p = 1 - g.p; }
  if (g.quieto) { if (libre(j, g.x + DX[g.quiere], g.y + DY[g.quiere])) { g.d = g.quiere; g.quieto = false; g.p = 0; } }
  if (!g.quieto) {
    g.p += vg * dt;
    if (g.p >= 1) {
      g.p -= 1; g.x = mod(g.x + DX[g.d]); g.y += DY[g.d];
      const i = I(g.x, g.y);
      if (j.cosa[i]) {
        j.puntos += j.cosa[i] === 2 ? 50 : 10; j.suceso = j.cosa[i] === 2 ? "ovillo" : "come";
        if (j.cosa[i] === 2) { j.ovillo = Math.max(2.5, 9 - j.nivel * 0.6); j.racha = 0; for (const q of j.robots) if (q.estado === "normal") { q.estado = "huye"; } }
        j.cosa[i] = 0; j.quedan--;
        if (j.quedan === 70) j.pez = 9;
        if (!j.quedan) { j.estado = "pasa"; j.pausa = 1.8; j.suceso = "nivel"; return; }
      }
      if (j.pez > 0 && g.x === BX && g.y === 15) { j.pez = 0; j.puntos += 100 * j.nivel; j.suceso = "pez"; }
      if (libre(j, g.x + DX[g.quiere], g.y + DY[g.quiere])) g.d = g.quiere;
      if (!libre(j, g.x + DX[g.d], g.y + DY[g.d])) { g.quieto = true; g.p = 0; }
    }
  }
  const [gx, gy] = posicion(g);
  for (const q of j.robots) {
    if (q.espera > 0) { q.espera -= dt; continue; }
    if (q.quieto) { q.d = elige(j, q); q.quieto = false; q.p = 0; }
    q.p += dt * (q.estado === "apagado" ? 13 : q.estado === "huye" ? 3.8 : Math.min(8.2, 4.4 + j.nivel * 0.4));
    while (q.p >= 1) {
      q.p -= 1; q.x = mod(q.x + DX[q.d]); q.y += DY[q.d];
      if (q.estado === "apagado" && q.x === BX && q.y === BY) { q.estado = "normal"; q.espera = 1.5; q.quieto = true; q.p = 0; break; }
      q.d = elige(j, q);
    }
    const [x, y] = posicion(q);
    if (q.estado !== "apagado" && Math.hypot(x - gx, y - gy) < 0.62) {
      if (q.estado === "huye") { q.estado = "apagado"; j.racha++; j.puntos += 100 * 2 ** j.racha; j.suceso = "golpe"; }
      else { j.vidas--; j.estado = j.vidas ? "pillado" : "fin"; j.pausa = j.vidas ? 1.4 : 0; j.suceso = "pillado"; return; }
    }
  }
}
