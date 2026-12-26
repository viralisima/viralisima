"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { azar, barajar, guardar, leer, marcarHecho, numeroDeDia } from "@/lib/diario";
import { Boton, Compartir, Selector, SoloNavegador, reloj, useReloj } from "./ui";

export type Nivel = "facil" | "medio" | "dificil" | "experto";
const PISTAS: Record<Nivel, number> = { facil: 42, medio: 34, dificil: 29, experto: 25 };
const NOMBRES: [Nivel | "diario", string][] = [["diario", "El de hoy"], ["facil", "Fácil"], ["medio", "Medio"], ["dificil", "Difícil"], ["experto", "Experto"]];

const caja = (i: number) => Math.floor(i / 27) * 3 + Math.floor((i % 9) / 3);

/** Cuenta soluciones hasta `max` con máscaras de bits, eligiendo siempre la celda con menos opciones. */
export function resolver(t: number[], max = 2, r?: () => number): { n: number; sol: number[] | null } {
  const f = Array(9).fill(0), c = Array(9).fill(0), b = Array(9).fill(0);
  const g = [...t];
  for (let i = 0; i < 81; i++) if (g[i]) {
    const m = 1 << g[i];
    if ((f[(i / 9) | 0] | c[i % 9] | b[caja(i)]) & m) return { n: 0, sol: null };
    f[(i / 9) | 0] |= m; c[i % 9] |= m; b[caja(i)] |= m;
  }
  let n = 0;
  let sol: number[] | null = null;
  const paso = () => {
    let mejor = -1, op: number[] = [], min = 10;
    for (let i = 0; i < 81 && min > 1; i++) if (!g[i]) {
      const u = f[(i / 9) | 0] | c[i % 9] | b[caja(i)];
      const l: number[] = [];
      for (let v = 1; v <= 9; v++) if (!(u & (1 << v))) l.push(v);
      if (l.length < min) { min = l.length; mejor = i; op = l; }
    }
    if (mejor < 0) { n++; sol ??= [...g]; return; }
    for (const v of r ? barajar(op, r) : op) {
      const m = 1 << v;
      g[mejor] = v; f[(mejor / 9) | 0] |= m; c[mejor % 9] |= m; b[caja(mejor)] |= m;
      paso();
      g[mejor] = 0; f[(mejor / 9) | 0] &= ~m; c[mejor % 9] &= ~m; b[caja(mejor)] &= ~m;
      if (n >= max) return;
    }
  };
  paso();
  return { n, sol };
}

export function generar(semilla: number, nivel: Nivel): { pistas: number[]; solucion: number[] } {
  const r = azar(semilla);
  const solucion = resolver(Array(81).fill(0), 1, r).sol!;
  const pistas = [...solucion];
  let quedan = 81;
  for (const i of barajar(Array.from({ length: 81 }, (_, k) => k), r)) {
    if (quedan <= PISTAS[nivel]) break;
    const v = pistas[i];
    pistas[i] = 0;
    if (resolver(pistas).n !== 1) pistas[i] = v;
    else quedan--;
  }
  return { pistas, solucion };
}

type Guardado = { modo: Nivel | "diario"; semilla: number; valores: number[]; notas: number[] };

function Juego() {
  const [dia] = useState(numeroDeDia);
  const [inicial] = useState(() => leer<Guardado | null>("vl_sudoku", null));
  const vale = inicial && (inicial.modo !== "diario" || inicial.semilla === dia) ? inicial : null;
  const [modo, setModo] = useState<Nivel | "diario">(vale?.modo ?? "diario");
  const [semilla, setSemilla] = useState(vale?.semilla ?? dia);
  const { pistas, solucion } = useMemo(() => generar(semilla, modo === "diario" ? "medio" : modo), [semilla, modo]);
  const [valores, setValores] = useState<number[]>(() => vale?.valores ?? [...pistas]);
  const [notas, setNotas] = useState<number[]>(() => vale?.notas ?? Array(81).fill(0));
  const [sel, setSel] = useState(-1);
  const [lapiz, setLapiz] = useState(false);
  const [errores, setErrores] = useState(false);
  const hecho = valores.every((v, i) => v === solucion[i]);
  const s = useReloj(!hecho, semilla);

  const empezar = (m: Nivel | "diario") => {
    const se = m === "diario" ? dia : 10000 + Math.floor(Math.random() * 1e8);
    setModo(m); setSemilla(se); setSel(-1); setErrores(false);
    setValores([...generar(se, m === "diario" ? "medio" : m).pistas]);
    setNotas(Array(81).fill(0));
  };

  useEffect(() => {
    guardar("vl_sudoku", { modo, semilla, valores, notas });
    if (hecho && modo === "diario") marcarHecho("sudoku");
  }, [modo, semilla, valores, notas, hecho]);

  const poner = useCallback((v: number) => {
    if (sel < 0 || pistas[sel] || hecho) return;
    if (lapiz && v) {
      setNotas((n) => n.map((x, i) => (i === sel ? x ^ (1 << v) : x)));
      return;
    }
    setValores((a) => a.map((x, i) => (i === sel ? (x === v ? 0 : v) : x)));
    // al escribir un número se borran las notas que ya no pueden ser
    setNotas((n) => n.map((x, i) => (i === sel ? 0 : v && (((i / 9) | 0) === ((sel / 9) | 0) || i % 9 === sel % 9 || caja(i) === caja(sel)) ? x & ~(1 << v) : x)));
  }, [sel, pistas, hecho, lapiz]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) poner(+e.key);
      else if (e.key === "Backspace" || e.key === "Delete") poner(0);
      else if (sel >= 0 && e.key.startsWith("Arrow")) {
        e.preventDefault();
        const f = (sel / 9) | 0, c = sel % 9;
        setSel(e.key === "ArrowUp" ? ((f + 8) % 9) * 9 + c : e.key === "ArrowDown" ? ((f + 1) % 9) * 9 + c : e.key === "ArrowLeft" ? f * 9 + ((c + 8) % 9) : f * 9 + ((c + 1) % 9));
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [poner, sel]);

  const v0 = sel >= 0 ? valores[sel] : 0;
  return (
    <div className="mx-auto max-w-lg">
      <Selector etiqueta="Nivel" opciones={NOMBRES} valor={modo} cambiar={empezar} />
      <p className="my-3 text-center font-semibold tabular-nums">{reloj(s)}</p>
      <div className="mx-auto grid max-w-md grid-cols-9 border-[3px] border-tinta bg-white" role="grid" aria-label="Sudoku">
        {valores.map((v, i) => {
          const rel = sel >= 0 && (((i / 9) | 0) === ((sel / 9) | 0) || i % 9 === sel % 9 || caja(i) === caja(sel));
          const mal = errores && v !== 0 && v !== solucion[i];
          return (
            <button key={i} type="button" onClick={() => setSel(i)} aria-label={`Fila ${((i / 9) | 0) + 1}, columna ${(i % 9) + 1}: ${v || "vacía"}`}
              className={`relative aspect-square border-tinta/25 text-xl sm:text-2xl ${i % 9 !== 8 ? (i % 3 === 2 ? "border-r-[3px] !border-r-tinta" : "border-r") : ""} ${i < 72 ? (((i / 9) | 0) % 3 === 2 ? "border-b-[3px] !border-b-tinta" : "border-b") : ""} ${i === sel ? "bg-yema" : v0 && v === v0 ? "bg-yema/50" : rel ? "bg-niebla" : ""} ${pistas[i] ? "font-extrabold" : "font-medium text-cobalto"} ${mal ? "!text-rojo underline decoration-2" : ""}`}>
              {v ? v : notas[i] ? (
                <span className="absolute inset-0.5 grid grid-cols-3 text-[0.55rem] leading-none sm:text-[0.7rem]" aria-hidden="true">
                  {Array.from({ length: 9 }, (_, k) => <span key={k} className="grid place-items-center">{notas[i] & (1 << (k + 1)) ? k + 1 : ""}</span>)}
                </span>
              ) : ""}
            </button>
          );
        })}
      </div>
      {hecho ? (
        <div className="mt-5 space-y-3 text-center" role="status">
          <p className="titulo text-2xl">Sudoku resuelto</p>
          <Compartir texto={`He resuelto el sudoku ${modo === "diario" ? `del día ${dia}` : NOMBRES.find((x) => x[0] === modo)![1].toLowerCase()} en Viralísima`} ruta="/juegos/sudoku" />
        </div>
      ) : (
        <>
          <div className="mx-auto mt-4 grid max-w-md grid-cols-9 gap-1">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
              <button key={n} type="button" onClick={() => poner(n)} className="tecla !h-12 text-xl" disabled={valores.filter((x) => x === n).length >= 9}>{n}</button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            <Boton onClick={() => poner(0)}>Borrar</Boton>
            <Boton aria-pressed={lapiz} onClick={() => setLapiz(!lapiz)}>{lapiz ? "Notas: sí" : "Notas: no"}</Boton>
            <Boton onClick={() => setErrores(!errores)} aria-pressed={errores}>{errores ? "Ocultar fallos" : "Ver fallos"}</Boton>
            <Boton onClick={() => { const l = valores.map((x, i) => (x !== solucion[i] ? i : -1)).filter((i) => i >= 0); const i = sel >= 0 && valores[sel] !== solucion[sel] ? sel : l[0]; setSel(i); setValores((a) => a.map((x, k) => (k === i ? solucion[i] : x))); }}>Una pista</Boton>
          </div>
        </>
      )}
    </div>
  );
}

export default function Sudoku() {
  return <SoloNavegador alto={640}>{() => <Juego />}</SoloNavegador>;
}
