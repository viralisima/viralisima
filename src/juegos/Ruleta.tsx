"use client";
import { useRef, useState } from "react";
import { guardar, leer } from "@/lib/diario";
import { Boton, Compartir, SoloNavegador } from "./ui";

const COLOR = ["#FFC400", "#FF9CC6", "#7FE0C4", "#A9B0FF", "#FF9A6B", "#FFFFFF"];
const MODELOS: [string, string[]][] = [
  ["Sí o no", ["Sí", "No"]], ["Números del 1 al 10", Array.from({ length: 10 }, (_, i) => String(i + 1))], ["Letras", [..."ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"]],
  ["Colores", ["Rojo", "Azul", "Verde", "Amarillo", "Naranja", "Morado", "Rosa", "Negro"]], ["¿Qué cenamos?", ["Pizza", "Tacos", "Tortilla", "Hamburguesa", "Pasta", "Sushi", "Ensalada", "Lo que haya"]], ["Nombres", ["Ana", "Luis", "Marta", "Pablo"]],
];
function entero(n: number): number { // sin sesgo
  const a = new Uint32Array(1), tope = Math.floor(4294967296 / n) * n;
  do crypto.getRandomValues(a); while (a[0] >= tope);
  return a[0] % n;
}
const pt = (a: number, r: number) => `${100 + r * Math.sin(a)} ${100 - r * Math.cos(a)}`;

function Juego() {
  const [texto, setTexto] = useState(() => leer("vl_ruleta", MODELOS[0][1].join("\n")));
  const [giro, setGiro] = useState(0);
  const [gira, setGira] = useState(false);
  const [sale, setSale] = useState<string | null>(null);
  const [quitar, setQuitar] = useState(false);
  const [salidos, setSalidos] = useState<string[]>([]);
  const pendiente = useRef(-1);
  const ops = texto.split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 60);
  const cambiar = (t: string) => { if (gira) return; setTexto(t); guardar("vl_ruleta", t); setSale(null); };
  const parar = () => {
    const i = pendiente.current; if (i < 0) return;
    pendiente.current = -1; setGira(false); setSale(ops[i]); setSalidos((s) => [ops[i], ...s].slice(0, 20));
  };
  const girar = () => {
    if (gira || ops.length < 2) return;
    let lista = ops;
    if (quitar && sale) { const k = ops.indexOf(sale); if (k >= 0 && ops.length > 2) { lista = ops.filter((_, i) => i !== k); setTexto(lista.join("\n")); guardar("vl_ruleta", lista.join("\n")); } }
    const i = entero(lista.length), paso = 360 / lista.length;
    const meta = 360 - (i + 0.15 + Math.random() * 0.7) * paso;
    pendiente.current = i; setSale(null); setGira(true);
    setGiro((g) => g - (g % 360) + 360 * 5 + meta);
    // por si el navegador no avisa del final de la animación (movimiento reducido)
    setTimeout(() => { if (pendiente.current >= 0) document.getElementById("rueda")?.dispatchEvent(new Event("transitionend", { bubbles: true })); }, 4600);
  };
  const n = ops.length;
  return (
    <div className="mx-auto grid max-w-4xl gap-8 md:grid-cols-[1fr_16rem]">
      <div className="text-center">
        <div className="relative mx-auto max-w-md">
          <div className="absolute left-1/2 top-[-6px] z-10 h-0 w-0 -translate-x-1/2 border-x-[16px] border-t-[30px] border-x-transparent border-t-rojo" aria-hidden="true" />
          <svg id="rueda" viewBox="0 0 200 200" className="block w-full" aria-hidden="true" onTransitionEnd={parar} style={{ transform: `rotate(${giro}deg)`, transition: gira ? "transform 4.2s cubic-bezier(.12,.7,.1,1)" : "none" }}>
            {n === 1 ? <circle cx="100" cy="100" r="96" fill={COLOR[0]} /> : ops.map((o, i) => {
              const a = (i * 2 * Math.PI) / n, b = ((i + 1) * 2 * Math.PI) / n, m = ((i + 0.5) * 360) / n;
              const c = COLOR[i === n - 1 && n % 6 === 1 ? 3 : i % 6];
              return (
                <g key={i}><path d={`M100 100 L${pt(a, 96)} A96 96 0 ${b - a > Math.PI ? 1 : 0} 1 ${pt(b, 96)} Z`} fill={c} stroke="#17155C" strokeWidth={n > 30 ? 0.5 : 1.2} />
                  <text transform={`rotate(${m} 100 100) translate(100 ${n > 2 ? 9 : 40}) ${n > 2 ? "rotate(90)" : ""}`} textAnchor={n > 2 ? "start" : "middle"} dominantBaseline="middle" fontSize={n > 30 ? 5 : n > 14 ? 7 : n > 2 ? 10 : 20} fontWeight="700" fill="#17155C">{o.length > 14 ? `${o.slice(0, 13)}…` : o}</text></g>
              );
            })}
            <circle cx="100" cy="100" r="96" fill="none" stroke="#17155C" strokeWidth="4" /><circle cx="100" cy="100" r="9" fill="#17155C" />
          </svg>
        </div>
        <p className="titulo my-4 min-h-10 break-words text-4xl" role="status">{sale ?? (gira ? "…" : "")}</p>
        <Boton tipo="fuerte" className="!px-10 !text-lg" disabled={gira || n < 2} onClick={girar}>Girar la ruleta</Boton>
        {n < 2 && <p className="mt-2 font-semibold text-rojo">Escribe al menos dos opciones.</p>}
        {sale && <div className="mt-4"><Compartir texto={`La ruleta ha hablado: ${sale}`} ruta="/ruleta" /></div>}
      </div>
      <div>
        <label className="block font-semibold">Opciones, una por línea
          <textarea className="campo mt-1 h-52 w-full" value={texto} disabled={gira} onChange={(e) => cambiar(e.target.value)} />
        </label>
        <label className="mt-2 flex min-h-11 items-center gap-2"><input type="checkbox" className="h-5 w-5 accent-[#2B36D9]" checked={quitar} onChange={(e) => setQuitar(e.target.checked)} /> Quitar la que sale en cada tirada</label>
        <p className="mt-3 font-semibold">Ruletas ya hechas</p>
        <div className="mt-1 flex flex-wrap gap-1.5">{MODELOS.map(([t, o]) => <button key={t} type="button" disabled={gira} className="ficha" onClick={() => cambiar(o.join("\n"))}>{t}</button>)}</div>
        {salidos.length > 1 && <p className="mt-4"><b>Han salido:</b> {salidos.join(", ")}</p>}
      </div>
    </div>
  );
}
export default function Ruleta() {
  return <SoloNavegador alto={560}>{() => <Juego />}</SoloNavegador>;
}
