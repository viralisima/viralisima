"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { guardar, leer } from "@/lib/diario";
import { aplicar, inicial, jugable, jugadas, type Jugada, type Nivel, type Tablero } from "@/motor/damas";
import { Boton, Compartir, Selector, SoloNavegador } from "./ui";

type Foto = { t: Tablero; ult: number[]; quietas: number };
type G = { h: Foto[]; nivel: Nivel; dos: boolean };
const NIV: [Nivel, string][] = [["facil", "Fácil"], ["medio", "Medio"], ["dificil", "Difícil"]];

function Juego() {
  const [g, setG] = useState<G>(() => leer<G>("vl_damas", { h: [{ t: inicial(), ult: [], quietas: 0 }], nivel: "facil", dos: false }));
  const [de, setDe] = useState<number | null>(null);
  const [pasos, setPasos] = useState<number[]>([]);
  const w = useRef<Worker | null>(null), pedido = useRef(0);
  const { t, ult, quietas } = g.h[g.h.length - 1];
  const lado = g.h.length % 2 ? 1 : -1; // empiezan las blancas, abajo
  const ops = useMemo(() => jugadas(t, lado), [t, lado]);
  const tablas = quietas >= 50, fin = !ops.length || tablas, turnoIA = !fin && !g.dos && lado === -1;
  useEffect(() => { guardar("vl_damas", { ...g, h: g.h.slice(g.h.length % 2 ? -21 : -20) }); }, [g]);
  useEffect(() => () => w.current?.terminate(), []);
  const hacer = (m: Jugada) => {
    setG((x) => { const f = x.h[x.h.length - 1]; return { ...x, h: [...x.h, { t: aplicar(f.t, m), ult: [m.de, m.pasos[m.pasos.length - 1]], quietas: m.come.length || Math.abs(f.t[m.de]) === 1 ? 0 : f.quietas + 1 }] }; });
    setDe(null); setPasos([]);
  };
  useEffect(() => {
    if (!turnoIA) return;
    w.current ??= new Worker(new URL("./damas.worker.ts", import.meta.url), { type: "module" });
    const id = ++pedido.current, t0 = Date.now();
    let espera: ReturnType<typeof setTimeout>;
    w.current.onmessage = (e) => { if (e.data.id === pedido.current && e.data.jugada) espera = setTimeout(() => hacer(e.data.jugada), Math.max(0, 450 - (Date.now() - t0))); };
    w.current.postMessage({ id, t, lado, nivel: g.nivel });
    return () => { pedido.current++; clearTimeout(espera); };
  }, [turnoIA, t, lado, g.nivel]);

  const vale = de === null ? [] : ops.filter((m) => m.de === de && pasos.every((p, i) => m.pasos[i] === p));
  const sig = new Set(vale.map((m) => m.pasos[pasos.length]));
  const comidas = pasos.length ? vale[0].come.slice(0, pasos.length) : [];
  const pueden = new Set(ops.map((m) => m.de));
  const tocar = (i: number) => {
    if (fin || turnoIA) return;
    if (sig.has(i)) {
      const n = [...pasos, i], m = vale.find((x) => x.pasos.length === n.length && x.pasos[n.length - 1] === i);
      if (m) hacer(m); else setPasos(n);
      return;
    }
    if (pasos.length) return;
    setDe(pueden.has(i) && i !== de ? i : null);
  };
  const nueva = (c: Partial<G> = {}) => { pedido.current++; setG({ ...g, ...c, h: [{ t: inicial(), ult: [], quietas: 0 }] }); setDe(null); setPasos([]); };
  const comer = !!ops[0]?.come.length, gane = !fin ? false : !tablas && lado === -1;
  const quien = lado === 1 ? "blancas" : "negras";
  const estado = tablas ? "Tablas: 50 jugadas seguidas moviendo sólo damas" : fin ? (g.dos ? `Ganan las ${lado === 1 ? "negras" : "blancas"}` : gane ? "Has ganado" : "Gana la máquina") : turnoIA ? "La máquina está pensando" : `${g.dos ? `Juegan las ${quien}` : "Te toca"}${comer ? ", y hay que comer" : ""}`;
  return (
    <div className="mx-auto max-w-lg">
      <div className="space-y-2">
        <Selector etiqueta="Rival" valor={g.dos ? "dos" : "ia"} cambiar={(v) => nueva({ dos: v === "dos" })} opciones={[["ia", "Contra la máquina"], ["dos", "Dos jugadores"]]} />
        {!g.dos && <Selector etiqueta="Nivel" opciones={NIV} valor={g.nivel} cambiar={(n) => setG({ ...g, nivel: n })} />}
      </div>
      <p className="my-3 text-center font-semibold" role="status">{estado}</p>
      <div className="mx-auto grid max-w-md grid-cols-8 border-[3px] border-tinta">
        {t.map((q, i) => {
          if (!jugable(i)) return <div key={i} className="aspect-square bg-white" />;
          const p = pasos.length ? (i === de ? 0 : i === pasos[pasos.length - 1] ? t[de!] : q) : q, act = i === de || i === pasos[pasos.length - 1];
          return (
            <button key={i} type="button" onClick={() => tocar(i)} aria-label={`Fila ${8 - (i >> 3)}, columna ${(i & 7) + 1}${p ? `: ${Math.abs(p) === 2 ? "dama" : "peón"} ${p > 0 ? "blanca" : "negra"}` : ""}${sig.has(i) ? ", puedes mover aquí" : ""}`} className="relative grid aspect-square place-items-center" style={{ background: act ? "#FFC400" : ult.includes(i) ? "#B9BFFF" : "#8F98F5" }}>
              {p !== 0 && <span className={`grid h-[80%] w-[80%] place-items-center rounded-full border-[3px] border-tinta ${comidas.includes(i) ? "opacity-30" : ""}`} style={{ background: p > 0 ? "#fff" : "#17155C", boxShadow: pueden.has(i) && de === null && !turnoIA ? "0 0 0 3px #FFC400" : undefined }}>
                {Math.abs(p) === 2 && <svg viewBox="0 0 24 24" className="w-3/5" aria-hidden="true"><path d="M3 19L2 7L8 12L12 4L16 12L22 7L21 19Z" fill="#FF6B2C" /></svg>}
              </span>}
              {sig.has(i) && <span className="absolute h-1/3 w-1/3 rounded-full bg-mandarina" />}
            </button>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Boton disabled={turnoIA || g.h.length < (g.dos ? 2 : 3)} onClick={() => { setG({ ...g, h: g.h.slice(0, g.dos || lado === -1 ? -1 : -2) }); setDe(null); setPasos([]); }}>Deshacer</Boton>
        <Boton tipo={fin ? "fuerte" : "normal"} onClick={() => nueva()}>Partida nueva</Boton>
      </div>
      {gane && !g.dos && <div className="mt-3"><Compartir texto={`He ganado a las damas a la máquina (nivel ${NIV.find((x) => x[0] === g.nivel)![1].toLowerCase()})`} ruta="/juegos/damas" /></div>}
    </div>
  );
}
export default function Damas() { return <SoloNavegador alto={620}>{() => <Juego />}</SoloNavegador>; }
