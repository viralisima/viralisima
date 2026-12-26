import * as S from "@/motor/salto"; import * as K from "@/motor/gato"; import { azar } from "@/lib/diario";
let mal = 0; const ver = (ok: boolean, t: string) => { if (!ok) mal++; console.log(ok ? "ok   " : "FALLA", t); };
for (const k of S.TRAMOS) { const r = S.resolver(S.suelto(k), 2); if (!r.ok) ver(false, `tramo ${k} imposible, se para en ${r.x.toFixed(1)} (empieza en 12)`); }
for (const n of S.NIVELES) { const r = S.resolver(n); ver(r.ok, `salto ${n.nombre}: ${n.ancho} bloques, ${Math.round(n.ancho / S.V)} s, llega a ${Math.round(r.x)}, ${r.pulsa.filter(Boolean).length} saltos`); let q = S.salida(); while (!q.fin && !q.muerto) q = S.paso(n, q, false); ver(q.muerto, "  y sin saltar se pierde"); }
let inf = 0; for (let s = 1; s <= 12; s++) { const n = S.infinito(s), r = S.resolver(n); if (r.ok) inf++; else console.log("   sin fin", s, "se atasca en", Math.round(r.x), n.cortes.filter((c) => c <= r.x + 2).length); } ver(inf === 12, `salto sin fin: ${inf}/12 se pueden pasar enteros`);
let con = true, call = 0, dosdos = 0;
for (let s = 1; s <= 500; s++) { const m = K.laberinto(s), l = m.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0), v = new Set([l[0]]), p = [l[0]]; const vec = (i: number) => { const x = i % K.W, y = (i / K.W) | 0; return [K.I(x + 1, y), K.I(x - 1, y), ...(y ? [i - K.W] : []), ...(y < K.H - 1 ? [i + K.W] : [])].filter((k) => !m[k]); }; while (p.length) for (const k of vec(p.pop()!)) if (!v.has(k)) { v.add(k); p.push(k); } if (v.size !== l.length) con = false; call += l.filter((i) => vec(i).length < 2).length; for (const i of l) if (!m[i + 1] && !m[i + K.W] && !m[i + K.W + 1] && i % K.W < K.W - 1) dosdos++; }
ver(con && !call && !dosdos, `gato: 500 laberintos conectados, callejones ${call}, plazas ${dosdos}`);
// Jugador automático: a cada casilla prueba las direcciones posibles simulando tres segundos y se queda con la mejor
const D = [[1, 0], [0, 1], [-1, 0], [0, -1]], op = (d: number) => (d + 2) % 4;
const salidas = (j: K.Juego, x: number, y: number) => [0, 1, 2, 3].filter((d) => y + D[d][1] >= 0 && y + D[d][1] < K.H && !j.muro[K.I(x + D[d][0], y + D[d][1])]);
// La casilla donde se aplicará el próximo giro
const sig = (g: K.Juego["gato"]): [number, number] => (g.quieto ? [g.x, g.y] : [(g.x + D[g.d][0] + K.W) % K.W, g.y + D[g.d][1]]);
function hacia(j: K.Juego): K.Dir { // croqueta más cercana por pasillos
  const g = j.gato, [sx, sy] = sig(g), ini = K.I(sx, sy), de = new Map<number, number>([[ini, -1]]), c = [ini];
  for (let h = 0; h < c.length; h++) { const x = c[h] % K.W, y = (c[h] / K.W) | 0; if (j.cosa[c[h]] && h) return de.get(c[h]) as K.Dir; for (const d of salidas(j, x, y)) { const k = K.I(x + D[d][0], y + D[d][1]); if (!de.has(k)) { de.set(k, h ? de.get(c[h])! : d); c.push(k); } } }
  return g.d;
}
function prever(j: K.Juego, d: K.Dir, r: () => number): number {
  const c: K.Juego = { ...j, cosa: [...j.cosa], gato: { ...j.gato, quiere: d }, robots: j.robots.map((q) => ({ ...q })), r }; let tile = -1;
  for (let k = 0; k < 90; k++) { K.avanzar(c, 1 / 30); if (c.estado === "pillado" || c.estado === "fin") return -5000 + k * 20 + (c.puntos - j.puntos) * 0.1; if (c.estado === "pasa") return 9999; const t2 = K.I(c.gato.x, c.gato.y); if (t2 !== tile && k > 3) { tile = t2; c.gato.quiere = hacia(c); } }
  return c.puntos - j.puntos;
}
let pasan = 0, puntos = 0, niv = 0; const N = 12;
for (let s = 1; s <= N; s++) {
  const j = K.empezar(1, 0, 3, s * 31), r = azar(s + 77); let t = 0, tile = -1;
  while (j.nivel < 4 && j.estado !== "fin" && t < 500) {
    const k = K.I(j.gato.x, j.gato.y);
    if (j.estado === "juega" && (k !== tile || j.gato.quieto)) { tile = k; let top = -Infinity, m = j.gato.quiere; const pref = hacia(j); const [sx, sy] = sig(j.gato); for (const d of salidas(j, sx, sy) as K.Dir[]) { const v = Math.min(prever(j, d, r), prever(j, d, r)) + (d === pref ? 15 : 0) - (d === op(j.gato.d) ? 5 : 0); if (v > top) { top = v; m = d; } } j.gato.quiere = m; }
    K.avanzar(j, 1 / 60); t += 1 / 60;
  }
  if (j.nivel > 1) pasan++; puntos += j.puntos; niv += j.nivel;
}
ver(pasan >= N * 0.7, `gato: un jugador que prevé 3 s pasa el nivel 1 en ${pasan} de ${N} partidas; nivel medio ${(niv / N).toFixed(1)} (tope 4), ${Math.round(puntos / N)} puntos`);
console.log(mal ? `${mal} FALLOS` : "TODO OK"); process.exit(mal ? 1 : 0);
