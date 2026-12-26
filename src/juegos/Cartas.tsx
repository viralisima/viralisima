"use client";
import { useState } from "react";
import { PREFIERES, RETOS, VERDADES, YO_NUNCA } from "@/data/cartas";
import { barajar } from "@/lib/diario";
import { Boton, SoloNavegador } from "./ui";

/** Mazo sin repeticiones: cuando se acaba, se vuelve a barajar. */
function useMazo<T>(cartas: readonly T[]) {
  const [m, setM] = useState(() => barajar(cartas));
  const [i, setI] = useState(0);
  const pasar = () => { if (i + 1 < m.length) setI(i + 1); else { setM(barajar(cartas)); setI(0); } };
  return { carta: m[i], pasar, quedan: m.length - i - 1 };
}
const Carta = ({ fondo, children, claro }: { fondo: string; claro?: boolean; children: React.ReactNode }) => (
  <div className="grid min-h-72 place-content-center rounded-[1.75rem] p-7 text-center" style={{ background: fondo, color: claro ? "#fff" : "#17155C" }} role="status">{children}</div>
);

function YoNuncaJ() {
  const m = useMazo(YO_NUNCA);
  return <div className="mx-auto max-w-lg space-y-4"><Carta fondo="#FF9CC6"><p className="font-semibold">Yo nunca nunca</p><p className="titulo mt-2 text-3xl leading-tight">{m.carta}</p></Carta><Boton tipo="fuerte" className="w-full" onClick={m.pasar}>Siguiente frase</Boton><p className="text-center">Quien sí lo haya hecho, bebe agua, pierde un punto o lo cuenta. Quedan {m.quedan} sin salir.</p></div>;
}
function VerdadRetoJ() {
  const v = useMazo(VERDADES), r = useMazo(RETOS);
  const [q, setQ] = useState<"v" | "r" | null>(null);
  const [nombres, setNombres] = useState("");
  const [turno, setTurno] = useState(-1);
  const lista = nombres.split(/[\n,]/).map((x) => x.trim()).filter(Boolean);
  const pedir = (x: "v" | "r") => { if (x === "v") v.pasar(); else r.pasar(); setQ(x); setTurno((t) => t + (q ? 1 : t < 0 ? 1 : 0)); };
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Carta fondo={q === "r" ? "#FF6B2C" : "#7FE0C4"}>
        {q ? <><p className="font-semibold">{lista.length ? `${lista[Math.max(0, turno) % lista.length]}: ` : ""}{q === "v" ? "verdad" : "reto"}</p><p className="titulo mt-2 text-3xl leading-tight">{q === "v" ? v.carta : r.carta}</p></> : <p className="titulo text-3xl">Elige verdad o reto</p>}
      </Carta>
      <div className="grid grid-cols-2 gap-3"><Boton tipo="fuerte" onClick={() => pedir("v")}>Verdad</Boton><Boton tipo="fuerte" onClick={() => pedir("r")}>Reto</Boton></div>
      <label className="block font-semibold">Jugadores, separados por comas (opcional)<input className="campo mt-1 w-full" value={nombres} onChange={(e) => { setNombres(e.target.value); }} placeholder="Ana, Luis, Marta" /></label>
    </div>
  );
}
function PrefieresJ() {
  const m = useMazo(PREFIERES);
  const [votos, setVotos] = useState<[number, number]>([0, 0]);
  const total = votos[0] + votos[1];
  return (
    <div className="mx-auto max-w-lg space-y-4">
      <p className="text-center text-lg font-semibold">¿Qué prefieres? Tocad una vez por cada persona.</p>
      {[0, 1].map((i) => (
        <button key={i} type="button" onClick={() => setVotos((v) => (i ? [v[0], v[1] + 1] : [v[0] + 1, v[1]]))} className="relative block min-h-36 w-full overflow-hidden rounded-[1.75rem] p-6 text-center" style={{ background: i ? "#A9B0FF" : "#FFC400" }}>
          <span className="titulo block text-2xl leading-tight">{m.carta[i][0].toUpperCase() + m.carta[i].slice(1)}</span>
          {total > 0 && <span className="mt-2 block font-semibold tabular-nums">{votos[i]} {votos[i] === 1 ? "voto" : "votos"}</span>}
        </button>
      ))}
      <Boton tipo="fuerte" className="w-full" onClick={() => { m.pasar(); setVotos([0, 0]); }}>Siguiente pregunta</Boton>
    </div>
  );
}
export const YoNunca = () => <SoloNavegador>{() => <YoNuncaJ />}</SoloNavegador>;
export const VerdadReto = () => <SoloNavegador>{() => <VerdadRetoJ />}</SoloNavegador>;
export const Prefieres = () => <SoloNavegador>{() => <PrefieresJ />}</SoloNavegador>;
