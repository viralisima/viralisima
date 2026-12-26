"use client";
import { useEffect, useRef, useState } from "react";
import { DIBUJOS, pintado } from "@/data/dibujos";
import { azar, barajar } from "@/lib/diario";
import { cortar } from "@/motor/piezas";
import { Boton, Compartir, Selector, SoloNavegador, reloj, useReloj } from "./ui";

type Sitio = { x: number; y: number; ok: boolean };
const NIV = [["3", "9 piezas"], ["4", "16"], ["5", "25"], ["7", "49"]] as const;
type N = (typeof NIV)[number][0];

/** Cuadra la imagen en un cuadrado de 900 px. No sale del navegador. */
function preparar(src: string): Promise<string> {
  return new Promise((si, no) => {
    const im = new Image();
    im.onerror = no;
    im.onload = () => { const l = Math.min(im.width, im.height), c = document.createElement("canvas"); c.width = c.height = 900; c.getContext("2d")!.drawImage(im, (im.width - l) / 2, (im.height - l) / 2, l, l, 0, 0, 900, 900); si(c.toDataURL("image/jpeg", 0.88)); };
    im.src = src;
  });
}
function Juego() {
  const [ancha] = useState(() => window.matchMedia("(min-width: 768px)").matches);
  const [que, setQue] = useState("gato");
  const [n, setN] = useState<N>("3");
  const [sem, setSem] = useState(() => Math.floor(Math.random() * 1e8));
  const [foto, setFoto] = useState("");
  const [img, setImg] = useState("");
  const [mal, setMal] = useState(false);
  const [guia, setGuia] = useState(true);
  const piezas = cortar(Number(n), sem), l = 100 / Number(n);
  const W = ancha ? 172 : 100, H = ancha ? 100 : 160;
  const repartir = (s: number, k: N): { s: Sitio[]; orden: number[] } => {
    const r = azar(s + 3), m = Number(k), t = 100 / m, orden = barajar(cortar(m, s).map((_, i) => i), r);
    const zx = ancha ? 104 : 1, zy = ancha ? 1 : 104, zw = (ancha ? 67 : 98) - t, zh = (ancha ? 98 : 55) - t, col = ancha ? Math.ceil(m * 0.75) : m, fil = Math.ceil((m * m) / col);
    const sit: Sitio[] = []; orden.forEach((i, k2) => { const a = k2 % col, b = Math.floor(k2 / col); sit[i] = { x: zx + (col > 1 ? (zw * a) / (col - 1) : 0) + (r() - 0.5) * 2, y: zy + (fil > 1 ? (zh * b) / (fil - 1) : 0) + (r() - 0.5) * 2, ok: false }; });
    return { s: sit, orden };
  };
  const [e, setE] = useState(() => repartir(sem, n));
  const svg = useRef<SVGSVGElement>(null);
  const mano = useRef<{ i: number; dx: number; dy: number } | null>(null);
  const bien = e.s.filter((x) => x.ok).length, fin = bien === piezas.length;
  const s = useReloj(!fin && !!img, sem);
  useEffect(() => { let vivo = true; preparar(que === "foto" ? foto : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pintado(que))}`).then((x) => { if (vivo) { setImg(x); setMal(false); } }, () => { if (vivo) setMal(true); }); return () => { vivo = false; }; }, [que, foto]);
  // Sólo se frena el desplazamiento de la página cuando el dedo empieza sobre una pieza suelta
  useEffect(() => { const el = svg.current!; const f = (ev: TouchEvent) => { if ((ev.target as Element).closest("[data-suelta]")) ev.preventDefault(); }; el.addEventListener("touchstart", f, { passive: false }); return () => el.removeEventListener("touchstart", f); }, []);
  const nueva = (k: N = n) => { const z = Math.floor(Math.random() * 1e8); setN(k); setSem(z); setE(repartir(z, k)); };
  const punto = (ev: React.PointerEvent) => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse()); return p; };
  const coger = (ev: React.PointerEvent, i: number) => {
    if (e.s[i].ok) return;
    const p = punto(ev); mano.current = { i, dx: p.x - e.s[i].x, dy: p.y - e.s[i].y };
    svg.current!.setPointerCapture(ev.pointerId);
    setE({ ...e, orden: [...e.orden.filter((x) => x !== i), i] });
  };
  const llevar = (ev: React.PointerEvent) => {
    const m = mano.current; if (!m) return;
    const p = punto(ev), x = Math.max(-l / 2, Math.min(W - l / 2, p.x - m.dx)), y = Math.max(-l / 2, Math.min(H - l / 2, p.y - m.dy));
    setE((q) => ({ ...q, s: q.s.map((z, k) => (k === m.i ? { x, y, ok: false } : z)) }));
  };
  const soltar = () => {
    const m = mano.current; if (!m) return; mano.current = null;
    setE((q) => { const P = piezas[m.i], z = q.s[m.i]; return Math.hypot(z.x - P.c * l, z.y - P.f * l) < l * 0.3 ? { orden: [m.i, ...q.orden.filter((x) => x !== m.i)], s: q.s.map((y, k) => (k === m.i ? { x: P.c * l, y: P.f * l, ok: true } : y)) } : q; });
  };
  return (
    <div className="mx-auto max-w-4xl">
      <div className="space-y-2">
        <Selector etiqueta="Imagen" valor={que} cambiar={(q) => { setQue(q); nueva(); }} opciones={[...Object.entries(DIBUJOS).map(([k, d]) => [k, d.nombre] as [string, string]), ...(foto ? [["foto", "Tu foto"] as [string, string]] : [])]} />
        <Selector etiqueta="Piezas" valor={n} cambiar={(k) => nueva(k)} opciones={NIV} />
      </div>
      <p className="my-3 text-center font-semibold tabular-nums" role="status">{mal ? "Esa imagen no se puede abrir. Prueba con otra en JPG o PNG" : fin ? `Terminado en ${reloj(s)}` : `${bien} de ${piezas.length} en su sitio, ${reloj(s)}`}</p>
      <svg ref={svg} viewBox={fin ? "-1 -1 102 102" : `-1 -1 ${W + 2} ${H + 2}`} className={`mx-auto block w-full select-none ${fin ? "max-w-xl" : ""}`} onPointerMove={llevar} onPointerUp={soltar} onPointerCancel={soltar} role="group" aria-label="Rompecabezas: arrastra las piezas al tablero">
        <defs>{piezas.map((p, i) => <clipPath key={i} id={`pz${i}`}><path d={p.d} /></clipPath>)}</defs>
        <rect width="100" height="100" fill="#fff" stroke="#17155C" strokeWidth=".6" />
        {img && guia && !fin && <image href={img} width="100" height="100" opacity=".22" />}
        {img && e.orden.map((i) => { const p = piezas[i], q = e.s[i]; return (
          <g key={i} data-pieza={i} data-suelta={q.ok ? undefined : ""} transform={`translate(${(q.x - p.c * l).toFixed(2)} ${(q.y - p.f * l).toFixed(2)})`} onPointerDown={(ev) => coger(ev, i)} style={{ cursor: q.ok ? "default" : "grab" }}>
            <image href={img} width="100" height="100" clipPath={`url(#pz${i})`} /><path d={p.d} fill="transparent" stroke={fin ? "none" : "#17155C"} strokeWidth={q.ok ? 0.2 : 0.5} />
          </g>); })}
      </svg>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Boton aria-pressed={guia} onClick={() => setGuia(!guia)}>Ver el dibujo de fondo</Boton>
        <label className="boton cursor-pointer">Usar una foto mía<input type="file" accept="image/*" className="sr-only" onChange={(ev) => { const f = ev.target.files?.[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { setFoto(rd.result as string); setQue("foto"); nueva(); }; rd.readAsDataURL(f); }} /></label>
        <Boton tipo={fin ? "fuerte" : "normal"} onClick={() => nueva()}>Desordenar</Boton>
      </div>
      {fin && <div className="mt-3"><Compartir texto={`He montado un rompecabezas de ${piezas.length} piezas en ${reloj(s)}`} ruta="/juegos/rompecabezas" /></div>}
    </div>
  );
}
export default function Rompecabezas() { return <SoloNavegador alto={640}>{() => <Juego />}</SoloNavegador>; }
