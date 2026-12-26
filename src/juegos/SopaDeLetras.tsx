"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { TEMAS_SOPA } from "@/data/sopas";
import { azar, barajar, marcarHecho, modulo, numeroDeDia, sinTildes } from "@/lib/diario";
import { Boton, Compartir, SoloNavegador, reloj, useReloj } from "./ui";

const DIR = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];
export type Puesta = { palabra: string; celdas: number[] };

export function generarSopa(palabras: readonly string[], semilla: number, lado = 12): { letras: string[]; puestas: Puesta[] } {
  const r = azar(semilla);
  for (;;) {
    const g: string[] = Array(lado * lado).fill("");
    const puestas: Puesta[] = [];
    for (const p of barajar(palabras, r).slice(0, 10).sort((a, b) => b.length - a.length)) {
      const w = sinTildes(p).replace(/[^a-zñ]/g, "");
      for (let k = 0; k < 300; k++) {
        const [dx, dy] = DIR[Math.floor(r() * 8)];
        const x = Math.floor(r() * lado), y = Math.floor(r() * lado);
        const fx = x + dx * (w.length - 1), fy = y + dy * (w.length - 1);
        if (fx < 0 || fy < 0 || fx >= lado || fy >= lado) continue;
        const c = [...w].map((_, i) => (y + dy * i) * lado + x + dx * i);
        if (c.some((q, i) => g[q] && g[q] !== w[i])) continue;
        c.forEach((q, i) => { g[q] = w[i]; });
        puestas.push({ palabra: p, celdas: c });
        break;
      }
    }
    if (puestas.length < Math.min(10, palabras.length)) continue;
    return { letras: g.map((l) => l || "aaeeiioorsntlcdmupbg"[Math.floor(r() * 20)]), puestas };
  }
}

const COLORES = ["#FFC400", "#FF9CC6", "#7FE0C4", "#A9B0FF", "#FFB08A"];

function Juego() {
  const [dia] = useState(numeroDeDia);
  const [tema, setTema] = useState(() => modulo(dia, TEMAS_SOPA.length));
  const [semilla, setSemilla] = useState(dia);
  const lado = 12;
  const { letras, puestas } = useMemo(() => generarSopa(TEMAS_SOPA[tema].palabras, semilla), [tema, semilla]);
  const [halladas, setHalladas] = useState<string[]>([]);
  const [desde, setDesde] = useState<number | null>(null);
  const [hasta, setHasta] = useState<number | null>(null);
  const arrastra = useRef(false);
  const s = useReloj(halladas.length < puestas.length, `${tema}-${semilla}`);
  const fin = halladas.length === puestas.length;
  const diario = semilla === dia;

  useEffect(() => { if (fin && diario) marcarHecho("sopa-de-letras"); }, [fin, diario]);

  const linea = (a: number, b: number): number[] => {
    const ax = a % lado, ay = (a / lado) | 0, dx = (b % lado) - ax, dy = ((b / lado) | 0) - ay;
    const n = Math.max(Math.abs(dx), Math.abs(dy));
    if (n && dx && dy && Math.abs(dx) !== Math.abs(dy)) return [a];
    return Array.from({ length: n + 1 }, (_, i) => (ay + Math.sign(dy) * i) * lado + ax + Math.sign(dx) * i);
  };
  const comprobar = (a: number, b: number) => {
    const l = linea(a, b);
    if (l.length < 2) return false;
    const w = l.map((i) => letras[i]).join(""), v = [...w].reverse().join("");
    const p = puestas.find((x) => { const q = sinTildes(x.palabra).replace(/[^a-zñ]/g, ""); return (q === w || q === v) && !halladas.includes(x.palabra); });
    if (p) setHalladas((h) => [...h, p.palabra]);
    return !!p;
  };
  const celda = (e: React.PointerEvent) => {
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-i]");
    return el ? +el.dataset.i! : null;
  };
  const activas = new Set(desde !== null ? linea(desde, hasta ?? desde) : []);
  const color: Record<number, string> = {};
  halladas.forEach((h, k) => puestas.find((p) => p.palabra === h)?.celdas.forEach((c) => { color[c] = COLORES[k % 5]; }));

  return (
    <div className="mx-auto max-w-3xl">
      <label className="mb-3 flex items-center justify-center gap-2 font-semibold">Tema
        <select className="campo" value={tema} onChange={(e) => { setTema(+e.target.value); setSemilla(1000 + Math.floor(Math.random() * 1e7)); setHalladas([]); setDesde(null); }}>
          {TEMAS_SOPA.map((t, i) => <option key={t.nombre} value={i}>{t.nombre}</option>)}
        </select>
      </label>
      <div className="grid gap-5 md:grid-cols-[1fr_12rem]">
        <div className="sopa grid touch-none select-none bg-white p-2" style={{ gridTemplateColumns: `repeat(${lado}, 1fr)` }}
          onPointerDown={(e) => { const c = celda(e); if (c === null) return; e.currentTarget.setPointerCapture(e.pointerId); arrastra.current = true; if (desde !== null && desde !== c && comprobar(desde, c)) { setDesde(null); setHasta(null); arrastra.current = false; return; } setDesde(c); setHasta(c); }}
          onPointerMove={(e) => { if (!arrastra.current) return; const c = celda(e); if (c !== null) setHasta(c); }}
          onPointerUp={() => { arrastra.current = false; if (desde !== null && hasta !== null && hasta !== desde) { comprobar(desde, hasta); setDesde(null); setHasta(null); } }}
          onPointerCancel={() => { arrastra.current = false; setDesde(null); setHasta(null); }}>
          {letras.map((l, i) => (
            <span key={i} data-i={i} className="grid aspect-square place-items-center text-base font-bold uppercase sm:text-xl" style={{ background: activas.has(i) ? "#17155C" : color[i], color: activas.has(i) ? "#fff" : undefined }}>{l}</span>
          ))}
        </div>
        <div>
          <p className="mb-2 font-semibold tabular-nums" role="status">{fin ? `Completa en ${reloj(s)}` : `${halladas.length} de ${puestas.length}, ${reloj(s)}`}</p>
          <ul className="grid grid-cols-2 gap-x-4 gap-y-1 md:grid-cols-1">
            {puestas.map((p) => <li key={p.palabra} className={halladas.includes(p.palabra) ? "text-tinta/60 line-through" : "font-medium"}>{p.palabra}</li>)}
          </ul>
          <Boton className="mt-4 no-imprimir" onClick={() => { setSemilla(1000 + Math.floor(Math.random() * 1e7)); setHalladas([]); setDesde(null); }}>Otra sopa</Boton>
          <Boton className="mt-2 no-imprimir" onClick={() => window.print()}>Imprimir</Boton>
        </div>
      </div>
      {fin && <div className="mt-4"><Compartir texto={`Sopa de letras «${TEMAS_SOPA[tema].nombre}» completa en ${reloj(s)}`} ruta="/juegos/sopa-de-letras" /></div>}
    </div>
  );
}
export default function SopaDeLetras() {
  return <SoloNavegador alto={620}>{() => <Juego />}</SoloNavegador>;
}
