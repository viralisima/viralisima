"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { barajar } from "@/lib/diario";
import { aImagen, cargarRed, reconocer, type Trazo } from "@/lib/red_dibujos";
import { Boton, Compartir } from "./ui";

const LADO = 400;
type Idea = { nombre: string; p: number };

/** Pizarra compartida: en la portada va suelta («libre») y en su página, por rondas. */
function Pizarra({ alCambiar, limpiar, etiqueta }: { alCambiar: (t: Trazo[]) => void; limpiar: number; etiqueta: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const trazos = useRef<Trazo[]>([]);
  const vivo = useRef(false);
  const pintar = () => {
    const g = ref.current!.getContext("2d")!;
    g.clearRect(0, 0, LADO, LADO);
    g.lineWidth = 9; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#17155C";
    for (const t of trazos.current) { g.beginPath(); t.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); if (t.length === 1) g.lineTo(t[0][0] + 0.1, t[0][1]); g.stroke(); }
  };
  useEffect(() => { trazos.current = []; vivo.current = false; pintar(); }, [limpiar]);
  const punto = (e: React.PointerEvent): [number, number] => { const r = ref.current!.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * LADO, ((e.clientY - r.top) / r.height) * LADO]; };
  return (
    <canvas ref={ref} width={LADO} height={LADO} role="img" aria-label={etiqueta} className="block aspect-square w-full cursor-crosshair touch-none"
      onPointerDown={(e) => { if (e.button) return; e.currentTarget.setPointerCapture(e.pointerId); vivo.current = true; trazos.current.push([punto(e)]); pintar(); void cargarRed().catch(() => {}); }}
      onPointerMove={(e) => { if (!vivo.current) return; const t = trazos.current[trazos.current.length - 1], p = punto(e), u = t[t.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) > 3) { t.push(p); pintar(); } }}
      onPointerUp={() => { if (!vivo.current) return; vivo.current = false; alCambiar(trazos.current); }}
      onPointerCancel={() => { vivo.current = false; }} />
  );
}

const frase = (i: Idea[]) => (!i.length ? "" : i[0].p > 0.75 ? `${es(i[0].nombre)} ${art(i[0].nombre)}` : i[0].p > 0.35 ? `¿${es(i[0].nombre)} ${art(i[0].nombre)}?` : `No lo veo claro. ¿${mayus(art(i[0].nombre))}, ${art(i[1].nombre)}?`);
const FEM = new Set("casa flor bicicleta estrella luna nube silla mesa cama puerta llave taza manzana piña fresa pizza tarta hamburguesa zanahoria seta palmera montaña escalera guitarra camiseta corona mano cara mariposa araña serpiente espada bombilla vela televisión ballena tortuga".split(" "));
const es = (n: string) => (art(n).startsWith("unas") ? "Son" : "Es");
const mayus = (s: string) => s[0].toUpperCase() + s.slice(1);
export const art = (n: string) => (n === "gafas" || n === "tijeras" || n === "uvas" ? `unas ${n}` : FEM.has(n) || n.startsWith("tienda") ? `una ${n}` : `un ${n}`);

// Cómo se llama en América lo que aquí sale con el nombre de España
const TAMBIEN: Record<string, string> = { coche: "carro", gafas: "lentes", móvil: "celular", bombilla: "foco", seta: "hongo", tarta: "pastel", camiseta: "playera" };

function useAdivina() {
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [error, setError] = useState(false);
  const mirar = async (t: Trazo[]): Promise<Idea[]> => {
    if (!t.length) return [];
    try { const i = reconocer(await cargarRed(), aImagen(t)); setIdeas(i.slice(0, 5)); setError(false); return i; }
    catch { setError(true); return []; }
  };
  return { ideas, setIdeas, mirar, error };
}

export function PizarraPortada() {
  const { ideas, setIdeas, mirar, error } = useAdivina();
  const [n, setN] = useState(0);
  return (
    <div>
      <div className="relative bg-white">
        <Pizarra etiqueta="Pizarra para dibujar" limpiar={n} alCambiar={mirar} />
        {!ideas.length && !error && <p className="pointer-events-none absolute inset-0 grid place-items-center px-10 text-center text-xl font-semibold text-tinta/60">Dibuja aquí con el dedo o el ratón</p>}
        {ideas.length > 0 && <Boton className="absolute right-2 top-2" onClick={() => { setN(n + 1); setIdeas([]); }}>Borrar</Boton>}
      </div>
      <p className="titulo min-h-24 bg-tinta px-4 py-4 text-xl text-white sm:text-2xl" role="status">{error ? "No se ha podido cargar la IA. Prueba otra vez." : frase(ideas) || "Prueba con un gato, una casa, unas gafas…"}</p>
    </div>
  );
}

const SEG = 20, RONDAS = 6;
type Fase = "inicio" | "ronda" | "pausa" | "final";
export default function Dibuja() {
  const { ideas, setIdeas, mirar, error } = useAdivina();
  const [fase, setFase] = useState<Fase>("inicio");
  const [lista, setLista] = useState<string[]>([]);
  const [r, setR] = useState(0);
  const [quedan, setQuedan] = useState(SEG);
  const [aciertos, setAciertos] = useState<boolean[]>([]);
  const [limpiar, setLimpiar] = useState(0);
  const [fallo, setFallo] = useState(false);

  const cerrar = (ok: boolean) => { setAciertos((a) => (a.length > r ? a : [...a, ok])); setFase("pausa"); };
  useEffect(() => {
    if (fase !== "ronda") return;
    const t = setTimeout(() => { if (quedan <= 1) { setQuedan(0); cerrar(false); } else setQuedan(quedan - 1); }, 1000);
    return () => clearTimeout(t);
  });
  const ronda = (i: number) => { setR(i); setQuedan(SEG); setIdeas([]); setLimpiar((x) => x + 1); setFase("ronda"); };
  const empezar = async () => {
    try { const red = await cargarRed(); setLista(barajar(red.nombres).slice(0, RONDAS)); setAciertos([]); setFallo(false); ronda(0); } catch { setFallo(true); }
  };
  const total = aciertos.filter(Boolean).length;
  if (fase === "inicio" || fase === "final") return (
    <div className="mx-auto max-w-md space-y-4 text-center">
      {fase === "final" && (
        <>
          <p className="titulo text-3xl" role="status">La IA ha reconocido {total} de {RONDAS}</p>
          <ul className="mx-auto max-w-xs text-left">{lista.map((l, i) => <li key={l} className="flex justify-between border-b border-tinta/20 py-1.5"><span>{mayus(l)}</span><b>{aciertos[i] ? "Reconocido" : "No lo vio"}</b></li>)}</ul>
          <Compartir texto={`La IA ha reconocido ${total} de mis ${RONDAS} dibujos ${aciertos.map((a) => (a ? "🟩" : "⬜")).join("")}`} ruta="/juegos/dibuja-y-la-ia-adivina" />
        </>
      )}
      {fase === "inicio" && <p className="text-lg">Te pedimos {RONDAS} dibujos y tienes {SEG} segundos para cada uno. La IA va diciendo lo que cree ver.</p>}
      {fallo && <p role="alert" className="font-semibold text-rojo">No se ha podido cargar la IA. Mira tu conexión y vuelve a darle.</p>}
      <Boton tipo="fuerte" onClick={empezar}>{fase === "final" ? "Jugar otra vez" : "Empezar a dibujar"}</Boton>
      {fase === "final" && <p><Link className="enlace" href="/juegos/caliente-o-frio">Probar otro juego con IA: caliente o frío</Link></p>}
    </div>
  );
  return (
    <div className="mx-auto max-w-md">
      <div className="mb-2 flex items-end justify-between gap-3"><p className="titulo text-2xl">Dibuja {art(lista[r])}{TAMBIEN[lista[r]] ? ` (${TAMBIEN[lista[r]]})` : ""}</p><p className="font-semibold tabular-nums">{quedan} s</p></div>
      <div className="relative bg-white">
        <Pizarra etiqueta={`Pizarra: dibuja ${art(lista[r])}`} limpiar={limpiar} alCambiar={async (t) => { const i = await mirar(t); if (fase === "ronda" && i[0]?.nombre === lista[r] && i[0].p > 0.3) cerrar(true); }} />
        {fase === "pausa" && (
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-yema p-3" role="status">
            <b>{aciertos[r] ? `Lo tengo: ${art(lista[r])}` : "Se acabó el tiempo"}</b>
            <Boton tipo="fuerte" autoFocus onClick={() => (r + 1 < RONDAS ? ronda(r + 1) : setFase("final"))}>{r + 1 < RONDAS ? "Siguiente" : "Ver resultado"}</Boton>
          </div>
        )}
      </div>
      <p className="min-h-14 bg-tinta px-4 py-3 font-semibold text-white">{error ? "La IA no responde. Mira tu conexión." : ideas.length ? `Veo ${ideas.slice(0, 3).map((i) => art(i.nombre)).join(", ")}…` : "Todavía no veo nada"}</p>
      <div className="mt-3 flex justify-between"><span className="font-semibold">Dibujo {r + 1} de {RONDAS}</span>{fase === "ronda" && <Boton onClick={() => { setLimpiar(limpiar + 1); setIdeas([]); }}>Borrar</Boton>}</div>
    </div>
  );
}
