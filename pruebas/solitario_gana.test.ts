// Un jugador torpe pero legal tiene que ganar alguna partida: demuestra que se puede llegar al final con las reglas del juego.
import { mover, repartir, type Mesa } from "@/juegos/Solitario";
let gana = 0; const N = 400;
for (let s = 0; s < N; s++) {
  let m: Mesa = repartir(s), quieto = 0;
  for (let k = 0; k < 2000 && quieto < 60; k++) {
    let n: Mesa | null = null;
    const o = [{ zona: "descarte" as const, i: 0, j: 0 }, ...m.pilas.flatMap((p, i) => [{ zona: "pila" as const, i, j: p.length - 1 }])];
    for (const d of o) for (let i = 0; i < 4 && !n; i++) n = mover(m, d, { zona: "base", i });
    if (!n) for (let i = 0; i < 7 && !n; i++) { const j = m.pilas[i].findIndex((c) => c.vista); if (j > 0 || (j === 0 && m.pilas[i][0].valor !== 13)) for (let t = 0; t < 7 && !n; t++) n = mover(m, { zona: "pila", i, j }, { zona: "pila", i: t }); }
    if (!n) for (let t = 0; t < 7 && !n; t++) n = mover(m, { zona: "descarte", i: 0, j: 0 }, { zona: "pila", i: t });
    if (n) { m = n; quieto = 0; continue; }
    quieto++;
    m = m.mazo.length ? { ...m, mazo: m.mazo.slice(0, -1), descarte: [...m.descarte, { ...m.mazo[m.mazo.length - 1], vista: true }] } : { ...m, mazo: [...m.descarte].reverse().map((c) => ({ ...c, vista: false })), descarte: [] };
  }
  if (m.bases.every((b) => b.length === 13)) gana++;
}
console.log(`gana ${gana} de ${N}`); if (gana < 10) process.exit(1);
