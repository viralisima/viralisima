"use client";
import { useSyncExternalStore } from "react";
import { DIARIOS } from "@/data/catalogo";
import { hechosHoy, racha } from "@/lib/diario";
import { Tablero } from "./Rejilla";

const oir = (f: () => void) => { window.addEventListener("vl-diario", f); window.addEventListener("focus", f); return () => { window.removeEventListener("vl-diario", f); window.removeEventListener("focus", f); }; };
const foto = () => `${new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })}|${racha()}|${hechosHoy().join(",")}`;
const usa = () => { const s = useSyncExternalStore(oir, foto, () => "||"); const [fecha, r, h] = s.split("|"); return { fecha, racha: +r, hechos: h ? h.split(",") : [] }; };
export const useHoy = usa;

export function Racha() {
  const { racha: n } = usa();
  return n > 0 ? <span className="whitespace-nowrap rounded-md bg-yema px-2.5 py-1 text-sm font-bold">{n} {n === 1 ? "día seguido" : "días seguidos"}</span> : null;
}
export default function Hoy() {
  const { fecha, racha: n, hechos } = usa();
  const k = DIARIOS.filter((d) => hechos.includes(d.diario!)).length;
  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <h2 className="titulo text-3xl sm:text-4xl">Los retos de hoy</h2>
        <p className="min-h-6 font-semibold">{fecha && `${fecha[0].toUpperCase()}${fecha.slice(1)}. `}{k ? `Llevas ${k} de ${DIARIOS.length}.` : fecha && "Cambian a medianoche."}{n > 1 && ` ${n} días seguidos.`}</p>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
        {DIARIOS.map((f) => <Tablero key={f.href} f={f} extra={hechos.includes(f.diario!) ? <span className="absolute inset-0 grid place-items-center bg-tinta/80 text-xl font-extrabold text-white">Hecho</span> : null} />)}
      </div>
    </>
  );
}
