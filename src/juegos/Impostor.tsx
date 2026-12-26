"use client";
import { useEffect, useState } from "react";
import { TEMAS } from "@/data/impostor";
import { barajar, guardar, leer } from "@/lib/diario";
import { Boton, Selector, SoloNavegador, reloj } from "./ui";

type Conf = { nombres: string[]; tema: string; malos: "1" | "2"; ayuda: boolean; min: string };
type Ronda = { palabra: string; tema: string; malos: number[]; empieza: number };
type Fase = "preparar" | "tapada" | "vista" | "hablar" | "fin";
const usadas: string[] = [];

function Juego() {
  const [c, setC] = useState<Conf>(() => leer<Conf>("vl_impostor", { nombres: ["", "", "", ""], tema: "Todos", malos: "1", ayuda: true, min: "3" }));
  const [fase, setFase] = useState<Fase>("preparar");
  const [r, setR] = useState<Ronda | null>(null);
  const [turno, setTurno] = useState(0);
  const [quedan, setQuedan] = useState(0);
  useEffect(() => { guardar("vl_impostor", c); }, [c]);
  useEffect(() => { if (fase !== "hablar" || quedan <= 0) return; const t = setTimeout(() => setQuedan(quedan - 1), 1000); return () => clearTimeout(t); }, [fase, quedan]);
  const N = c.nombres.length, nom = (i: number) => c.nombres[i].trim() || `Jugador ${i + 1}`;
  const malos = c.malos === "2" && N >= 6 ? 2 : 1;
  const empezar = () => {
    let l = Object.entries(TEMAS).filter(([t]) => c.tema === "Todos" || t === c.tema).flatMap(([t, p]) => p.map((x) => [t, x]));
    const s = l.filter(([, x]) => !usadas.includes(x)); if (s.length) l = s; else usadas.length = 0;
    const [tema, palabra] = l[Math.floor(Math.random() * l.length)]; usadas.push(palabra);
    setR({ palabra, tema, malos: barajar(c.nombres.map((_, i) => i)).slice(0, malos), empieza: Math.floor(Math.random() * N) }); setTurno(0); setFase("tapada");
  };
  const Carta = ({ fondo, blanco, children }: { fondo: string; blanco?: boolean; children: React.ReactNode }) => <div className="grid min-h-72 place-content-center gap-2 rounded-[1.75rem] p-7 text-center" style={{ background: fondo, color: blanco ? "#fff" : "#17155C" }} role="status">{children}</div>;
  if (fase === "preparar" || !r) return (
    <div className="mx-auto max-w-lg space-y-5">
      <div><p className="mb-2 font-semibold">Jugadores: {N}</p>
        <div className="grid grid-cols-2 gap-2">{c.nombres.map((x, i) => <input key={i} className="campo w-full" aria-label={`Nombre del jugador ${i + 1}`} maxLength={16} value={x} placeholder={`Jugador ${i + 1}`} onChange={(e) => setC({ ...c, nombres: c.nombres.map((y, k) => (k === i ? e.target.value : y)) })} />)}</div>
        <div className="mt-2 flex gap-2"><Boton disabled={N >= 12} onClick={() => setC({ ...c, nombres: [...c.nombres, ""] })}>Añadir jugador</Boton><Boton disabled={N <= 3} onClick={() => setC({ ...c, nombres: c.nombres.slice(0, -1) })}>Quitar uno</Boton></div></div>
      <div className="grid grid-cols-2 gap-3">
        <label className="font-semibold">Tema<select className="campo mt-1 w-full" value={c.tema} onChange={(e) => setC({ ...c, tema: e.target.value })}>{["Todos", ...Object.keys(TEMAS)].map((t) => <option key={t}>{t}</option>)}</select></label>
        <label className="font-semibold">Tiempo<select className="campo mt-1 w-full" value={c.min} onChange={(e) => setC({ ...c, min: e.target.value })}>{["2", "3", "5", "8"].map((t) => <option key={t} value={t}>{t} minutos</option>)}</select></label>
      </div>
      {N >= 6 && <Selector etiqueta="Impostores" valor={c.malos} cambiar={(m) => setC({ ...c, malos: m })} opciones={[["1", "Un impostor"], ["2", "Dos impostores"]]} />}
      <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[#2B36D9]" checked={c.ayuda} onChange={(e) => setC({ ...c, ayuda: e.target.checked })} /> Decirle el tema al impostor</label>
      <Boton tipo="fuerte" className="w-full !text-lg" onClick={empezar}>Repartir palabras</Boton>
    </div>
  );
  const malo = r.malos.includes(turno);
  return (
    <div className="mx-auto max-w-lg space-y-4">
      {fase === "tapada" && <><Carta fondo="#A9B0FF"><p className="font-semibold">Pasa el móvil a</p><p className="titulo text-4xl">{nom(turno)}</p><p>Que nadie más mire la pantalla.</p></Carta><Boton tipo="fuerte" className="w-full" onClick={() => setFase("vista")}>Soy {nom(turno)}, ver mi palabra</Boton></>}
      {fase === "vista" && <><Carta fondo={malo ? "#C8200E" : "#7FE0C4"} blanco={malo}>{malo ? <><p className="titulo text-4xl">Eres el impostor</p><p>{c.ayuda ? `El tema es: ${r.tema.toLowerCase()}. ` : ""}Disimula y averigua la palabra.</p></> : <><p className="font-semibold">La palabra es</p><p className="titulo text-4xl">{r.palabra}</p></>}</Carta><Boton tipo="fuerte" className="w-full" onClick={() => { if (turno + 1 < N) { setTurno(turno + 1); setFase("tapada"); } else { setQuedan(Number(c.min) * 60); setFase("hablar"); } }}>{turno + 1 < N ? "Ocultar y pasar el móvil" : "Ocultar y empezar"}</Boton></>}
      {fase === "hablar" && <><Carta fondo="#FFC400"><p className="font-semibold">Empieza {nom(r.empieza)}</p><p className="titulo text-6xl tabular-nums">{reloj(quedan)}</p><p>{quedan ? "Por turnos, cada uno dice una pista de una palabra. Después, votad." : "Se acabó el tiempo: a votar."}</p></Carta><Boton tipo="fuerte" className="w-full" onClick={() => setFase("fin")}>Descubrir al impostor</Boton></>}
      {fase === "fin" && <><Carta fondo="#FF9CC6"><p className="font-semibold">{r.malos.length > 1 ? "Los impostores eran" : "El impostor era"}</p><p className="titulo text-4xl">{r.malos.map(nom).join(" y ")}</p><p>La palabra era «{r.palabra}».</p></Carta><Boton tipo="fuerte" className="w-full" onClick={empezar}>Otra ronda</Boton><Boton className="w-full" onClick={() => setFase("preparar")}>Cambiar jugadores o tema</Boton></>}
    </div>
  );
}
export default function Impostor() { return <SoloNavegador alto={560}>{() => <Juego />}</SoloNavegador>; }
