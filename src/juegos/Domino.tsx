"use client";
import { useEffect, useState } from "react";
import { guardar, leer } from "@/lib/diario";
import { opciones, pasar, pensar, poner, repartir, robar, trazar, type Lado, type Mano } from "@/motor/domino";
import { Boton, Compartir, Selector, SoloNavegador } from "./ui";

const P: Record<number, [number, number][]> = { 0: [], 1: [[5, 5]], 2: [[2.6, 2.6], [7.4, 7.4]], 3: [[2.4, 2.4], [5, 5], [7.6, 7.6]], 4: [[2.6, 2.6], [7.4, 2.6], [2.6, 7.4], [7.4, 7.4]], 5: [[2.6, 2.6], [7.4, 2.6], [5, 5], [2.6, 7.4], [7.4, 7.4]], 6: [[2.7, 2.3], [7.3, 2.3], [2.7, 5], [7.3, 5], [2.7, 7.7], [7.3, 7.7]] };
const COL = ["", "#C8200E", "#0B7A5C", "#2B36D9", "#8A4B20", "#17155C", "#7A3FD1"];
/** Ficha de 10×20 (de pie) o 20×10. */
function Pieza({ a, b, pie, marca }: { a: number; b: number; pie: boolean; marca?: boolean }) {
  return <><rect x=".25" y=".25" width={pie ? 9.5 : 19.5} height={pie ? 19.5 : 9.5} rx="1.6" fill={marca ? "#FFE48A" : "#fff"} stroke="#17155C" strokeWidth=".5" /><path d={pie ? "M1.5 10h7" : "M10 1.5v7"} stroke="#17155C" strokeWidth=".5" />
    {P[a].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.05" fill={COL[a]} />)}{P[b].map(([x, y], i) => <circle key={i} cx={pie ? x : x + 10} cy={pie ? y + 10 : y} r="1.05" fill={COL[b]} />)}</>;
}
type G = { m: Mano; pts: [number, number]; sale: number };
const META = 100;
const nuevo = (n: 2 | 4): G => { const m = repartir(n, null); return { m, pts: [0, 0], sale: m.turno }; };
const QUIEN = (n: number) => (n === 2 ? ["Tú", "La máquina"] : ["Tú", "Derecha", "Tu pareja", "Izquierda"]);

function Juego() {
  const [g, setG] = useState<G>(() => leer<G | null>("vl_domino", null) ?? nuevo(2));
  const [sel, setSel] = useState<number | null>(null);
  const [aviso, setAviso] = useState("");
  const { m, pts } = g, Q = QUIEN(m.n), mio = m.turno === 0 && !m.fin;
  const ops = mio ? opciones(m, 0) : [];
  const acabada = pts[0] >= META || pts[1] >= META;
  useEffect(() => { guardar("vl_domino", g); }, [g]);
  const paso = (n: Mano, txt = "") => {
    setSel(null); setAviso(txt);
    setG((x) => ({ ...x, m: n, pts: n.fin && n.fin.gana !== null ? (x.pts.map((p, i) => (i === n.fin!.gana ? p + n.fin!.puntos : p)) as [number, number]) : x.pts }));
  };
  useEffect(() => {
    if (m.fin || m.turno === 0) return;
    const t = setTimeout(() => {
      const o = pensar(m);
      if (o) paso(poner(m, o.i, o.lado)); else if (m.monton.length) paso(robar(m), `${Q[m.turno]} roba`); else paso(pasar(m), `${Q[m.turno]} pasa`);
    }, 850);
    return () => clearTimeout(t);
  });
  const tocar = (i: number) => {
    const o = ops.filter((x) => x.i === i);
    if (o.length === 1) paso(poner(m, i, o[0].lado)); else setSel(o.length && sel !== i ? i : null);
  };
  const otra = () => { const sale = (g.sale + 1) % m.n; setSel(null); setAviso(""); setG({ m: repartir(m.n, sale), pts: acabada ? [0, 0] : pts, sale }); };
  const C = trazar(m), x0 = Math.min(-7, ...C.map((c) => c.x)), x1 = Math.max(7, ...C.map((c) => c.x + (c.pie ? 1 : 2))), y0 = Math.min(-2.5, ...C.map((c) => c.y)), y1 = Math.max(2.5, ...C.map((c) => c.y + (c.pie ? 2 : 1)));
  const ult = C.length > 1 ? C.length - 1 : -1;
  const estado = m.fin ? `${m.fin.cierre ? "Cierre. " : ""}${m.fin.gana === null ? "Empate: nadie suma" : `${m.n === 2 ? (m.fin.gana ? "Gana la máquina" : "Ganas") : m.fin.gana ? "Ganan ellos" : "Ganáis"} la mano: ${m.fin.puntos} ${m.fin.puntos === 1 ? "punto" : "puntos"}`}` : `${aviso ? `${aviso}. ` : ""}${mio ? (sel !== null ? "¿En qué punta la pones?" : ops.length ? "Te toca" : m.monton.length ? "No te casa ninguna: roba" : "No te casa ninguna: pasa") : `Juega ${m.turno === 2 ? "tu pareja" : m.n === 2 ? "la máquina" : `la ${Q[m.turno].toLowerCase()}`}`}`;
  return (
    <div className="mx-auto max-w-2xl">
      <Selector etiqueta="Modo" valor={String(m.n) as "2" | "4"} cambiar={(v) => { setG(nuevo(Number(v) as 2 | 4)); setSel(null); setAviso(""); }} opciones={[["2", "Mano a mano"], ["4", "Por parejas"]]} />
      <div className="mt-3 flex justify-center gap-6 font-semibold tabular-nums"><span>{m.n === 2 ? "Tú" : "Vosotros"}: {pts[0]}</span><span>{m.n === 2 ? "La máquina" : "Ellos"}: {pts[1]}</span><span>A {META}</span></div>
      <p className="my-2 min-h-6 text-center font-semibold" role="status">{acabada ? `${pts[0] >= META ? (m.n === 2 ? "Has ganado" : "Habéis ganado") : m.n === 2 ? "La máquina gana" : "Ellos ganan"} la partida, ${pts[0]} a ${pts[1]}` : estado}</p>
      <div className="tapete">
        <div className="flex justify-around text-sm font-semibold text-white">{m.manos.map((h, j) => j > 0 && <span key={j} className={`rounded px-2 py-1 ${m.turno === j && !m.fin ? "bg-yema text-tinta" : ""}`}>{Q[j]}: {h.length}</span>)}{m.n === 2 && <span className="px-2 py-1">Montón: {m.monton.length}</span>}</div>
        <svg viewBox={`${x0 * 10 - 3} ${y0 * 10 - 3} ${(x1 - x0) * 10 + 6} ${(y1 - y0) * 10 + 6}`} className="mx-auto block max-h-[52vh] min-h-52 w-full" role="img" aria-label="Fichas puestas en la mesa">{C.map((c, i) => <g key={i} transform={`translate(${c.x * 10} ${c.y * 10})`}><Pieza a={c.a} b={c.b} pie={c.pie} marca={i === ult && false} /></g>)}</svg>
        {m.fin && <div className="space-y-1 pt-2">{m.manos.map((h, j) => j > 0 && h.length > 0 && <div key={j} className="flex flex-wrap items-center gap-1 text-sm text-white">{Q[j]}:{h.map(([a, b]) => <svg key={`${a}${b}`} viewBox="0 0 20 10" className="w-9"><Pieza a={a} b={b} pie={false} /></svg>)}</div>)}</div>}
      </div>
      {!m.fin && <div className="mt-4 flex flex-wrap justify-center gap-1.5">
        {m.manos[0].map(([a, b], i) => { const v = ops.some((o) => o.i === i); return <button key={`${a}${b}`} type="button" disabled={!v} onClick={() => tocar(i)} aria-label={`Ficha ${a} ${b}`} aria-pressed={sel === i} className={`w-11 transition-transform ${v ? "cursor-pointer" : "opacity-45"} ${sel === i ? "-translate-y-2" : ""}`}><svg viewBox="0 0 10 20"><Pieza a={a} b={b} pie marca={v} /></svg></button>; })}
      </div>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {sel !== null && (["izq", "der"] as Lado[]).map((l) => <Boton key={l} tipo="fuerte" onClick={() => paso(poner(m, sel, l))}>{l === "izq" ? `Junto al ${m.izq.length ? m.izq[m.izq.length - 1].fuera : m.salida![0]}` : `Junto al ${m.der.length ? m.der[m.der.length - 1].fuera : m.salida![1]}`}</Boton>)}
        {mio && !ops.length && <Boton tipo="fuerte" onClick={() => paso(m.monton.length ? robar(m) : pasar(m))}>{m.monton.length ? "Robar ficha" : "Pasar"}</Boton>}
        {m.fin && <Boton tipo="fuerte" onClick={otra}>{acabada ? "Otra partida" : "Siguiente mano"}</Boton>}
        {!m.fin && <Boton onClick={() => { setG(nuevo(m.n)); setSel(null); setAviso(""); }}>Empezar de cero</Boton>}
      </div>
      {acabada && pts[0] >= META && <div className="mt-3"><Compartir texto={`He ganado al dominó ${pts[0]} a ${pts[1]}`} ruta="/juegos/domino" /></div>}
    </div>
  );
}
export default function Domino() { return <SoloNavegador alto={620}>{() => <Juego />}</SoloNavegador>; }
