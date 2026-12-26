"use client";
import { useMemo, useRef, useState } from "react";
import { azar, barajar } from "@/lib/diario";
import { Boton, Selector, SoloNavegador } from "./ui";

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
const c = (x: number, y: number, r: number, ry = r) => `M${x - r} ${y}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0`;
const DIBUJOS: Record<string, string[]> = {
  pez: ["M0 0H400V400H0Z", "M0 330Q60 300 120 330T240 330T360 330T400 325V400H0Z", "M265 200L370 120Q345 200 370 280Z", "M60 200Q150 80 285 200Q150 320 60 200Z", "M150 133Q200 60 235 155Q195 128 150 133Z", "M165 270Q190 330 220 250Q195 270 165 270Z", "M160 145Q195 200 160 255L190 245Q225 200 190 155Z", "M210 163Q240 200 210 237L235 226Q255 200 235 174Z", c(110, 185, 16), c(107, 185, 7), c(60, 120, 13), c(85, 85, 9), c(45, 70, 17)],
  casa: ["M0 0H400V400H0Z", c(335, 70, 34), "M0 290Q100 240 200 290T400 280V400H0Z", c(75, 210, 48, 55), "M65 255H85V330H65Z", "M130 170H310V330H130Z", "M110 170L220 80L330 170Z", "M265 85H290V145H265Z", "M195 245H245V330H195Z", c(235, 290, 4), "M145 195H185V235H145Z", "M255 195H295V235H255Z", c(220, 135, 17), "M195 330H245L290 400H150Z", "M30 90a25 20 0 0 1 45-10a22 20 0 0 1 40 12a16 16 0 0 1-10 28H40a18 16 0 0 1-10-30Z", c(345, 330, 9), c(330, 322, 9), c(338, 345, 9), c(338, 333, 7)],
  cohete: ["M0 0H400V400H0Z", c(330, 85, 45), "M262 100Q330 60 398 70Q330 120 262 100Z", "M170 290L200 390L230 290Z", "M182 290L200 350L218 290Z", "M150 220Q95 250 105 315L160 285Z", "M250 220Q305 250 295 315L240 285Z", "M200 30Q275 130 245 290H155Q125 130 200 30Z", "M200 30Q232 72 243 120H157Q168 72 200 30Z", c(200, 165, 27), c(200, 165, 17), "M152 250H248L245 290H155Z", ...[[60, 70], [90, 170], [330, 230], [50, 350], [350, 350]].map(([x, y]) => `M${x} ${y - 17}l5 12h13l-10 8 4 13-12-8-12 8 4-13-10-8h13Z`)],
  mariposa: ["M0 0H400V400H0Z", "M195 190Q120 40 50 80Q10 150 80 200Q130 225 195 200Z", "M205 190Q280 40 350 80Q390 150 320 200Q270 225 205 200Z", "M195 205Q110 210 90 270Q90 340 150 320Q190 290 195 215Z", "M205 205Q290 210 310 270Q310 340 250 320Q210 290 205 215Z", c(95, 130, 26), c(305, 130, 26), c(145, 165, 14), c(255, 165, 14), c(135, 270, 20), c(265, 270, 20), "M190 130Q200 115 210 130L212 290Q200 320 188 290Z", c(200, 115, 16), "M192 102Q180 60 160 55L164 48Q188 55 198 100Z", "M208 102Q220 60 240 55L236 48Q212 55 202 100Z"],
  gato: ["M0 0H400V400H0Z", "M285 330Q370 320 350 230Q345 205 325 215Q335 290 275 295Z", c(200, 290, 95, 85), "M115 75L130 175L190 125Z", "M285 75L270 175L210 125Z", "M128 97L138 160L172 130Z", "M272 97L262 160L228 130Z", c(200, 175, 82, 70), c(168, 165, 18, 20), c(232, 165, 18, 20), c(168, 168, 7, 14), c(232, 168, 7, 14), "M188 192H212L200 206Z", c(182, 215, 20, 14), c(218, 215, 20, 14), c(200, 305, 50, 52), c(155, 365, 30, 16), c(245, 365, 30, 16), "M140 235Q200 265 260 235L257 250Q200 280 143 250Z", c(200, 268, 12)],
};
type Que = "mandala" | keyof typeof DIBUJOS;

function Juego() {
  const [que, setQue] = useState<string>("mandala");
  const [semilla, setSemilla] = useState(() => Math.floor(Math.random() * 1e8));
  const [color, setColor] = useState(PALETA[1]);
  const [pint, setPint] = useState<Record<number, string>>({});
  const [hist, setHist] = useState<Record<number, string>[]>([]);
  const [todo, setTodo] = useState(true);
  const svg = useRef<SVGSVGElement>(null);
  const formas: Forma[] = useMemo(() => (que === "mandala" ? mandala(semilla) : DIBUJOS[que].map((d, i) => ({ d, grupo: i }))), [que, semilla]);
  const poner = (n: Record<number, string>) => { setHist((h) => [...h.slice(-99), pint]); setPint(n); };
  const pintar = (i: number) => {
    const n = { ...pint };
    formas.forEach((x, k) => { if (k === i || (todo && que === "mandala" && x.grupo === formas[i].grupo)) n[k] = color; });
    poner(n);
  };
  const cambiar = (q: string) => { setQue(q); setSemilla(Math.floor(Math.random() * 1e8)); setPint({}); setHist([]); };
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
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[1fr_14rem]">
      <div>
        <div className="no-imprimir mb-3"><Selector etiqueta="Dibujo" valor={que as Que} cambiar={cambiar} opciones={[["mandala", "Mandala"], ["gato", "Gato"], ["mariposa", "Mariposa"], ["pez", "Pez"], ["cohete", "Cohete"], ["casa", "Casa"]]} /></div>
        <svg ref={svg} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" className="block w-full bg-white" role="img" aria-label={`Dibujo para colorear: ${que}`}>
          {formas.map((x, i) => <path key={i} d={x.d} transform={x.giro ? `rotate(${x.giro} 200 200)` : undefined} fill={pint[i] ?? "#fff"} stroke="#17155C" strokeWidth={que === "mandala" ? 1.6 : 3} strokeLinejoin="round" onClick={() => pintar(i)} style={{ cursor: "pointer" }} />)}
        </svg>
      </div>
      <div className="no-imprimir space-y-4">
        <div className="grid grid-cols-8 gap-1.5 md:grid-cols-5" role="group" aria-label="Colores">
          {PALETA.map((p) => <button key={p} type="button" aria-label={p === "#FFFFFF" ? "Goma (blanco)" : `Color ${p}`} aria-pressed={p === color} onClick={() => setColor(p)} className={`aspect-square rounded-full border-2 border-tinta ${p === color ? "outline outline-4 outline-offset-2 outline-tinta" : ""}`} style={{ background: p }} />)}
          <label className="grid aspect-square cursor-pointer place-items-center rounded-full border-2 border-dashed border-tinta text-xl font-bold" title="Otro color">+<input type="color" className="sr-only" value={color} onChange={(e) => setColor(e.target.value.toUpperCase())} aria-label="Elegir otro color" /></label>
        </div>
        {que === "mandala" && <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[#2B36D9]" checked={todo} onChange={(e) => setTodo(e.target.checked)} /> Pintar el anillo entero</label>}
        <div className="flex flex-wrap gap-2">
          <Boton disabled={!hist.length} onClick={() => { setPint(hist[hist.length - 1]); setHist((h) => h.slice(0, -1)); }}>Deshacer</Boton>
          <Boton onClick={() => { const col = barajar(PALETA.slice(0, 12)); const n: Record<number, string> = {}; formas.forEach((x, i) => { n[i] = col[x.grupo % 12]; }); poner(n); }}>Colores al azar</Boton>
          {que === "mandala" && <Boton onClick={() => cambiar("mandala")}>Otro mandala</Boton>}
          <Boton onClick={() => window.print()}>Imprimir</Boton>
          <Boton tipo="fuerte" onClick={descargar}>Guardar imagen</Boton>
        </div>
      </div>
    </div>
  );
}
export default function Colorear() {
  return <SoloNavegador alto={620}>{() => <Juego />}</SoloNavegador>;
}
