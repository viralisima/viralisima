"use client";
import { useEffect, useRef, useState } from "react";
import { guardar, leer } from "@/lib/diario";
import { NIVELES, PASO, infinito, paso, salida, type Cubo, type Nivel } from "@/motor/salto";
import { audio, nota } from "./sonido";
import { Boton, Compartir, Selector, SoloNavegador } from "./ui";

type Cual = "0" | "1" | "2" | "inf";
const FONDO: Record<Cual, [string, string, string]> = { "0": ["#A9B0FF", "#2B36D9", "#17155C"], "1": ["#FF9CC6", "#C8200E", "#17155C"], "2": ["#7FE0C4", "#0B7A5C", "#17155C"], inf: ["#FFC400", "#FF6B2C", "#17155C"] };
// Melodía propia, un acorde por compás (16 bloques)
const BAJO = [55, 43.65, 65.41, 49], MEL = [[440, 523, 659, 523], [349, 440, 523, 440], [523, 659, 784, 659], [392, 494, 587, 740]];

function Juego() {
  const [cual, setCual] = useState<Cual>("0");
  const [prac, setPrac] = useState(false), [son, setSon] = useState(true);
  const [fase, setFase] = useState<"espera" | "juega" | "fin">("espera");
  const [rec, setRec] = useState<Record<string, number>>(() => leer("vl_salto", {}));
  const [info, setInfo] = useState({ p: 0, n: 1 });
  const lienzo = useRef<HTMLCanvasElement>(null), aprieta = useRef(false), manda = useRef<() => void>(() => {});
  const op = useRef({ prac, son }); useEffect(() => { op.current = { prac, son }; }, [prac, son]);

  useEffect(() => {
    const cv = lienzo.current!, g = cv.getContext("2d")!, [claro, medio, tinta] = FONDO[cual];
    const nuevo = (): Nivel => (cual === "inf" ? infinito(Math.floor(Math.random() * 1e6)) : NIVELES[Number(cual)]);
    let n = nuevo(), q: Cubo = salida(), viva = false, acaba = false, corte = 0, intento = 1, ult = 0, resto = 0, muerte = 0, tic = -1, id = 0, trozos: [number, number, number, number][] = [], mostrado = -1;
    const reinicia = () => { const x = op.current.prac && corte ? n.cortes[corte] : 0; if (!op.current.prac && cual === "inf") n = nuevo(); q = salida(x); tic = Math.floor(x / 2) - 1; muerte = 0; trozos = []; };
    const empieza = () => { audio(); if (viva) return; if (acaba) { intento = 1; corte = 0; acaba = false; } reinicia(); viva = true; ult = 0; resto = 0; setFase("juega"); };
    manda.current = empieza;
    const pintar = () => {
      const w = cv.clientWidth, h = cv.clientHeight, r = Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(w * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
      g.setTransform(r, 0, 0, r, 0, 0);
      const u = Math.min(h / 8.5, w / 9.5), sx = w * 0.24, sube = Math.max(0, q.y - 2.5) * u, sy = h - u * 1.7 + sube, X = (x: number) => sx + (x - q.x) * u, Y = (y: number) => sy - y * u;
      g.fillStyle = claro; g.fillRect(0, 0, w, h);
      const pul = 1 - ((q.x / 4) % 1); g.fillStyle = medio;
      for (let k = 0; k < 9; k++) { const b = u * (2 + (k % 3)); g.globalAlpha = 0.13 + (viva ? 0.07 * pul : 0); g.fillRect(((k * u * 3.4 - q.x * u * 0.25) % (u * 30.6) + u * 30.6) % (u * 30.6) - u * 4, sy - b, u * 2.2, b); }
      g.globalAlpha = 1;
      const a = Math.floor(q.x - sx / u) - 1, z = a + Math.ceil(w / u) + 3;
      for (let c = a; c <= z; c++) {
        if ((n.filas[5][c] ?? "#") === "#") { g.fillStyle = tinta; g.fillRect(X(c) - 0.5, Y(0), u + 1, h); }
        for (let f = 0; f < 5; f++) {
          const t = n.filas[4 - f][c];
          if (t === "#") { g.fillStyle = tinta; g.fillRect(X(c) - 0.5, Y(f + 1), u + 1, u + 0.5); g.fillStyle = medio; g.fillRect(X(c) - 0.5, Y(f + 1), u + 1, u * 0.14); }
          else if (t === "^") { g.fillStyle = "#fff"; g.strokeStyle = tinta; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(c + 0.08), Y(f)); g.lineTo(X(c + 0.5), Y(f + 0.92)); g.lineTo(X(c + 0.92), Y(f)); g.closePath(); g.fill(); g.stroke(); }
          else if (t === "o") { g.fillStyle = "#FFC400"; g.strokeStyle = tinta; g.lineWidth = 2.5; g.beginPath(); g.ellipse(X(c + 0.5), Y(f), u * 0.45, u * 0.3, 0, Math.PI, 0); g.fill(); g.stroke(); }
        }
      }
      if (cual !== "inf") { const m = n.ancho - 4; g.fillStyle = "#fff"; g.fillRect(X(m + 1), 0, u * 0.2, sy); }
      if (op.current.prac && corte) { g.fillStyle = "#0FA37A"; const x = X(n.cortes[corte]); g.fillRect(x, Y(1.6), 3, u * 1.6); g.beginPath(); g.moveTo(x, Y(1.6)); g.lineTo(x + u * 0.7, Y(1.3)); g.lineTo(x, Y(1)); g.fill(); }
      if (!q.muerto) { g.save(); g.translate(X(q.x + 0.5), Y(q.y + 0.5)); g.rotate((q.giro * Math.PI) / 180); g.fillStyle = "#FF6B2C"; g.strokeStyle = tinta; g.lineWidth = 3; g.fillRect(-u / 2, -u / 2, u, u); g.strokeRect(-u / 2 + 1, -u / 2 + 1, u - 2, u - 2); g.fillStyle = "#fff"; g.fillRect(-u * 0.24, -u * 0.22, u * 0.18, u * 0.24); g.fillRect(u * 0.1, -u * 0.22, u * 0.18, u * 0.24); g.fillStyle = tinta; g.fillRect(-u * 0.24, u * 0.16, u * 0.52, u * 0.1); g.restore(); }
      g.fillStyle = "#FF6B2C"; for (const [x, y] of trozos) g.fillRect(X(x), Y(y), u * 0.22, u * 0.22);
      if (cual !== "inf") { const p = Math.min(1, q.x / (n.ancho - 4)); g.fillStyle = "#fff"; g.fillRect(w * 0.2, 12, w * 0.6, 8); g.fillStyle = tinta; g.fillRect(w * 0.2, 12, w * 0.6 * p, 8); }
      else { g.fillStyle = tinta; g.font = `800 22px ${getComputedStyle(cv).fontFamily}`; g.textAlign = "center"; g.fillText(`${Math.floor(q.x)} m`, w / 2, 30); }
    };
    const musica = () => {
      const k = Math.floor(q.x / 2); if (k === tic) return; tic = k; if (!op.current.son) return;
      const c = Math.floor(k / 8) % 4, p = k % 8;
      if (p % 2 === 0) nota(130, 0.12, "sine", 0.22, 0, 42);
      nota(BAJO[c] * (p % 4 === 3 ? 2 : 1), 0.17, "sawtooth", 0.045);
      if (q.x > 28) nota(MEL[c][(p * (1 + (Math.floor(k / 32) % 2))) % 4] * (p === 6 ? 1.5 : 1), 0.13, "square", 0.022);
    };
    const pct = () => (cual === "inf" ? Math.floor(q.x) : Math.min(100, Math.floor((q.x / (n.ancho - 4)) * 100)));
    const apunta = () => { const p = pct(); if (!op.current.prac) setRec((r) => { if ((r[cual] ?? 0) >= p) return r; const s = { ...r, [cual]: p }; guardar("vl_salto", s); return s; }); };
    const ciclo = (t: number) => {
      id = requestAnimationFrame(ciclo);
      if (viva && !document.hidden) {
        resto += Math.min(0.05, ult ? (t - ult) / 1000 : 0);
        while (resto >= PASO) {
          resto -= PASO;
          if (q.muerto) { muerte += PASO; for (const o of trozos) { o[0] += o[2] * PASO; o[1] += o[3] * PASO; o[3] -= 30 * PASO; } if (muerte > 0.65) { intento++; setInfo({ p: 0, n: intento }); reinicia(); } continue; }
          q = paso(n, q, aprieta.current); musica();
          if (op.current.prac && q.suelo && q.y === 0) { const c = n.cortes.findLastIndex((x) => x <= q.x); if (c > corte && q.x - n.cortes[c] < 0.4) corte = c; }
          if (q.muerto) { if (op.current.son) nota(220, 0.35, "sawtooth", 0.09, 0, 40); trozos = Array.from({ length: 12 }, () => [q.x + 0.4, q.y + 0.4, (Math.random() - 0.3) * 9, Math.random() * 11]); apunta(); }
          if (q.fin) { viva = false; acaba = true; apunta(); if (op.current.son) [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => nota(f, 0.25, "square", 0.05), i * 110)); setInfo({ p: 100, n: intento }); setFase("fin"); }
        }
        const p = pct(); if (p !== mostrado && !q.muerto) { mostrado = p; }
      }
      ult = t; pintar();
    };
    id = requestAnimationFrame(ciclo);
    const tecla = (e: KeyboardEvent) => { if (!["Space", "ArrowUp", "KeyW"].includes(e.code) || /BUTTON|INPUT|A|SELECT/.test((e.target as Element).tagName)) return; e.preventDefault(); aprieta.current = e.type === "keydown"; if (e.type === "keydown" && !e.repeat) empieza(); };
    const suelta = () => { aprieta.current = false; };
    addEventListener("keydown", tecla); addEventListener("keyup", tecla); addEventListener("pointerup", suelta); addEventListener("pointercancel", suelta); addEventListener("blur", suelta);
    return () => { cancelAnimationFrame(id); removeEventListener("keydown", tecla); removeEventListener("keyup", tecla); removeEventListener("pointerup", suelta); removeEventListener("pointercancel", suelta); removeEventListener("blur", suelta); };
  }, [cual]);
  const cambia = (c: Cual) => { (document.activeElement as HTMLElement | null)?.blur(); setCual(c); setFase("espera"); setInfo({ p: 0, n: 1 }); };
  const nombre = cual === "inf" ? "Sin fin" : NIVELES[Number(cual)].nombre, mejor = rec[cual] ?? 0;
  return (
    <div className="mx-auto max-w-4xl">
      <Selector etiqueta="Nivel" valor={cual} cambiar={cambia} opciones={[["0", "1. Paseo"], ["1", "2. Azoteas"], ["2", "3. Vértigo"], ["inf", "Sin fin"]]} />
      <p className="my-3 text-center font-semibold tabular-nums" role="status">{fase === "fin" ? `Nivel superado${prac ? " en práctica" : ""}${info.n > 1 ? ` en ${info.n} intentos` : " a la primera"}` : `Intento ${info.n}. Tu mejor marca: ${mejor}${cual === "inf" ? " m" : " %"}`}</p>
      <div className="relative -mx-3 sm:mx-0">
        <canvas ref={lienzo} className="block h-[min(58vh,24rem)] w-full cursor-pointer touch-none select-none" aria-label={`Nivel ${nombre}. Toca para saltar`} role="img" onPointerDown={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); aprieta.current = true; manda.current(); }} onContextMenu={(e) => e.preventDefault()} />
        {fase !== "juega" && <div className="pointer-events-none absolute inset-x-0 top-1/4 text-center"><span className="titulo inline-block bg-white px-4 py-2 text-2xl">{fase === "fin" ? "Toca para repetir" : "Toca para empezar"}</span></div>}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2"><Boton aria-pressed={prac} onClick={() => setPrac(!prac)}>Modo práctica: {prac ? "sí" : "no"}</Boton><Boton aria-pressed={son} onClick={() => setSon(!son)}>Música: {son ? "sí" : "no"}</Boton></div>
      {fase === "fin" && !prac && <div className="mt-3"><Compartir texto={`He superado el nivel ${nombre} de Cubo saltarín en ${info.n} ${info.n === 1 ? "intento" : "intentos"}`} ruta="/juegos/cubo-saltarin" /></div>}
    </div>
  );
}
export default function Salto() { return <SoloNavegador alto={560}>{() => <Juego />}</SoloNavegador>; }
