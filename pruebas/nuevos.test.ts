import { azar } from "@/lib/diario";
import * as M from "@/motor/mahjong"; import * as D from "@/motor/damas"; import * as O from "@/motor/domino"; import * as B from "@/motor/bingo";
let mal = 0; const ver = (ok: boolean, t: string) => { if (!ok) mal++; console.log(ok ? "ok   " : "FALLA", t); };
// Mahjong
for (const [t, n] of [["pequeno", 72], ["mediano", 112], ["tortuga", 144]] as const) {
  const L = M.TABLEROS[t]; let bien = L.length === n && new Set(L.map((l) => `${l.x},${l.y},${l.z}`)).size === n, gana = 0, mez = 0, sin = 0;
  for (let s = 1; s <= 40; s++) {
    const c = M.nuevo(t, azar(s)), k: Record<number, number> = {}; c.forEach((x) => { k[x] = (k[x] ?? 0) + 1; }); if (c.some((x) => x < 0) || Object.values(k).some((x) => x % 2 || x > 4)) bien = false;
    let v = L.map(() => true), cara = c; const r = azar(s + 999);
    for (;;) { const p = M.pareja(L, v, cara); if (p) { v = v.map((x, i) => x && !p.includes(i)); continue; } if (!v.some(Boolean)) { gana++; break; } const z = M.mezclar(L, v, cara, r); if (!z) { sin++; break; } mez++; cara = z; }
  }
  ver(bien, `mahjong ${t}: ${n} fichas en parejas; jugando a lo primero que sale: ${gana}/40 acabadas, ${mez} mezclas, ${sin} sin salida`);
}
// Damas: las primeras jugadas coinciden con las cifras conocidas del juego en 8×8
const perft = (t: D.Tablero, l: number, d: number): number => d ? D.jugadas(t, l).reduce((s, m) => s + perft(D.aplicar(t, m), -l, d - 1), 0) : 1;
const pf = [1, 2, 3, 4].map((d) => perft(D.inicial(), 1, d)); ver(pf.join() === "7,49,302,1469", "damas: jugadas desde el inicio " + pf);
const pos = (o: Record<number, number>) => { const t = Array(64).fill(0); for (const k in o) t[+k] = o[k]; return t; };
let ms = D.jugadas(pos({ 45: 1, 36: -1, 18: -1, 63: 1, 54: 0 }), 1); ver(ms.length === 1 && ms[0].come.length === 2 && ms[0].pasos.join() === "27,9", "damas: comer dos seguidas es obligatorio");
ms = D.jugadas(pos({ 63: 2, 36: -1 }), 1); ver(ms.length === 4 && ms.every((m) => m.come[0] === 36), "damas: la dama come a distancia y elige dónde caer");
ms = D.jugadas(pos({ 27: 1, 36: -1 }), 1); ver(ms.every((m) => !m.come.length), "damas: el peón no come hacia atrás");
ver(D.aplicar(pos({ 9: 1 }), { de: 9, pasos: [0], come: [] })[0] === 2, "damas: corona");
let g = 0, tab = 0, jug = 0; const t0 = Date.now();
for (let p = 0; p < 8; p++) { let t = D.inicial(), l = 1, q = 0; const yo = p % 2 ? 1 : -1; for (;;) { const m = l === yo ? D.elegir(t, l, "medio", 60) : D.elegir(t, l, "facil", 60); if (!m) { if (l !== yo) g++; break; } q = m.come.length || Math.abs(t[m.de]) === 1 ? 0 : q + 1; t = D.aplicar(t, m); jug++; l = -l; if (q > 40) { tab++; break; } } }
ver(g >= 6, `damas: nivel medio contra fácil, 8 partidas: gana ${g}, tablas ${tab} (${jug} jugadas, ${Date.now() - t0} ms)`);
// Dominó
let ok = true, cie = 0, tot = 0, v2 = 0, choca = 0, ancho = 0;
for (let s = 1; s <= 1500; s++) for (const n of [2, 4] as const) {
  const r = azar(s * 7 + n); let m = O.repartir(n, null, r), k = 0;
  while (!m.fin && k++ < 300) {
    const o = O.opciones(m); if (n === 2 && m.turno === 1 && o.length) { const x = o[Math.floor(r() * o.length)]; m = O.poner(m, x.i, x.lado); }
    else { const x = O.pensar(m, r); m = x ? O.poner(m, x.i, x.lado) : m.monton.length ? O.robar(m) : O.pasar(m); }
    const c = m.manos.flat().length + m.monton.length + m.izq.length + m.der.length + (m.salida ? 1 : 0); if (c !== 28) ok = false;
    for (const x of ["izq", "der"] as const) { let e = m.salida?.[x === "izq" ? 0 : 1]; for (const f of m[x]) { if (f.dentro !== e) ok = false; e = f.fuera; } }
  }
  if (!m.fin) ok = false; else { if (m.fin.cierre) cie++; if (n === 2) { tot++; if (m.fin.gana === 0) v2++; } }
  const T = O.trazar(m), caja = T.map((c) => [c.x, c.y, c.x + (c.pie ? 1 : 2), c.y + (c.pie ? 2 : 1)]);
  for (let i = 0; i < caja.length; i++) { ancho = Math.max(ancho, Math.abs(caja[i][0]), Math.abs(caja[i][2])); for (let j = 0; j < i; j++) { const a = caja[i], b = caja[j]; if (a[0] < b[2] - 0.01 && b[0] < a[2] - 0.01 && a[1] < b[3] - 0.01 && b[1] < a[3] - 0.01) choca++; } }
}
ver(ok, `dominó: 3000 manos, siempre 28 fichas y la cadena casa; ${cie} cierres; contra jugar al azar gana ${Math.round(v2 / tot * 100)} %`);
ver(choca === 0, `dominó: fichas que se pisan en el dibujo ${choca}; medio ancho máximo ${ancho}`);
// Bingo
ok = true; for (let i = 1; i <= 20000; i++) { const c = B.carton("90", i); if (c.some((f) => f.filter((x) => x !== null).length !== 5)) ok = false; for (let k = 0; k < 9; k++) { const q = c.map((f) => f[k]).filter((x): x is number => x !== null); if (!q.length || q.some((x) => x < (k ? k * 10 : 1) || x > (k === 8 ? 90 : k * 10 + 9)) || q.some((x, a) => a && x <= q[a - 1])) ok = false; } const d = B.carton("75", i); if (new Set(d.flat()).size !== 25 || d.some((f) => f.some((x, k) => x !== null && (x < k * 15 + 1 || x > k * 15 + 15)))) ok = false; }
ver(ok, "bingo: 40.000 cartones válidos"); ver(JSON.stringify(B.carton("90", 77)) === JSON.stringify(B.carton("90", 77)), "bingo: mismo número, mismo cartón");
const c9 = B.carton("90", 5); ver(B.premio("90", c9, (n) => c9[1].includes(n)).lineas === 1 && B.premio("90", c9, () => true).bingo, "bingo: detecta línea y bingo");
console.log(mal ? `${mal} FALLOS` : "TODO OK"); process.exit(mal ? 1 : 0);
