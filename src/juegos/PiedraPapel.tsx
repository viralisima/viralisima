"use client";
import { useState } from "react";
import { guardar, leer } from "@/lib/diario";
import { Boton, Compartir, SoloNavegador } from "./ui";

// 0 piedra, 1 papel, 2 tijera. Gana quien va un paso por delante: (a - b + 3) % 3 === 1
const NOM = ["Piedra", "Papel", "Tijera"], ICO = ["✊", "✋", "✌️"];
export type Ronda = [yo: number, ia: number];
const res = ([a, b]: Ronda) => (a - b + 3) % 3; // 0 empate, 1 gano, 2 pierdo

/** Aprende de tu historial: mira qué hiciste las otras veces que venías de una situación parecida. */
export function predecir(h: Ronda[]): { jugada: number; seguridad: number } {
  const v = [1, 1, 1];
  const ctx: ((k: number) => string)[] = [
    (k) => `${h[k - 1]?.[0]}`, (k) => `${h[k - 1] && res(h[k - 1])}`, (k) => `${h[k - 1]?.[0]}${h[k - 1]?.[1]}`,
    (k) => `${h[k - 2]?.[0]}${h[k - 1]?.[0]}`, (k) => `${h[k - 3]?.[0]}${h[k - 2]?.[0]}${h[k - 1]?.[0]}`, (k) => `${h[k - 2]?.join()}${h[k - 1]?.join()}`,
  ];
  ctx.forEach((f, i) => {
    const ahora = f(h.length);
    for (let k = Math.max(1, i > 2 ? i - 1 : 1); k < h.length; k++) if (f(k) === ahora) v[h[k][0]] += [1, 1, 1.5, 2.5, 4, 4][i] * 0.96 ** (h.length - k);
  });
  const s = v[0] + v[1] + v[2], m = Math.max(...v);
  return { jugada: v.indexOf(m), seguridad: m / s };
}

function Juego() {
  const [h, setH] = useState<Ronda[]>(() => leer("vl_ppt", []));
  const jugar = (yo: number) => {
    const p = predecir(h);
    const ia = p.seguridad < 0.36 ? Math.floor(Math.random() * 3) : (p.jugada + 1) % 3;
    const n = [...h, [yo, ia] as Ronda].slice(-500); setH(n); guardar("vl_ppt", n);
  };
  const g = h.filter((r) => res(r) === 1).length, p = h.filter((r) => res(r) === 2).length;
  const u = h[h.length - 1];
  const fav = [0, 1, 2].map((i) => h.filter((r) => r[0] === i).length);
  const trasPerder = h.filter((_, i) => i && res(h[i - 1]) === 2), cambia = h.filter((r, i) => i && res(h[i - 1]) === 2 && r[0] !== h[i - 1][0]).length;
  const pct = (a: number, b: number) => Math.round((100 * a) / b);
  return (
    <div className="mx-auto max-w-md text-center">
      <div className="grid grid-cols-2 bg-white"><div className="p-4"><p className="font-semibold">Tú</p><p className="titulo text-5xl tabular-nums">{g}</p></div><div className="bg-tinta p-4 text-white"><p className="font-semibold">La IA</p><p className="titulo text-5xl tabular-nums">{p}</p></div></div>
      <div className="my-5 min-h-24" role="status">
        {u ? <><p className="text-6xl" aria-hidden="true">{ICO[u[0]]} <span className="inline-block -scale-x-100">{ICO[u[1]]}</span></p><p className="mt-2 font-bold">{NOM[u[0]]} contra {NOM[u[1]].toLowerCase()}: {["empate", "ganas tú", "gana la IA"][res(u)]}</p></> : <p className="pt-6 text-lg">Elige. La IA ya ha pensado su jugada.</p>}
      </div>
      <div className="grid grid-cols-3 gap-2">{NOM.map((t, i) => <button key={t} type="button" onClick={() => jugar(i)} className="ficha !flex-col !py-4 text-base"><span className="block text-4xl" aria-hidden="true">{ICO[i]}</span>{t}</button>)}</div>
      {h.length >= 15 ? (
        <div className="mt-6 bg-white p-4 text-left">
          <h2 className="titulo text-lg">Lo que la IA ya sabe de ti</h2>
          <p>Lo que más sacas es {NOM[fav.indexOf(Math.max(...fav))].toLowerCase()}: el {pct(Math.max(...fav), h.length)} % de las veces.</p>
          {trasPerder.length >= 5 && <p>Cuando pierdes, cambias de jugada el {pct(cambia, trasPerder.length)} % de las veces.</p>}
        </div>
      ) : <p className="mt-5">Necesita unas 15 rondas para pillarte las manías. Llevas {h.length}.</p>}
      {h.length >= 15 && <div className="mt-4 space-y-3"><Compartir texto={`Piedra, papel o tijera contra una IA que aprende: yo ${g}, ella ${p}`} ruta="/juegos/piedra-papel-o-tijera" /><Boton onClick={() => { setH([]); guardar("vl_ppt", []); }}>Borrar su memoria</Boton></div>}
    </div>
  );
}
export default function PiedraPapel() {
  return <SoloNavegador alto={460}>{() => <Juego />}</SoloNavegador>;
}
