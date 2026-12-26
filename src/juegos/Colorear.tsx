"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { DIBUJOS } from "@/data/dibujos";
import { azar, barajar } from "@/lib/diario";
import { Boton, Compartir, Selector, SoloNavegador } from "./ui";

const PALETA = ["#E8261A", "#FF6B2C", "#FFC400", "#F7E96B", "#0FA37A", "#7FE0C4", "#2B36D9", "#8FC5FF", "#7A3FD1", "#FF9CC6", "#8A4B20", "#F3C9A0", "#17155C", "#9AA0B5", "#FFFFFF"];
type Forma = { d: string; grupo: number; giro?: number };
const f = (x: number) => x.toFixed(1);

/** Mandala por anillos: cada anillo repite un pétalo. Las formas del mismo anillo comparten grupo. */
export function mandala(semilla: number): Forma[] {
  const r = azar(semilla), n = [8, 10, 12][Math.floor(r() * 3)], S: Forma[] = [];
  let g = 0;
  const aro = (R: number) => S.push({ d: `M${200 - R} 200a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`, grupo: g++ });
  let R = 192;
  aro(R);
  while (R > 42) {
    const alto = 24 + r() * 22, dentro = Math.max(26, R - alto), k = R > 110 && r() > 0.5 ? n * 2 : n;
    const w = (Math.PI * dentro) / k, tipo = Math.floor(r() * 4), top = 200 - R + 2, bot = 200 - dentro;
    const gx = g++, gy = g++;
    for (let i = 0; i < k; i++) {
      const giro = (360 / k) * i;
      const m = (top + bot) / 2, b = [
        `M200 ${f(top)}C${f(200 + w * 1.3)} ${f(m)} ${f(200 + w)} ${f(bot)} 200 ${f(bot)}C${f(200 - w)} ${f(bot)} ${f(200 - w * 1.3)} ${f(m)} 200 ${f(top)}Z`,
        `M200 ${f(top)}L${f(200 + w * 0.95)} ${f(bot)}L${f(200 - w * 0.95)} ${f(bot)}Z`,
        `M${f(200 - w * 0.95)} ${f(bot)}A${f(w * 0.95)} ${f(bot - top)} 0 0 1 ${f(200 + w * 0.95)} ${f(bot)}Z`,
        `M200 ${f(top)}L${f(200 + w * 0.8)} ${f(m)}L200 ${f(bot)}L${f(200 - w * 0.8)} ${f(m)}Z`,
      ][tipo];
      S.push({ d: b, grupo: gx, giro });
      const q = Math.min(w * 0.36, (bot - top) * 0.2), cy = tipo === 1 || tipo === 2 ? bot - q * 1.5 : m + (tipo ? 0 : q * 0.6);
      S.push({ d: `M${f(200 - q)} ${f(cy)}a${f(q)} ${f(q)} 0 1 0 ${f(2 * q)} 0a${f(q)} ${f(q)} 0 1 0 ${f(-2 * q)} 0`, grupo: gy, giro });
    }
    R = dentro; aro(R);
  }
  aro(14);
  return S;
}
type Modo = "libre" | "numeros" | "navidad";
type Rotulo = { x: number; y: number; r: number } | null;
/** Busca en cada forma el punto visible más alejado de sus bordes, para escribir ahí el número. */
function rotulos(formas: Forma[]): Rotulo[] {
  const N = 100, q = 400 / N, id = new Int16Array(N * N).fill(-1), g = document.createElement("canvas").getContext("2d")!;
  const P = formas.map((x) => { const p = new Path2D(x.d); if (!x.giro) return p; const o = new Path2D(); o.addPath(p, new DOMMatrix().translate(200, 200).rotate(x.giro).translate(-200, -200)); return o; });
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let k = P.length - 1; k >= 0; k--) if (g.isPointInPath(P[k], (x + 0.5) * q, (y + 0.5) * q)) { id[y * N + x] = k; break; }
  const d = new Int16Array(N * N);
  for (let paso = 1, cambia = true; cambia && paso < 60; paso++) {
    cambia = false;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = y * N + x;
      if (d[i]) continue;
      let borde = x === 0 || y === 0 || x === N - 1 || y === N - 1;
      for (let a = -1; a <= 1 && !borde; a++) for (let b = -1; b <= 1; b++) { const k = i + a * N + b; if (id[k] !== id[i] || (d[k] && d[k] < paso)) { borde = true; break; } }
      if (borde) { d[i] = paso; cambia = true; }
    }
  }
  const out: Rotulo[] = formas.map(() => null);
  for (let i = 0; i < N * N; i++) { const k = id[i]; if (k >= 0 && (!out[k] || d[i] > out[k]!.r)) out[k] = { x: ((i % N) + 0.5) * q, y: (Math.floor(i / N) + 0.5) * q, r: d[i] }; }
  return out.map((o) => o && { ...o, r: o.r * q });
}

function Juego({ modo }: { modo: Modo }) {
  const lista = Object.entries(DIBUJOS).filter(([, d]) => (modo === "navidad" ? d.navidad : modo === "libre" ? !d.navidad : true)).map(([k, d]) => [k, d.nombre] as [string, string]);
  if (modo !== "navidad") lista.unshift(["mandala", "Mandala"]);
  const [num, setNum] = useState(modo === "numeros");
  const [que, setQue] = useState<string>(modo === "numeros" ? "gato" : lista[0][0]);
  const [semilla, setSemilla] = useState(() => Math.floor(Math.random() * 1e8));
  const [color, setColor] = useState(PALETA[1]);
  const [pint, setPint] = useState<Record<number, string>>({});
  const [hist, setHist] = useState<Record<number, string>[]>([]);
  const [todo, setTodo] = useState(true);
  const [aviso, setAviso] = useState("");
  const svg = useRef<SVGSVGElement>(null);
  const formas: Forma[] = useMemo(() => (que === "mandala" ? mandala(semilla) : DIBUJOS[que].formas.map((d, i) => ({ d, grupo: i }))), [que, semilla]);
  // Color que le toca a cada forma en «por números»; las piezas diminutas vienen ya pintadas
  const plan = useMemo(() => {
    if (!num) return null;
    const r = azar(semilla + 7), col = barajar(PALETA.slice(0, 12), r).slice(0, 8);
    const tinte = que === "mandala" ? formas.map((x) => col[x.grupo % 8]) : DIBUJOS[que].tinte;
    return { tinte, rot: rotulos(formas).map((x) => (x && x.r >= 7 ? x : null)) };
  }, [num, que, semilla, formas]);
  const paleta = plan ? [...new Set(plan.tinte.filter((_, i) => plan.rot[i]))] : PALETA;
  const elegido = paleta.includes(color) || !plan ? color : paleta[0];
  const relleno = (i: number) => pint[i] ?? (plan && !plan.rot[i] ? plan.tinte[i] : "#fff");
  const faltan = (c: string) => plan!.tinte.filter((t, i) => t === c && plan!.rot[i] && !pint[i]).length;
  const acabado = !!plan && paleta.every((c) => !faltan(c));
  useEffect(() => { if (!aviso) return; const t = setTimeout(() => setAviso(""), 1800); return () => clearTimeout(t); }, [aviso]);
  const poner = (n: Record<number, string>) => { setHist((h) => [...h.slice(-99), pint]); setPint(n); };
  const pintar = (i: number) => {
    if (plan) {
      if (!plan.rot[i] || pint[i]) return;
      if (plan.tinte[i] !== elegido) { setAviso(`Ahí va el ${paleta.indexOf(plan.tinte[i]) + 1}`); return; }
    }
    const n = { ...pint };
    formas.forEach((x, k) => { if (k === i || (todo && que === "mandala" && x.grupo === formas[i].grupo)) n[k] = elegido; });
    poner(n);
  };
  const cambiar = (q: string) => { setQue(q); setSemilla(Math.floor(Math.random() * 1e8)); setPint({}); setHist([]); setAviso(""); };
  const descargar = () => {
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement("canvas"); cv.width = cv.height = 1200;
      const g = cv.getContext("2d")!; g.fillStyle = "#fff"; g.fillRect(0, 0, 1200, 1200); g.drawImage(img, 0, 0, 1200, 1200);
      const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = `${que}-viralisima.png`; a.click();
    };
    const s = svg.current!.cloneNode(true) as SVGSVGElement; s.setAttribute("width", "1200"); s.setAttribute("height", "1200");
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(s))}`;
  };
  return (
    <div>
      <nav aria-label="Más para colorear" className="no-imprimir mb-4 flex flex-wrap justify-center gap-x-5">
        {([["/colorear", "Mandalas y dibujos", "libre"], ["/colorear/por-numeros", "Por números", "numeros"], ["/colorear/navidad", "Navidad", "navidad"]] as const).map(([h, t, m]) => <Link key={h} href={h} aria-current={m === modo ? "page" : undefined} className={`py-2 font-bold ${m === modo ? "" : "underline underline-offset-4"}`}>{t}</Link>)}
      </nav>
      <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[1fr_14rem]">
        <div>
          <div className="no-imprimir mb-3"><Selector etiqueta="Dibujo" valor={que} cambiar={cambiar} opciones={lista} /></div>
          <svg ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" className="block w-full bg-white" role="img" aria-label={`Dibujo para colorear: ${que === "mandala" ? que : DIBUJOS[que].nombre}`}>
            {formas.map((x, i) => <path key={i} d={x.d} transform={x.giro ? `rotate(${x.giro} 200 200)` : undefined} fill={relleno(i)} stroke="#17155C" strokeWidth={que === "mandala" ? 1.6 : 3} strokeLinejoin="round" onClick={() => pintar(i)} style={{ cursor: "pointer" }} />)}
            {plan?.rot.map((o, i) => o && !pint[i] && <text key={`n${i}`} x={o.x} y={o.y} fontSize={Math.min(20, Math.max(9, o.r * 1.15))} fontWeight="700" fontFamily="Arial, sans-serif" fill={plan.tinte[i] === elegido ? "#C8200E" : "#17155C"} textAnchor="middle" dominantBaseline="central" pointerEvents="none">{paleta.indexOf(plan.tinte[i]) + 1}</text>)}
          </svg>
        </div>
        <div className="no-imprimir space-y-4">
          {plan && <p className="min-h-6 font-semibold" role="status">{acabado ? "Dibujo terminado" : aviso || `Toca las zonas con el ${paleta.indexOf(elegido) + 1}`}</p>}
          <div className="grid grid-cols-8 gap-1.5 md:grid-cols-5" role="group" aria-label="Colores">
            {paleta.map((p, i) => <button key={p} type="button" aria-label={plan ? `Color ${i + 1}, faltan ${faltan(p)} zonas` : p === "#FFFFFF" ? "Goma (blanco)" : `Color ${p}`} aria-pressed={p === elegido} onClick={() => setColor(p)} className={`grid aspect-square place-items-center rounded-full border-2 border-tinta font-extrabold ${p === elegido ? "outline outline-4 outline-offset-2 outline-tinta" : ""}`} style={{ background: p, color: ["#17155C", "#2B36D9", "#8A4B20", "#7A3FD1", "#E8261A"].includes(p) ? "#fff" : "#17155C" }}>{plan ? (faltan(p) ? i + 1 : "✓") : ""}</button>)}
            {!plan && <label className="grid aspect-square cursor-pointer place-items-center rounded-full border-2 border-dashed border-tinta text-xl font-bold" title="Otro color">+<input type="color" className="sr-only" value={color} onChange={(e) => setColor(e.target.value.toUpperCase())} aria-label="Elegir otro color" /></label>}
          </div>
          {modo === "navidad" && <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[#2B36D9]" checked={num} onChange={(e) => { setNum(e.target.checked); setPint({}); setHist([]); }} /> Colorear por números</label>}
          {que === "mandala" && <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[#2B36D9]" checked={todo} onChange={(e) => setTodo(e.target.checked)} /> Pintar el anillo entero</label>}
          <div className="flex flex-wrap gap-2">
            <Boton disabled={!hist.length} onClick={() => { setPint(hist[hist.length - 1]); setHist((h) => h.slice(0, -1)); }}>Deshacer</Boton>
            {!plan && <Boton onClick={() => { const col = barajar(PALETA.slice(0, 12)); const n: Record<number, string> = {}; formas.forEach((x, i) => { n[i] = col[x.grupo % 12]; }); poner(n); }}>Colores al azar</Boton>}
            {que === "mandala" && <Boton onClick={() => cambiar("mandala")}>Otro mandala</Boton>}
            <Boton onClick={() => window.print()}>Imprimir</Boton>
            <Boton tipo="fuerte" onClick={descargar}>Guardar imagen</Boton>
          </div>
          {acabado && <Compartir texto="He terminado un dibujo por números" ruta="/colorear/por-numeros" />}
        </div>
      </div>
      {plan && <ol className="mx-auto mt-4 hidden max-w-4xl flex-wrap gap-4 print:flex">{paleta.map((p, i) => <li key={p} className="flex items-center gap-2 font-bold">{i + 1}<span className="h-6 w-10 border-2 border-tinta" style={{ background: p, printColorAdjust: "exact" }} /></li>)}</ol>}
    </div>
  );
}
export default function Colorear({ modo = "libre" }: { modo?: Modo }) {
  return <SoloNavegador alto={620}>{() => <Juego modo={modo} />}</SoloNavegador>;
}
