"use client";
import { useMemo, useState } from "react";
import { guardar, leer } from "@/lib/diario";
import { TABLEROS, libre, mezclar, nuevo, pareja, type Tamano } from "@/motor/mahjong";
import { Boton, Compartir, Selector, SoloNavegador, reloj, useReloj } from "./ui";

const T = "#17155C", R = "#C8200E", V = "#0B7A5C", A = "#2B36D9";
const PUNTOS: Record<number, [number, number][]> = {
  1: [[15, 20]], 2: [[15, 11], [15, 29]], 3: [[8, 10], [15, 20], [22, 30]], 4: [[9, 11], [21, 11], [9, 29], [21, 29]], 5: [[8, 10], [22, 10], [15, 20], [8, 30], [22, 30]],
  6: [[9, 9], [21, 9], [9, 20], [21, 20], [9, 31], [21, 31]], 7: [[7, 8], [14, 11], [21, 14], [9, 23], [21, 23], [9, 32], [21, 32]], 8: [[9, 7], [21, 7], [9, 15.7], [21, 15.7], [9, 24.3], [21, 24.3], [9, 33], [21, 33]], 9: [7, 15, 23].flatMap((x) => [9, 20, 31].map((y) => [x, y] as [number, number])),
};
const NOMBRE = (c: number) => (c < 9 ? `${c + 1} de círculos` : c < 18 ? `${c - 8} de bambú` : c < 27 ? `${c - 17} de caracteres` : c < 31 ? `viento ${["este", "sur", "oeste", "norte"][c - 27]}` : c < 34 ? `dragón ${["rojo", "verde", "blanco"][c - 31]}` : c === 34 ? "flor" : "estación");
/** Dibujo de la cara en una ficha de 30×40. `v` distingue las cuatro flores y las cuatro estaciones. */
function Cara({ c, v }: { c: number; v: number }) {
  const t = (s: string, tam: number, col: string, y = 21) => <text x="15" y={y} fontSize={tam} fontWeight="900" fill={col} textAnchor="middle" dominantBaseline="central">{s}</text>;
  if (c < 9) return <>{PUNTOS[c + 1].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r={c === 0 ? 10 : c < 6 ? 4.6 : 3.6} fill={[A, R, V][i % 3]} /><circle cx={x} cy={y} r={c === 0 ? 4 : 1.5} fill="#fff" /></g>)}</>;
  if (c < 18) return <>{PUNTOS[c - 8].map(([x, y], i) => <g key={i} transform={`translate(${x} ${y})`}><rect x="-2.1" y={c === 9 ? -13 : c < 15 ? -5.4 : -3.9} width="4.2" height={c === 9 ? 26 : c < 15 ? 10.8 : 7.8} rx="2" fill={i % 3 === 1 ? R : V} /><path d="M-3 0h6" stroke={T} strokeWidth="1.2" /></g>)}</>;
  if (c < 27) return <>{t(String(c - 17), 21, A, 15)}<path d="M7 29h16M10 34h10" stroke={R} strokeWidth="2.6" strokeLinecap="round" /></>;
  if (c < 31) return t("ESON"[c - 27], 25, T);
  if (c === 33) return <rect x="6" y="7" width="18" height="26" fill="none" stroke={A} strokeWidth="3" />;
  if (c < 34) return <><path d={c === 31 ? "M15 6L23 20L15 34L7 20Z" : "M15 6Q25 14 15 34Q5 14 15 6Z"} fill={c === 31 ? R : V} /><circle cx="15" cy="20" r="3.4" fill="#fff" /></>;
  return t((c === 34 ? ["🌸", "🌻", "🌹", "🌷"] : ["🌱", "☀️", "🍂", "❄️"])[v % 4], 20, T);
}
type G = { t: Tamano; cara: number[]; viva: boolean[]; orden: [number, number][]; s: number };
const crear = (t: Tamano): G => ({ t, cara: nuevo(t, Math.random), viva: TABLEROS[t].map(() => true), orden: [], s: 0 });

function Juego() {
  const [g, setG] = useState<G>(() => { const x = leer<G | null>("vl_mahjong", null); return x && x.viva.length === TABLEROS[x.t]?.length && x.viva.some(Boolean) ? x : crear("pequeno"); });
  const [id, setId] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [pista, setPista] = useState<[number, number] | null>(null);
  const [aviso, setAviso] = useState("");
  const L = TABLEROS[g.t], quedan = g.viva.filter(Boolean).length, fin = !quedan;
  const s = useReloj(!fin, id) + g.s;
  const hay = useMemo(() => pareja(L, g.viva, g.cara), [L, g]);
  const pon = (n: G) => { setG(n); guardar("vl_mahjong", { ...n, s }); setSel(null); setPista(null); setAviso(""); };
  const empezar = (t: Tamano) => { const n = crear(t); setG(n); guardar("vl_mahjong", n); setId((x) => x + 1); setSel(null); setPista(null); setAviso(""); };
  const tocar = (i: number) => {
    if (!libre(L, g.viva, i)) { setAviso("Esa está bloqueada: necesita un lado libre y nada encima"); return; }
    if (sel === i) { setSel(null); return; }
    if (sel === null || g.cara[sel] !== g.cara[i]) { setSel(i); setAviso(sel === null ? "" : "No son iguales"); return; }
    pon({ ...g, viva: g.viva.map((v, k) => v && k !== sel && k !== i), orden: [...g.orden, [sel, i]] });
  };
  const orden = useMemo(() => L.map((_, i) => i).sort((a, b) => L[a].z - L[b].z || L[a].y - L[b].y || L[a].x - L[b].x), [L]);
  const w = Math.max(...L.map((l) => l.x)) + 2, h = Math.max(...L.map((l) => l.y)) + 2, D = 4;
  return (
    <div className="mx-auto max-w-3xl">
      <Selector etiqueta="Tamaño" valor={g.t} cambiar={empezar} opciones={[["pequeno", "Pequeño, 72"], ["mediano", "Mediano, 112"], ["tortuga", "Tortuga, 144"]]} />
      <p className="my-3 text-center font-semibold tabular-nums" role="status">{fin ? `Mesa limpia en ${reloj(s)}` : aviso || (hay ? `Quedan ${quedan} fichas, ${reloj(s)}` : "No queda ninguna pareja libre. Mezcla las fichas para seguir")}</p>
      {!fin && <svg viewBox={`-17 -17 ${w * 15 + 23} ${h * 20 + 23}`} className="mx-auto block w-full select-none" style={{ maxWidth: g.t === "tortuga" ? 760 : 560 }} role="group" aria-label="Fichas de mahjong">
        {orden.filter((i) => g.viva[i]).map((i) => {
          const l = L[i], lib = libre(L, g.viva, i), on = sel === i || pista?.includes(i);
          return (
            <g key={i} transform={`translate(${l.x * 15 - l.z * D} ${l.y * 20 - l.z * D})`} onClick={() => tocar(i)} role="button" tabIndex={lib ? 0 : -1} aria-label={`${NOMBRE(g.cara[i])}${lib ? "" : ", bloqueada"}`} aria-pressed={sel === i} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tocar(i); } }} style={{ cursor: "pointer" }}>
              <rect x={D} y={D} width="30" height="40" rx="3" fill={T} />
              <rect x=".5" y=".5" width="29" height="39" rx="3" fill={on ? "#FFC400" : lib ? "#fff" : "#CBD0EE"} stroke={T} strokeWidth="1" />
              <Cara c={g.cara[i]} v={i} />
            </g>
          );
        })}
      </svg>}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {!fin && <><Boton disabled={!g.orden.length} onClick={() => { const u = g.orden[g.orden.length - 1]; pon({ ...g, viva: g.viva.map((v, k) => v || u.includes(k)), orden: g.orden.slice(0, -1) }); }}>Deshacer</Boton>
          <Boton disabled={!hay} onClick={() => { setPista(hay); setSel(null); }}>Una pista</Boton>
          <Boton tipo={hay ? "normal" : "fuerte"} onClick={() => { const c = mezclar(L, g.viva, g.cara, Math.random); if (c) pon({ ...g, cara: c, orden: [] }); else setAviso("Las que quedan están unas encima de otras: no hay salida. Deshaz o empieza otra"); }}>Mezclar</Boton></>}
        <Boton tipo={fin ? "fuerte" : "normal"} onClick={() => empezar(g.t)}>Partida nueva</Boton>
      </div>
      {fin && <div className="mt-3"><Compartir texto={`He limpiado un mahjong de ${L.length} fichas en ${reloj(s)}`} ruta="/juegos/mahjong" /></div>}
    </div>
  );
}
export default function Mahjong() { return <SoloNavegador alto={600}>{() => <Juego />}</SoloNavegador>; }
