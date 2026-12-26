// Pruebas de la lógica de los juegos: npx tsx pruebas/juegos.test.ts
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { Chess } from "chess.js";
import { GRUPOS } from "@/data/grupos";
import { PISTAS } from "@/data/pistas";
import { PALABRAS5 } from "@/data/palabras5";
import { TEMAS_SOPA } from "@/data/sopas";
import { NUEVOS, VARIANTES } from "@/data/catalogo";
import { PAGINAS } from "@/data/juegos-nuevos";
import { modulo, numeroDeDia, racha, sinTildes } from "@/lib/diario";
import { elegir } from "@/juegos/ajedrez.worker";
import { SECRETAS } from "@/juegos/CalienteFrio";
import { mandala } from "@/juegos/Colorear";
import { generarCrucigrama } from "@/juegos/Crucigrama";
import { puntuar } from "@/juegos/PalabraDelDia";
import { predecir, type Ronda } from "@/juegos/PiedraPapel";
import { mover, repartir } from "@/juegos/Solitario";
import { generarSopa } from "@/juegos/SopaDeLetras";
import { generar, resolver } from "@/juegos/Sudoku";

const p = (n: string, f: () => void) => { const t = Date.now(); f(); console.log("ok", n, `${Date.now() - t} ms`); };
p("palabra del día", () => {
  assert.deepEqual(puntuar("perro", "torre"), ["no", "casi", "bien", "bien", "casi"]);
  assert.deepEqual(puntuar("aaaaa", "playa"), ["no", "no", "bien", "no", "bien"]);
  const c = new Set(readFileSync("public/ia/cinco.txt", "utf8").split("\n"));
  PALABRAS5.forEach((w) => assert.ok(c.has(sinTildes(w)) && sinTildes(w).length === 5, w));
});
p("racha", () => {
  assert.equal(racha({ "5": ["a"], "6": ["a"], "7": ["a"] }, 7), 3);
  assert.equal(racha({ "5": ["a"], "6": ["a"] }, 7), 2);
  assert.equal(racha({ "5": ["a"] }, 7), 0);
  assert.equal(numeroDeDia(new Date(2026, 11, 26, 23, 59)), 1);
  assert.equal(numeroDeDia(new Date(2026, 11, 27, 0, 0)), 2);
});
p("sudoku: solución única en 60 tableros", () => {
  for (const n of ["facil", "medio", "dificil", "experto"] as const) {
    let pistas = 0;
    for (let s = 1; s <= 15; s++) { const g = generar(s, n), r = resolver(g.pistas); assert.equal(r.n, 1); assert.deepEqual(r.sol, g.solucion); pistas += g.pistas.filter(Boolean).length; }
    console.log("  ", n, "media de pistas", pistas / 15);
  }
});
p("sopas", () => TEMAS_SOPA.forEach((t) => { for (let s = 1; s < 25; s++) { const g = generarSopa(t.palabras, s); assert.equal(g.puestas.length, 10); g.puestas.forEach((x) => assert.equal(x.celdas.map((c) => g.letras[c]).join(""), sinTildes(x.palabra).replace(/[^a-zñ]/g, ""))); } }));
p("crucigramas: 400 días", () => {
  let min = 99;
  for (let s = 1; s <= 400; s++) {
    const E = generarCrucigrama(s), g: Record<string, string> = {}; min = Math.min(min, E.length);
    E.forEach((e) => [...sinTildes(e.palabra)].forEach((l, i) => { const k = `${e.x + (e.vertical ? 0 : i)},${e.y + (e.vertical ? i : 0)}`; assert.ok(!g[k] || g[k] === l); g[k] = l; }));
    // toda secuencia de 2+ letras seguidas tiene que ser una palabra puesta
    for (const v of [false, true]) for (let a = 0; a < 9; a++) { let w = ""; for (let b = 0; b <= 9; b++) { const l = g[v ? `${a},${b}` : `${b},${a}`]; if (l) w += l; else { if (w.length > 1) assert.ok(E.some((e) => e.vertical === v && sinTildes(e.palabra) === w), w); w = ""; } } }
  }
  console.log("   mínimo de palabras", min, "de", PISTAS.length); assert.ok(min >= 8);
});
p("grupos", () => GRUPOS.forEach((t) => { assert.equal(t.length, 4); assert.equal(new Set(t.flatMap((g) => g.palabras)).size, 16, t[0].tema); }));
p("solitario: 300 partidas al azar conservan las 52 cartas", () => {
  for (let s = 0; s < 300; s++) {
    let m = repartir(s);
    for (let k = 0; k < 120; k++) {
      const z = (["pila", "descarte", "base"] as const)[k % 3], i = (k * 7 + s) % (z === "base" ? 4 : 7);
      const j = z === "pila" ? Math.floor((k * 31 % 7) / 7 * m.pilas[i].length) : 0;
      m = mover(m, { zona: z, i, j }, k % 2 ? { zona: "pila", i: (k * 5 + s) % 7 } : { zona: "base", i: k % 4 }) ?? m;
      if (k % 5 === 0 && m.mazo.length) m = { ...m, mazo: m.mazo.slice(0, -1), descarte: [...m.descarte, { ...m.mazo[m.mazo.length - 1], vista: true }] };
    }
    const t = [...m.mazo, ...m.descarte, ...m.pilas.flat(), ...m.bases.flat()];
    assert.equal(new Set(t.map((c) => c.id)).size, 52); assert.equal(t.length, 52);
    m.pilas.forEach((q) => assert.ok(!q.length || q[q.length - 1].vista));
  }
});
p("piedra, papel o tijera: gana a quien repite", () => {
  const juega = (f: (k: number, h: Ronda[]) => number) => { const h: Ronda[] = []; let v = 0; for (let k = 0; k < 200; k++) { const q = predecir(h), ia = (q.jugada + 1) % 3, yo = f(k, h); if ((yo - ia + 3) % 3 === 2) v++; h.push([yo, ia]); } return v; };
  assert.ok(juega(() => 0) > 190); assert.ok(juega((k) => k % 3) > 150); const az = juega(() => Math.floor(Math.random() * 3)); console.log("   contra azar gana", az, "de 200"); assert.ok(az < 95);
});
p("ajedrez: mate en uno, come la dama y siempre legal", () => {
  assert.equal(elegir("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", "medio")!.to, "a8");
  assert.equal(elegir("4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1", "dificil")!.to, "d5");
  const c = new Chess(); for (let k = 0; k < 24 && !c.isGameOver(); k++) c.move(elegir(c.fen(), k % 2 ? "medio" : "facil")!);
});
p("caliente o frío", () => {
  const v: string[] = JSON.parse(readFileSync("public/ia/vocab.json", "utf8")), vistas = new Set<string>();
  for (let n = 0; n < SECRETAS; n++) { const b = readFileSync(`public/ia/s/${n}.bin`), d = new Uint16Array(b.buffer, b.byteOffset, b.length / 2); assert.equal(d.length, v.length); vistas.add(v[d.indexOf(1)]); }
  assert.equal(vistas.size, SECRETAS); assert.ok(!existsSync(`public/ia/s/${SECRETAS}.bin`));
  assert.equal(new Set(Array.from({ length: SECRETAS }, (_, n) => modulo(n * 59, SECRETAS))).size, SECRETAS);
});
p("mandalas y páginas", () => {
  for (let s = 0; s < 50; s++) mandala(s).forEach((f) => assert.ok(!/NaN|Infinity/.test(f.d)));
  assert.deepEqual(new Set([...NUEVOS.map((f) => f.href), ...VARIANTES]), new Set(Object.values(PAGINAS).map((x) => x.ruta)));
});
