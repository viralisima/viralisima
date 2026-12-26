"use client";
import { Chess, type Square } from "chess.js";
import { useEffect, useMemo, useRef, useState } from "react";
import { guardar, leer } from "@/lib/diario";
import { Boton, Compartir, Selector, SoloNavegador } from "./ui";

const FIG: Record<string, string> = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const NOM: Record<string, string> = { k: "rey", q: "dama", r: "torre", b: "alfil", n: "caballo", p: "peón" };
const NIV: [Nivel, string][] = [["facil", "Fácil"], ["medio", "Medio"], ["dificil", "Difícil"]];
type Nivel = "facil" | "medio" | "dificil";
type G = { pgn: string; nivel: Nivel; yo: "w" | "b" };

function Juego() {
  const [g] = useState(() => leer<G>("vl_ajedrez", { pgn: "", nivel: "facil", yo: "w" }));
  const [pgn, setPgn] = useState(g.pgn);
  const [nivel, setNivel] = useState<Nivel>(g.nivel);
  const [yo, setYo] = useState<"w" | "b">(g.yo);
  const [sel, setSel] = useState<Square | null>(null);
  const [corona, setCorona] = useState<{ from: Square; to: Square } | null>(null);
  const w = useRef<Worker | null>(null);
  const pedido = useRef(0);
  const j = useMemo(() => { const c = new Chess(); if (pgn) c.loadPgn(pgn); return c; }, [pgn]);
  const fin = j.isGameOver();
  const turnoIA = !fin && j.turn() !== yo;

  useEffect(() => { guardar("vl_ajedrez", { pgn, nivel, yo }); }, [pgn, nivel, yo]);
  useEffect(() => () => w.current?.terminate(), []);
  useEffect(() => {
    if (!turnoIA) return;
    w.current ??= new Worker(new URL("./ajedrez.worker.ts", import.meta.url), { type: "module" });
    const id = ++pedido.current;
    w.current.onmessage = (e) => {
      if (e.data.id !== pedido.current || !e.data.jugada) return;
      const c = new Chess(); if (pgn) c.loadPgn(pgn);
      c.move(e.data.jugada); setPgn(c.pgn());
    };
    w.current.postMessage({ id, fen: j.fen(), nivel });
    return () => { pedido.current++; };
  }, [turnoIA, pgn, nivel, j]);

  const jugar = (from: Square, to: Square, promotion?: string) => {
    const c = new Chess(); if (pgn) c.loadPgn(pgn);
    c.move({ from, to, promotion }); setPgn(c.pgn()); setSel(null); setCorona(null);
  };
  const destinos = sel ? j.moves({ square: sel, verbose: true }) : [];
  const tocar = (s: Square) => {
    if (turnoIA || fin) return;
    const m = destinos.find((x) => x.to === s);
    if (m) return m.promotion ? setCorona({ from: m.from, to: m.to }) : jugar(m.from, m.to);
    setSel(j.get(s)?.color === yo && s !== sel ? s : null);
  };
  const nueva = (n = nivel, c = yo) => { pedido.current++; setNivel(n); setYo(c); setPgn(""); setSel(null); setCorona(null); };
  const h = j.history({ verbose: true });
  const ult = h[h.length - 1];
  const filas = yo === "w" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const cols = yo === "w" ? [..."abcdefgh"] : [..."hgfedcba"];
  const gane = j.isCheckmate() && j.turn() !== yo;
  const estado = j.isCheckmate() ? (gane ? "Jaque mate. Has ganado" : "Jaque mate. Gana la máquina") : j.isDraw() ? "Tablas" : turnoIA ? "La máquina está pensando" : j.inCheck() ? "Te toca, y estás en jaque" : "Te toca";
  return (
    <div className="mx-auto max-w-lg">
      <Selector etiqueta="Nivel" opciones={NIV} valor={nivel} cambiar={(n) => { if (!h.length || fin) nueva(n); else setNivel(n); }} />
      <p className="my-3 text-center font-semibold" role="status">{estado}</p>
      <div className="relative mx-auto grid max-w-md grid-cols-8 border-[3px] border-tinta">
        {filas.flatMap((f) => cols.map((c) => {
          const s = `${c}${f}` as Square, p = j.get(s), clara = ("abcdefgh".indexOf(c) + f) % 2 === 0;
          const d = destinos.some((m) => m.to === s);
          return (
            <button key={s} type="button" onClick={() => tocar(s)} aria-label={`${s}${p ? `, ${NOM[p.type]} ${p.color === "w" ? "blanco" : "negro"}` : ""}${d ? ", puedes mover aquí" : ""}`}
              className="relative grid aspect-square place-items-center" style={{ background: s === sel ? "#FFC400" : ult && (ult.from === s || ult.to === s) ? "#FFE48A" : clara ? "#fff" : "#8F98F5" }}>
              {p && <span className="pieza" style={{ color: p.color === "w" ? "#fff" : "#17155C", WebkitTextStroke: p.color === "w" ? "1.6px #17155C" : "0" }}>{FIG[p.type] + "\uFE0E"}</span>}
              {d && <span className={`absolute rounded-full ${p ? "inset-1 border-4 border-mandarina" : "h-1/3 w-1/3 bg-mandarina"}`} />}
            </button>
          );
        }))}
        {corona && (
          <div className="absolute inset-0 grid place-content-center gap-3 bg-white/90 text-center">
            <p className="font-bold">¿En qué coronas el peón?</p>
            <div className="flex gap-2">{["q", "r", "b", "n"].map((t) => <Boton key={t} onClick={() => jugar(corona.from, corona.to, t)}>{NOM[t]}</Boton>)}</div>
          </div>
        )}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <Boton disabled={h.length < (yo === "w" ? 2 : 3) || turnoIA} onClick={() => { const c = new Chess(); c.loadPgn(pgn); c.undo(); if (c.turn() !== yo) c.undo(); setPgn(c.pgn()); setSel(null); }}>Deshacer</Boton>
        <Boton onClick={() => nueva(nivel, yo === "w" ? "b" : "w")}>Jugar con {yo === "w" ? "negras" : "blancas"}</Boton>
        <Boton tipo={fin ? "fuerte" : "normal"} onClick={() => nueva()}>Partida nueva</Boton>
      </div>
      {gane && <div className="mt-3"><Compartir texto={`He ganado al ajedrez a la máquina (nivel ${NIV.find((x) => x[0] === nivel)![1].toLowerCase()}) en ${Math.ceil(h.length / 2)} jugadas`} ruta="/juegos/ajedrez" /></div>}
    </div>
  );
}
export default function Ajedrez() {
  return <SoloNavegador alto={620}>{() => <Juego />}</SoloNavegador>;
}
