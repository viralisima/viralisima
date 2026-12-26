"use client";
import { useEffect, useRef, useState } from "react";
import { guardar, leer } from "@/lib/diario";
import { H, I, W, avanzar, empezar, posicion, type Dir, type Juego as J } from "@/motor/gato";
import { audio, nota } from "./sonido";
import { Boton, Compartir, SoloNavegador } from "./ui";

const T = "#17155C", LED = ["#E8261A", "#FF9CC6", "#7FE0C4", "#FFC400"];
function gato(g: CanvasRenderingContext2D, x: number, y: number, u: number, d: Dir, boca: number) {
  g.save(); g.translate(x, y); if (d === 2) g.scale(-1, 1); else if (d === 1) g.rotate(Math.PI / 2); else if (d === 3) g.rotate(-Math.PI / 2);
  const r = u * 0.56; g.fillStyle = "#FF6B2C"; g.strokeStyle = T; g.lineWidth = u * 0.08; g.lineJoin = "round";
  for (const k of [-0.62, 0.08]) { g.beginPath(); g.moveTo(r * (k - 0.12), -r * 0.7); g.lineTo(r * (k + 0.2), -r * 1.4); g.lineTo(r * (k + 0.52), -r * 0.72); g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); g.arc(0, 0, r, boca, Math.PI * 2 - boca); g.lineTo(r * 0.1, 0); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = "#fff"; g.beginPath(); g.arc(r * 0.18, -r * 0.44, r * 0.24, 0, 7); g.fill(); g.fillStyle = T; g.beginPath(); g.arc(r * 0.26, -r * 0.44, r * 0.12, 0, 7); g.fill();
  g.beginPath(); g.moveTo(-r * 0.75, -r * 0.1); g.lineTo(-r * 0.35, -r * 0.05); g.moveTo(-r * 0.72, r * 0.2); g.lineTo(-r * 0.35, r * 0.15); g.stroke(); g.restore();
}
function Partida() {
  const [v, setV] = useState({ puntos: 0, vidas: 3, nivel: 1, fin: false, viva: false });
  const [rec, setRec] = useState(() => leer("vl_gato", 0));
  const [son, setSon] = useState(true), [pausa, setPausa] = useState(false);
  const lienzo = useRef<HTMLCanvasElement>(null), j = useRef<J | null>(null), op = useRef({ son, pausa });
  useEffect(() => { op.current = { son, pausa }; }, [son, pausa]);
  const gira = (d: Dir) => { if (j.current) j.current.gato.quiere = d; };
  const nueva = () => { audio(); j.current = empezar(); setPausa(false); setV({ puntos: 0, vidas: 3, nivel: 1, fin: false, viva: true }); lienzo.current?.scrollIntoView({ block: "center", behavior: "smooth" }); };
  useEffect(() => {
    const cv = lienzo.current!, g = cv.getContext("2d")!; let id = 0, ult = 0, visto = "", alt = 0;
    const muestra = empezar(1, 0, 3, 4);
    const pintar = (q: J, t: number) => {
      const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth; if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round((w * r * H) / W); }
      const u = cv.width / W; g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height);
      const col = q.estado === "pasa" && Math.floor(t / 180) % 2 ? "#FF6B2C" : ["#2B36D9", "#0B7A5C", "#C8200E", "#7A3FD1"][(q.nivel - 1) % 4];
      g.fillStyle = col;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (q.muro[I(x, y)]) { const m = u * 0.14, D = x < W - 1 && q.muro[I(x + 1, y)], A = y < H - 1 && q.muro[I(x, y + 1)]; g.beginPath(); g.roundRect(x * u + m, y * u + m, u - 2 * m, u - 2 * m, u * 0.22); g.fill(); if (D) g.fillRect(x * u + u * 0.5, y * u + m, u, u - 2 * m); if (A) g.fillRect(x * u + m, y * u + u * 0.5, u - 2 * m, u); }
      }
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = q.cosa[I(x, y)], X = (x + 0.5) * u, Y = (y + 0.5) * u; if (c === 1) { g.fillStyle = "#8A4B20"; g.beginPath(); g.arc(X, Y, u * 0.13, 0, 7); g.fill(); } else if (c === 2) { const s = u * (0.34 + 0.05 * Math.sin(t / 160)); g.fillStyle = "#FF9CC6"; g.strokeStyle = T; g.lineWidth = u * 0.06; g.beginPath(); g.arc(X, Y, s, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(X - s * 0.6, Y, s * 0.9, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(X + s * 0.7, Y, s * 0.9, 2.3, 4); g.stroke(); } }
      g.fillStyle = "#CBD0EE"; g.beginPath(); g.arc(9.5 * u, 9.5 * u, u * 0.34, 0, 7); g.fill();
      if (q.pez > 0) { const X = 9.5 * u, Y = 15.5 * u; g.fillStyle = "#8FC5FF"; g.strokeStyle = T; g.lineWidth = u * 0.06; g.beginPath(); g.moveTo(X + u * 0.15, Y); g.lineTo(X + u * 0.45, Y - u * 0.25); g.lineTo(X + u * 0.45, Y + u * 0.25); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(X - u * 0.1, Y, u * 0.35, u * 0.22, 0, 0, 7); g.fill(); g.stroke(); }
      for (const o of q.robots) {
        const [px, py] = posicion(o), X = (px + 0.5) * u, Y = (py + 0.5) * u, huye = o.estado === "huye", off = o.estado === "apagado";
        g.globalAlpha = off ? 0.45 : 1; g.fillStyle = huye ? (q.ovillo < 2 && Math.floor(t / 150) % 2 ? "#fff" : "#8FC5FF") : T; g.strokeStyle = T; g.lineWidth = u * 0.07;
        g.beginPath(); g.arc(X, Y, u * 0.52, 0, 7); g.fill(); g.stroke(); g.strokeStyle = huye ? T : LED[o.tipo]; g.lineWidth = u * 0.1; g.beginPath(); g.arc(X, Y, u * 0.36, 0, 7); g.stroke();
        g.fillStyle = huye ? T : LED[o.tipo]; const [dx, dy] = [[1, 0], [0, 1], [-1, 0], [0, -1]][o.d]; g.beginPath(); g.arc(X + dx * u * 0.14 - u * 0.1, Y + dy * u * 0.14, u * 0.07, 0, 7); g.arc(X + dx * u * 0.14 + u * 0.1, Y + dy * u * 0.14, u * 0.07, 0, 7); g.fill(); g.globalAlpha = 1;
      }
      const [gx, gy] = posicion(q.gato); if (!(q.estado === "pillado" && Math.floor(t / 120) % 2)) gato(g, (gx + 0.5) * u, (gy + 0.5) * u, u, q.gato.d, q.gato.quieto ? 0.25 : 0.1 + 0.5 * Math.abs(Math.sin(t / 70)));
      // Al salir por una gatera se ve entrar por el otro lado
      if (gx < 0 || gx > W - 1) gato(g, (gx + 0.5 + (gx < 0 ? W : -W)) * u, (gy + 0.5) * u, u, q.gato.d, 0.4);
    };
    const ciclo = (t: number) => {
      id = requestAnimationFrame(ciclo); const q = j.current, dt = Math.min(0.05, ult ? (t - ult) / 1000 : 0); ult = t;
      if (q && !op.current.pausa && !document.hidden) for (let k = 0; k < 2; k++) {
        avanzar(q, dt / 2);
        if (q.suceso && op.current.son) { if (q.suceso === "come") nota((alt = 1 - alt) ? 330 : 294, 0.05, "square", 0.025); else if (q.suceso === "ovillo") nota(220, 0.35, "triangle", 0.12, 0, 880); else if (q.suceso === "golpe") nota(180, 0.25, "square", 0.07, 0, 720); else if (q.suceso === "pez") nota(660, 0.25, "triangle", 0.12, 0, 1320); else if (q.suceso === "pillado") nota(440, 0.7, "sawtooth", 0.07, 0, 60); else if (q.suceso === "nivel") [523, 659, 784].forEach((f, i) => setTimeout(() => nota(f, 0.2, "square", 0.05), i * 120)); }
        const c = `${q.puntos}|${q.vidas}|${q.nivel}|${q.estado === "fin"}`;
        if (c !== visto) { visto = c; const fin = q.estado === "fin"; setV({ puntos: q.puntos, vidas: q.vidas, nivel: q.nivel, fin, viva: !fin }); if (fin) setRec((r) => { const m = Math.max(r, q.puntos); guardar("vl_gato", m); return m; }); }
      }
      pintar(q ?? muestra, t);
    };
    id = requestAnimationFrame(ciclo);
    const K: Record<string, Dir> = { ArrowRight: 0, KeyD: 0, ArrowDown: 1, KeyS: 1, ArrowLeft: 2, KeyA: 2, ArrowUp: 3, KeyW: 3 };
    const tecla = (e: KeyboardEvent) => { if (e.code in K && j.current && j.current.estado !== "fin") { e.preventDefault(); gira(K[e.code]); } };
    addEventListener("keydown", tecla); return () => { cancelAnimationFrame(id); removeEventListener("keydown", tecla); };
  }, []);
  const dedo = useRef<[number, number] | null>(null);
  const F = ({ d, t, c }: { d: Dir; t: string; c: string }) => <button type="button" aria-label={t} className={`tecla !h-14 text-2xl ${c}`} onPointerDown={(e) => { e.preventDefault(); gira(d); }}>{"→↓←↑"[d]}</button>;
  return (
    <div className="mx-auto max-w-md">
      <p className="mb-2 flex justify-between font-semibold tabular-nums" role="status"><span>{v.puntos} puntos</span><span>Nivel {v.nivel}</span><span>Vidas: {v.vidas}</span></p>
      <div className="relative">
        <canvas ref={lienzo} className={`block w-full border-[3px] border-tinta ${v.viva ? "touch-none" : ""}`} style={{ aspectRatio: `${W}/${H}` }} role="img" aria-label="Laberinto del gato glotón"
          onPointerDown={(e) => { dedo.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => { const o = dedo.current; if (!o) return; const x = e.clientX - o[0], y = e.clientY - o[1]; if (Math.max(Math.abs(x), Math.abs(y)) < 18) return; gira(Math.abs(x) > Math.abs(y) ? (x > 0 ? 0 : 2) : y > 0 ? 1 : 3); dedo.current = [e.clientX, e.clientY]; }} onPointerUp={() => { dedo.current = null; }} />
        {!v.viva && <div className="absolute inset-0 grid place-content-center gap-3 bg-white/85 p-6 text-center"><p className="titulo text-3xl">{v.fin ? `${v.puntos} puntos` : "¿Listo para la cena?"}</p><p className="font-semibold">{v.fin ? `Llegaste al nivel ${v.nivel}. Tu récord: ${rec}` : "Desliza el dedo o usa las flechas"}</p><Boton tipo="fuerte" className="mx-auto" onClick={nueva}>{v.fin ? "Otra partida" : "Jugar"}</Boton></div>}
      </div>
      <div className="mx-auto mt-3 grid max-w-60 grid-cols-3 gap-1.5 md:hidden"><F d={3} t="Arriba" c="col-start-2" /><F d={2} t="Izquierda" c="col-start-1" /><F d={1} t="Abajo" c="" /><F d={0} t="Derecha" c="" /></div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">{v.viva && <Boton aria-pressed={pausa} onClick={() => setPausa(!pausa)}>{pausa ? "Seguir" : "Pausa"}</Boton>}<Boton aria-pressed={son} onClick={() => setSon(!son)}>Sonido: {son ? "sí" : "no"}</Boton></div>
      {v.fin && <div className="mt-3"><Compartir texto={`He hecho ${v.puntos} puntos con el gato glotón (nivel ${v.nivel})`} ruta="/juegos/gato-gloton" /></div>}
    </div>
  );
}
export default function Gato() { return <SoloNavegador alto={620}>{() => <Partida />}</SoloNavegador>; }
