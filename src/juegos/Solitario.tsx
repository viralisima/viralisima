"use client";
// Klondike de toda la vida. Se juega tocando la carta: va sola al mejor sitio. También se puede elegir carta y destino.
import { useEffect, useState } from "react";
import { azar, barajar, guardar, leer } from "@/lib/diario";
import { Boton, Compartir, Selector, SoloNavegador, reloj, useReloj } from "./ui";

export type Carta = { id: number; palo: number; valor: number; vista: boolean };
export type Mesa = { mazo: Carta[]; descarte: Carta[]; pilas: Carta[][]; bases: Carta[][] };
type Sitio = { zona: "pila" | "base" | "descarte"; i: number; j: number };

const PALOS = ["♠", "♥", "♣", "♦"];
const NOMBRE_PALO = ["picas", "corazones", "tréboles", "diamantes"];
const letra = (v: number) => (v === 1 ? "A" : v === 11 ? "J" : v === 12 ? "Q" : v === 13 ? "K" : String(v));
const roja = (c: Carta) => c.palo % 2 === 1;

export function repartir(semilla: number): Mesa {
  const m = barajar(Array.from({ length: 52 }, (_, i) => ({ id: i, palo: (i / 13) | 0, valor: (i % 13) + 1, vista: false })), azar(semilla));
  const pilas = Array.from({ length: 7 }, (_, i) => m.splice(0, i + 1).map((c, k) => ({ ...c, vista: k === i })));
  return { mazo: m, descarte: [], pilas, bases: [[], [], [], []] };
}
const cabePila = (c: Carta, p: Carta[]) => (p.length ? p[p.length - 1].vista && roja(p[p.length - 1]) !== roja(c) && p[p.length - 1].valor === c.valor + 1 : c.valor === 13);
const cabeBase = (c: Carta, b: Carta[], i: number) => c.palo === i && c.valor === b.length + 1;

/** Lleva las cartas de un sitio a otro. Devuelve null si la jugada no vale. */
export function mover(m: Mesa, de: Sitio, a: { zona: "pila" | "base"; i: number }): Mesa | null {
  const origen = de.zona === "pila" ? m.pilas[de.i] : de.zona === "base" ? m.bases[de.i] : m.descarte;
  const grupo = de.zona === "pila" ? origen.slice(de.j) : origen.slice(-1);
  if (!grupo.length || !grupo[0].vista) return null;
  if (a.zona === "base" ? grupo.length !== 1 || !cabeBase(grupo[0], m.bases[a.i], a.i) : (de.zona === "pila" && de.i === a.i) || !cabePila(grupo[0], m.pilas[a.i])) return null;
  const resto = origen.slice(0, origen.length - grupo.length);
  const n: Mesa = { mazo: m.mazo, descarte: m.descarte, pilas: [...m.pilas], bases: [...m.bases] };
  if (de.zona === "pila") n.pilas[de.i] = resto.map((c, k) => (k === resto.length - 1 ? { ...c, vista: true } : c));
  else if (de.zona === "base") n.bases[de.i] = resto;
  else n.descarte = resto;
  if (a.zona === "pila") n.pilas[a.i] = [...n.pilas[a.i], ...grupo];
  else n.bases[a.i] = [...n.bases[a.i], ...grupo];
  return n;
}

function CartaVista({ c, elegida, onClick, estilo }: { c: Carta; elegida?: boolean; onClick?: () => void; estilo?: React.CSSProperties }) {
  if (!c.vista) return <div className="carta carta-dorso" style={estilo} aria-hidden="true" />;
  return (
    <button type="button" onClick={onClick} style={estilo} aria-label={`${letra(c.valor)} de ${NOMBRE_PALO[c.palo]}`} className={`carta ${roja(c) ? "text-rojo" : "text-tinta"} ${elegida ? "carta-elegida" : ""}`}>
      <span className="absolute left-[8%] top-[4%] text-[clamp(.7rem,2.9vw,1.15rem)] font-extrabold leading-none">{letra(c.valor)}{PALOS[c.palo]}</span>
      <span className="absolute bottom-[4%] right-[8%] text-[clamp(1.1rem,5vw,2.2rem)] leading-none" aria-hidden="true">{PALOS[c.palo]}</span>
    </button>
  );
}

function Juego() {
  const [mesa, setMesa] = useState<Mesa>(() => leer<Mesa | null>("vl_solitario", null) ?? repartir(Math.floor(Math.random() * 1e9)));
  const [historia, setHistoria] = useState<Mesa[]>([]);
  const [sel, setSel] = useState<Sitio | null>(null);
  const [ronda, setRonda] = useState(0);
  const [robo, setRobo] = useState<"1" | "3">(() => leer("vl_solitario_robo", "1"));
  const [aviso, setAviso] = useState("");
  const gana = mesa.bases.every((b) => b.length === 13);
  const s = useReloj(!gana, ronda);

  useEffect(() => { guardar("vl_solitario", gana ? null : mesa); }, [mesa, gana]);

  const aplicar = (n: Mesa) => { setHistoria((h) => [...h.slice(-199), mesa]); setMesa(n); setSel(null); setAviso(""); };
  const automatica = (de: Sitio): Mesa | null => {
    for (let i = 0; i < 4 && de.zona !== "base"; i++) { const n = mover(mesa, de, { zona: "base", i }); if (n) return n; }
    const reyYaEnFondo = de.zona === "pila" && de.j === 0 && mesa.pilas[de.i][0]?.valor === 13;
    const orden = [0, 1, 2, 3, 4, 5, 6].sort((a, b) => Number(!mesa.pilas[a].length) - Number(!mesa.pilas[b].length));
    for (const i of orden) { if (reyYaEnFondo && !mesa.pilas[i].length) continue; const n = mover(mesa, de, { zona: "pila", i }); if (n) return n; }
    return null;
  };
  const tocar = (de: Sitio, destino?: { zona: "pila" | "base"; i: number }) => {
    if (sel && destino && !(sel.zona === de.zona && sel.i === de.i)) {
      const n = mover(mesa, sel, destino);
      if (n) return aplicar(n);
    }
    if (sel && sel.zona === de.zona && sel.i === de.i && sel.j === de.j) return setSel(null);
    const n = sel ? null : automatica(de);
    if (n) aplicar(n);
    else { setSel(de); setAviso(sel ? "" : "Esa carta no tiene sitio ahora"); }
  };
  const robar = () => {
    if (!mesa.mazo.length) { if (mesa.descarte.length) aplicar({ ...mesa, mazo: [...mesa.descarte].reverse().map((c) => ({ ...c, vista: false })), descarte: [] }); return; }
    const n = Math.min(+robo, mesa.mazo.length);
    aplicar({ ...mesa, mazo: mesa.mazo.slice(0, -n), descarte: [...mesa.descarte, ...mesa.mazo.slice(-n).reverse().map((c) => ({ ...c, vista: true }))] });
  };
  const nueva = (r = robo) => { setRobo(r); guardar("vl_solitario_robo", r); setMesa(repartir(Math.floor(Math.random() * 1e9))); setHistoria([]); setSel(null); setAviso(""); setRonda((x) => x + 1); };
  const subirTodas = () => {
    let m = mesa, cambio = true, algo = false;
    while (cambio) {
      cambio = false;
      const sitios: Sitio[] = [{ zona: "descarte", i: 0, j: 0 }, ...m.pilas.map((p, i) => ({ zona: "pila" as const, i, j: p.length - 1 }))];
      for (const d of sitios) for (let i = 0; i < 4; i++) { const n = mover(m, d, { zona: "base", i }); if (n) { m = n; cambio = algo = true; break; } }
    }
    if (algo) aplicar(m); else setAviso("Ahora no se puede subir ninguna");
  };
  const elegida = (z: Sitio["zona"], i: number, j: number) => !!sel && sel.zona === z && sel.i === i && (z !== "pila" || j >= sel.j);
  const top = mesa.descarte.slice(-1)[0];
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex flex-wrap items-center justify-center gap-3">
        <Selector etiqueta="Cartas que se roban" valor={robo} cambiar={(v) => nueva(v)} opciones={[["1", "Robar 1"], ["3", "Robar 3"]]} />
        <span className="font-semibold tabular-nums">{reloj(s)}, {historia.length} jugadas</span>
      </div>
      <div className="tapete">
        <div className="grid grid-cols-7 gap-[1.2%]">
          <button type="button" onClick={robar} aria-label={mesa.mazo.length ? `Robar, quedan ${mesa.mazo.length}` : "Volver a empezar el mazo"} className={`carta ${mesa.mazo.length ? "carta-dorso" : "carta-hueco text-3xl"}`}>{mesa.mazo.length ? "" : "↻"}</button>
          {top ? <CartaVista c={top} elegida={elegida("descarte", 0, 0)} onClick={() => tocar({ zona: "descarte", i: 0, j: 0 })} /> : <div className="carta carta-hueco" />}
          <div />
          {mesa.bases.map((b, i) => b.length ? (
            <CartaVista key={i} c={b[b.length - 1]} elegida={elegida("base", i, 0)} onClick={() => tocar({ zona: "base", i, j: 0 }, { zona: "base", i })} />
          ) : (
            <button key={i} type="button" className="carta carta-hueco text-2xl" aria-label={`Base de ${NOMBRE_PALO[i]}, vacía`} onClick={() => { if (sel) { const n = mover(mesa, sel, { zona: "base", i }); if (n) aplicar(n); } }}>{PALOS[i]}</button>
          ))}
        </div>
        <div className="mt-[3%] grid min-h-[20rem] grid-cols-7 items-start gap-[1.2%]">
          {mesa.pilas.map((p, i) => (
            <div key={i} className="grid">
              {!p.length && <button type="button" className="carta carta-hueco" aria-label={`Columna ${i + 1}, vacía`} onClick={() => { if (sel) { const n = mover(mesa, sel, { zona: "pila", i }); if (n) aplicar(n); } }} />}
              {p.map((c, j) => (
                <CartaVista key={c.id} c={c} elegida={elegida("pila", i, j)} onClick={() => tocar({ zona: "pila", i, j }, { zona: "pila", i })} estilo={j ? { marginTop: p[j - 1].vista ? "-98%" : "-126%" } : undefined} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <p className="my-3 min-h-6 text-center font-semibold" role="status">{gana ? `Solitario terminado en ${reloj(s)}` : aviso}</p>
      <div className="flex flex-wrap justify-center gap-2">
        {!gana && <Boton disabled={!historia.length} onClick={() => { setMesa(historia[historia.length - 1]); setHistoria((h) => h.slice(0, -1)); setSel(null); }}>Deshacer</Boton>}
        {!gana && <Boton onClick={subirTodas}>Subir las que se pueda</Boton>}
        <Boton tipo={gana ? "fuerte" : "normal"} onClick={() => nueva()}>Partida nueva</Boton>
      </div>
      {gana && <div className="mt-3"><Compartir texto={`He terminado el solitario en ${reloj(s)}`} ruta="/juegos/solitario" /></div>}
    </div>
  );
}
export default function Solitario() {
  return <SoloNavegador alto={620}>{() => <Juego />}</SoloNavegador>;
}
