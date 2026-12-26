"use client";
import { useEffect, useState } from "react";
import { barajar, guardar, leer } from "@/lib/diario";
import { MAXCARTON, carton, premio, type Tipo } from "@/motor/bingo";
import { Boton, Selector, SoloNavegador } from "./ui";

const LETRA = (tipo: Tipo, n: number) => (tipo === "75" ? "BINGO"[Math.floor((n - 1) / 15)] : "");
const uno = () => 1 + Math.floor(Math.random() * MAXCARTON);
function Carton({ tipo, num, marca, tocar }: { tipo: Tipo; num: number; marca?: (n: number) => boolean; tocar?: (n: number) => void }) {
  const c = carton(tipo, num);
  return (
    <div className="break-inside-avoid border-2 border-tinta bg-white">
      <p className="flex justify-between px-2 py-1 text-sm font-semibold"><span>Cartón {num}</span><span>viralisima.com</span></p>
      <div className={`grid gap-px bg-tinta ${tipo === "90" ? "grid-cols-9" : "grid-cols-5"}`}>
        {tipo === "75" && [..."BINGO"].map((l) => <span key={l} className="bg-white py-1 text-center text-xl font-extrabold">{l}</span>)}
        {c.flat().map((n, i) => {
          const on = n !== null && marca?.(n), k = `grid place-items-center text-lg font-bold tabular-nums ${tipo === "90" ? "aspect-[4/5] sm:text-2xl" : "aspect-square text-2xl"}`;
          if (n === null) return <span key={i} className={k} style={{ background: tipo === "75" ? "#FFC400" : "#CBD0EE" }}>{tipo === "75" ? "★" : ""}</span>;
          return tocar ? <button key={i} type="button" aria-pressed={!!on} onClick={() => tocar(n)} className={`${k} cursor-pointer`} style={{ background: on ? "#FF9CC6" : "#fff" }}>{n}</button> : <span key={i} className={k} style={{ background: on ? "#FF9CC6" : "#fff" }}>{n}</span>;
        })}
      </div>
    </div>
  );
}
type G = { tipo: Tipo; bolas: number[]; van: number; mio: number; marcas: number[] };
const bombo = (t: Tipo) => barajar(Array.from({ length: Number(t) }, (_, i) => i + 1));

function Juego() {
  const [g, setG] = useState<G>(() => leer<G | null>("vl_bingo", null) ?? { tipo: "90", bolas: bombo("90"), van: 0, mio: uno(), marcas: [] });
  const [que, setQue] = useState<"bombo" | "carton" | "imprimir">("bombo");
  const [auto, setAuto] = useState(false), [seg, setSeg] = useState("5"), [voz, setVoz] = useState(true);
  const [mira, setMira] = useState(""), [cuantos, setCuantos] = useState("12"), [desde, setDesde] = useState(() => 1 + Math.floor(Math.random() * 90000));
  useEffect(() => { guardar("vl_bingo", g); }, [g]);
  const { tipo, van } = g, total = Number(tipo), fuera = g.bolas.slice(0, van), ult = fuera[van - 1];
  const decir = (n: number) => {
    if (!voz || !("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(tipo === "75" ? `${LETRA(tipo, n)}, ${n}` : n > 9 ? `${n}. ${String(n).split("").join(", ")}` : String(n));
    u.lang = "es-ES"; const v = speechSynthesis.getVoices().find((x) => x.lang.startsWith("es")); if (v) u.voice = v;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  };
  const sacar = () => { if (van >= total) { setAuto(false); return; } decir(g.bolas[van]); setG({ ...g, van: van + 1 }); };
  useEffect(() => { if (!auto || que !== "bombo") return; const t = setTimeout(sacar, Number(seg) * 1000); return () => clearTimeout(t); });
  const nuevo = (t: Tipo) => { setAuto(false); setMira(""); setG({ tipo: t, bolas: bombo(t), van: 0, mio: uno(), marcas: [] }); };
  const nMira = Number(mira), valido = Number.isInteger(nMira) && nMira > 0 && nMira <= MAXCARTON;
  const pm = valido ? premio(tipo, carton(tipo, nMira), (n) => fuera.includes(n)) : null;
  const mio = premio(tipo, carton(tipo, g.mio), (n) => g.marcas.includes(n));
  const N = Math.max(1, Number(cuantos));
  return (
    <div className="mx-auto max-w-3xl">
      <div className="no-imprimir space-y-2">
        <Selector etiqueta="Tipo de bingo" valor={tipo} cambiar={nuevo} opciones={[["90", "90 bolas"], ["75", "75 bolas"]]} />
        <Selector etiqueta="Qué quieres hacer" valor={que} cambiar={(q) => { setQue(q); setAuto(false); }} opciones={[["bombo", "Cantar números"], ["carton", "Mi cartón"], ["imprimir", "Imprimir cartones"]]} />
      </div>
      {que === "bombo" && <div className="mt-5">
        <div className="flex items-center justify-center gap-4">
          <div className="grid h-36 w-36 shrink-0 place-content-center rounded-full border-4 border-tinta bg-yema text-center" role="status">{ult ? <>{tipo === "75" && <span className="block text-xl font-bold leading-none">{LETRA(tipo, ult)}</span>}<span className="titulo block text-6xl leading-none tabular-nums">{ult}</span></> : <span className="px-3 font-semibold">Saca la primera bola</span>}</div>
          <div><p className="font-semibold tabular-nums">{van} de {total}</p><div className="mt-1 flex flex-wrap gap-1.5">{fuera.slice(-6, -1).reverse().map((n) => <span key={n} className="grid h-11 w-11 place-items-center rounded-full border-2 border-tinta bg-white font-bold">{n}</span>)}</div></div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <Boton tipo="fuerte" disabled={van >= total || auto} onClick={sacar}>Sacar bola</Boton>
          <Boton aria-pressed={auto} disabled={van >= total} onClick={() => { if (!auto) sacar(); setAuto(!auto); }}>{auto ? "Parar" : "Cantar solo"}</Boton>
          <Boton aria-pressed={voz} onClick={() => setVoz(!voz)}>Voz: {voz ? "sí" : "no"}</Boton>
          <Boton onClick={() => { if (!van || window.confirm("¿Empezar otra partida? Se borran las bolas que han salido.")) nuevo(tipo); }}>Partida nueva</Boton>
          <label className="flex items-center gap-2 font-semibold">Una cada<select className="campo" value={seg} onChange={(e) => setSeg(e.target.value)}>{["3", "5", "8", "12"].map((x) => <option key={x} value={x}>{x} s</option>)}</select></label>
        </div>
        <div className={`mt-5 grid gap-1 ${tipo === "90" ? "grid-cols-10" : "grid-cols-[repeat(15,minmax(0,1fr))]"}`} aria-label="Números que han salido">{Array.from({ length: total }, (_, i) => i + 1).map((n) => <span key={n} className="grid aspect-square place-items-center rounded text-sm font-bold tabular-nums sm:text-lg" style={fuera.includes(n) ? { background: "#17155C", color: "#fff" } : { background: "#fff", color: "#62608F" }}>{n}</span>)}</div>
        <div className="mx-auto mt-6 max-w-md">
          <label className="block font-semibold">Comprobar un cartón<input className="campo mt-1 w-full" inputMode="numeric" value={mira} onChange={(e) => setMira(e.target.value.replace(/\D/g, "").slice(0, 5))} placeholder="Número del cartón" /></label>
          {valido && pm && <div className="mt-3 space-y-2"><p className="text-center text-lg font-bold">{pm.bingo ? "¡Bingo correcto!" : pm.lineas ? (pm.lineas === 1 ? "Tiene una línea" : `Tiene ${pm.lineas} líneas`) : "Todavía no tiene línea"}</p><Carton tipo={tipo} num={nMira} marca={(n) => fuera.includes(n)} /></div>}
        </div>
      </div>}
      {que === "carton" && <div className={`mx-auto mt-5 space-y-3 ${tipo === "90" ? "max-w-xl" : "max-w-sm"}`}>
        <p className="text-center font-semibold" role="status">{mio.bingo ? `¡Bingo! Canta tu número de cartón: ${g.mio}` : mio.lineas ? `¡Línea! Canta tu número de cartón: ${g.mio}` : "Toca los números según salgan"}</p>
        <Carton tipo={tipo} num={g.mio} marca={(n) => g.marcas.includes(n)} tocar={(n) => setG({ ...g, marcas: g.marcas.includes(n) ? g.marcas.filter((x) => x !== n) : [...g.marcas, n] })} />
        <div className="flex flex-wrap justify-center gap-2"><Boton onClick={() => setG({ ...g, marcas: [] })}>Quitar marcas</Boton><Boton onClick={() => setG({ ...g, mio: uno(), marcas: [] })}>Otro cartón</Boton></div>
      </div>}
      {que === "imprimir" && <div className="mt-5">
        <div className="no-imprimir mb-4 flex flex-wrap items-end justify-center gap-2"><label className="font-semibold">Cartones<select className="campo ml-2" value={cuantos} onChange={(e) => setCuantos(e.target.value)}>{["4", "8", "12", "24", "48"].map((x) => <option key={x}>{x}</option>)}</select></label><Boton onClick={() => setDesde(1 + Math.floor(Math.random() * 90000))}>Cambiar números</Boton><Boton tipo="fuerte" onClick={() => window.print()}>Imprimir</Boton></div>
        <div className={`grid gap-4 ${tipo === "90" ? "sm:grid-cols-2 print:grid-cols-2" : "grid-cols-2 sm:grid-cols-3 print:grid-cols-3"}`}>{Array.from({ length: N }, (_, i) => <Carton key={i} tipo={tipo} num={desde + i} />)}</div>
      </div>}
    </div>
  );
}
export default function Bingo() { return <SoloNavegador alto={620}>{() => <Juego />}</SoloNavegador>; }
