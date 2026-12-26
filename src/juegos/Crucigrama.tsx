"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { PISTAS } from "@/data/pistas";
import { azar, barajar, guardar, leer, marcarHecho, numeroDeDia, sinTildes } from "@/lib/diario";
import { Boton, Compartir, SoloNavegador, reloj, useReloj } from "./ui";

export type Entrada = { palabra: string; pista: string; x: number; y: number; vertical: boolean; num: number };
const LADO = 9;

function intento(r: () => number): Omit<Entrada, "num">[] {
  const g: Record<string, string> = {};
  const L = barajar(PISTAS, r).filter(([p]) => p.length <= LADO);
  const puestas: Omit<Entrada, "num">[] = [];
  const cabe = (w: string, x: number, y: number, v: boolean): number => {
    const dx = v ? 0 : 1, dy = v ? 1 : 0;
    if (x < 0 || y < 0 || x + dx * (w.length - 1) >= LADO || y + dy * (w.length - 1) >= LADO) return -1;
    if (g[`${x - dx},${y - dy}`] || g[`${x + dx * w.length},${y + dy * w.length}`]) return -1;
    let cruces = 0;
    for (let i = 0; i < w.length; i++) {
      const cx = x + dx * i, cy = y + dy * i, a = g[`${cx},${cy}`];
      if (a) { if (a !== w[i]) return -1; cruces++; }
      else if (g[`${cx + dy},${cy + dx}`] || g[`${cx - dy},${cy - dx}`]) return -1;
    }
    return cruces;
  };
  const poner = (p: string, pista: string, x: number, y: number, v: boolean) => {
    [...sinTildes(p)].forEach((c, i) => { g[`${x + (v ? 0 : i)},${y + (v ? i : 0)}`] = c; });
    puestas.push({ palabra: p, pista, x, y, vertical: v });
  };
  const larga = L.find(([p]) => p.length >= 6)!;
  poner(larga[0], larga[1], Math.floor((LADO - larga[0].length) / 2), 4, false);
  for (let vuelta = 0; vuelta < 2; vuelta++) for (const [p, d] of L) {
    if (puestas.length >= 11) break;
    if (puestas.some((q) => q.palabra === p)) continue;
    const w = sinTildes(p);
    let mejor: [number, number, number, boolean] | null = null;
    for (const v of [true, false]) for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
      const c = cabe(w, x, y, v);
      if (c > 0 && c < w.length && (!mejor || c > mejor[0])) mejor = [c, x, y, v];
    }
    if (mejor) poner(p, d, mejor[1], mejor[2], mejor[3]);
  }
  return puestas;
}

/** Prueba 40 repartos con la semilla del día y se queda con el que más palabras cruza. */
export function generarCrucigrama(semilla: number): Entrada[] {
  const r = azar(semilla);
  let mejor: Omit<Entrada, "num">[] = [];
  for (let k = 0; k < 40 && mejor.length < 11; k++) { const e = intento(r); if (e.length > mejor.length) mejor = e; }
  const inicios = [...new Set(mejor.map((e) => e.y * LADO + e.x))].sort((a, b) => a - b);
  return mejor.map((e) => ({ ...e, num: inicios.indexOf(e.y * LADO + e.x) + 1 })).sort((a, b) => a.num - b.num);
}
const celdas = (e: Entrada) => Array.from({ length: e.palabra.length }, (_, i) => (e.y + (e.vertical ? i : 0)) * LADO + e.x + (e.vertical ? 0 : i));

function Juego() {
  const [dia] = useState(numeroDeDia);
  const [semilla, setSemilla] = useState(dia);
  const E = useMemo(() => generarCrucigrama(semilla), [semilla]);
  const sol = useMemo(() => { const m: Record<number, string> = {}; E.forEach((e) => celdas(e).forEach((c, i) => { m[c] = sinTildes(e.palabra)[i]; })); return m; }, [E]);
  const [letras, setLetras] = useState<Record<number, string>>(() => { const g = leer<{ s: number; l: Record<number, string> }>("vl_cruci", { s: 0, l: {} }); return g.s === dia ? g.l : {}; });
  const [act, setAct] = useState(0);
  const [cel, setCel] = useState(() => celdas(E[0])[0]);
  const [ver, setVer] = useState(false);
  const campo = useRef<HTMLInputElement>(null);
  const fin = Object.entries(sol).every(([c, l]) => letras[+c] === l);
  const s = useReloj(!fin, semilla);
  const llena = Object.keys(sol).every((c) => letras[+c]);
  const actual = E[Math.min(act, E.length - 1)];

  useEffect(() => { if (semilla === dia) { guardar("vl_cruci", { s: dia, l: letras }); if (fin) marcarHecho("crucigrama"); } }, [letras, fin, semilla, dia]);

  const elegir = (i: number, c = celdas(E[i])[0]) => { setAct(i); setCel(c); campo.current?.focus({ preventScroll: true }); };
  const tocar = (c: number) => {
    const op = E.map((e, i) => (celdas(e).includes(c) ? i : -1)).filter((i) => i >= 0);
    elegir(c === cel && op.length > 1 ? op.find((i) => i !== act)! : op.includes(act) ? act : op[0], c);
  };
  const escribir = (t: string) => {
    const l = sinTildes(t).replace(/[^a-zñ]/g, "").slice(-1);
    if (!l || fin) return;
    setLetras((x) => ({ ...x, [cel]: l })); setVer(false);
    const cs = celdas(actual), k = cs.indexOf(cel);
    if (k < cs.length - 1) setCel(cs[k + 1]);
  };
  const borrar = () => {
    const cs = celdas(actual), k = cs.indexOf(cel), d = letras[cel] ? cel : cs[Math.max(0, k - 1)];
    setLetras((x) => { const n = { ...x }; delete n[d]; return n; }); setCel(d);
  };
  const activas = new Set(celdas(actual));
  const lista = (v: boolean) => (
    <div>
      <h2 className="titulo mb-1 text-lg">{v ? "Verticales" : "Horizontales"}</h2>
      <ol className="space-y-0.5">
        {E.map((e, i) => e.vertical === v && (
          <li key={i}><button type="button" onClick={() => elegir(i)} className={`w-full rounded px-2 py-1.5 text-left ${i === act ? "bg-yema" : "hover:bg-white"} ${celdas(e).every((c) => letras[c] === sol[c]) ? "text-tinta/60 line-through" : ""}`}><b>{e.num}</b> {e.pista} ({e.palabra.length})</button></li>
        ))}
      </ol>
    </div>
  );
  return (
    <div>
      <p className="mb-3 text-center font-semibold tabular-nums" role="status">{fin ? `Crucigrama resuelto en ${reloj(s)}` : llena ? "Hay alguna letra que no es" : reloj(s)}</p>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,26rem)_1fr]">
        <div>
          <div className="relative mx-auto grid max-w-[26rem] grid-cols-9 gap-[2px] bg-tinta p-[2px]">
            <input ref={campo} value="" onChange={(e) => escribir(e.target.value)} aria-label={`${actual.num} ${actual.vertical ? "vertical" : "horizontal"}: ${actual.pista}`} autoComplete="off" autoCapitalize="none" spellCheck={false}
              onKeyDown={(e) => {
                if (e.key === "Backspace") { e.preventDefault(); borrar(); }
                const d = { ArrowUp: -LADO, ArrowDown: LADO, ArrowLeft: -1, ArrowRight: 1 }[e.key];
                if (d) { e.preventDefault(); if (sol[cel + d] && (Math.abs(d) === LADO || ((cel / LADO) | 0) === (((cel + d) / LADO) | 0))) tocar(cel + d); }
              }}
              className="pointer-events-none absolute h-8 w-8 opacity-0" style={{ left: `${(cel % LADO) * 11.1}%`, top: `${((cel / LADO) | 0) * 11.1}%`, fontSize: 16 }} />
            {Array.from({ length: LADO * LADO }, (_, c) => {
              if (!sol[c]) return <span key={c} className="aspect-square bg-tinta" />;
              const n = E.find((e) => e.y * LADO + e.x === c)?.num;
              return (
                <button key={c} type="button" onClick={() => tocar(c)} aria-label={`Fila ${((c / LADO) | 0) + 1}, columna ${(c % LADO) + 1}: ${letras[c] ?? "vacía"}`} className={`relative grid aspect-square place-items-center text-lg font-bold uppercase sm:text-2xl ${c === cel && !fin ? "bg-yema" : activas.has(c) && !fin ? "bg-yema/35" : "bg-white"} ${ver && letras[c] && letras[c] !== sol[c] ? "text-rojo underline" : ""}`}>
                  {n && <span className="absolute left-0.5 top-0 text-[.6rem] font-semibold leading-tight sm:text-xs">{n}</span>}{letras[c]}
                </button>
              );
            })}
          </div>
          <p className="mt-3 text-center text-lg font-semibold lg:hidden">{actual.num}. {actual.pista}</p>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {fin ? <Compartir texto={`Crucigrama ${semilla === dia ? `del día ${dia}` : ""} resuelto en ${reloj(s)}`} ruta="/juegos/crucigrama" /> : <>
              <Boton onClick={() => setVer(true)}>Revisar</Boton>
              <Boton onClick={() => setLetras((x) => ({ ...x, [cel]: sol[cel] }))}>Destapar letra</Boton></>}
            <Boton onClick={() => { const n = 1000 + Math.floor(Math.random() * 1e7); setSemilla(n); setLetras({}); setVer(false); setAct(0); setCel(celdas(generarCrucigrama(n)[0])[0]); }}>Otro crucigrama</Boton>
          </div>
        </div>
        <div className="grid content-start gap-5 sm:grid-cols-2">{lista(false)}{lista(true)}</div>
      </div>
    </div>
  );
}
export default function Crucigrama() {
  return <SoloNavegador alto={620}>{() => <Juego />}</SoloNavegador>;
}
