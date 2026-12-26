"use client";
import { useCallback, useEffect, useState } from "react";
import { PALABRAS5 } from "@/data/palabras5";
import { guardar, leer, marcarHecho, modulo, numeroDeDia, sinTildes } from "@/lib/diario";
import { Boton, Compartir, SoloNavegador } from "./ui";

export type Marca = "bien" | "casi" | "no";

/** Colorea un intento. Las letras repetidas sólo cuentan tantas veces como estén en la palabra. */
export function puntuar(intento: string, secreta: string): Marca[] {
  const r: Marca[] = Array(5).fill("no");
  const quedan: Record<string, number> = {};
  for (let i = 0; i < 5; i++) {
    if (intento[i] === secreta[i]) r[i] = "bien";
    else quedan[secreta[i]] = (quedan[secreta[i]] ?? 0) + 1;
  }
  for (let i = 0; i < 5; i++) {
    if (r[i] === "no" && quedan[intento[i]] > 0) {
      r[i] = "casi";
      quedan[intento[i]]--;
    }
  }
  return r;
}

const TECLAS = ["qwertyuiop", "asdfghjklñ", "↵zxcvbnm⌫"];
const NOMBRE: Record<Marca, string> = { bien: "en su sitio", casi: "en otro sitio", no: "no está" };

function Juego() {
  const [libre, setLibre] = useState<number | null>(null);
  const [dia] = useState(numeroDeDia);
  const n = libre ?? dia;
  const real = PALABRAS5[modulo(n * 7919, PALABRAS5.length)];
  const secreta = sinTildes(real);
  const [intentos, setIntentos] = useState<string[]>(() => leer<{ d: number; i: string[] }>("vl_palabra", { d: 0, i: [] }).d === dia ? leer<{ d: number; i: string[] }>("vl_palabra", { d: 0, i: [] }).i : []);
  const [actual, setActual] = useState("");
  const [aviso, setAviso] = useState("");
  const [dic, setDic] = useState<Set<string> | null>(null);
  const ganado = intentos.includes(secreta);
  const fin = ganado || intentos.length >= 6;

  useEffect(() => {
    fetch("/ia/cinco.txt").then((r) => (r.ok ? r.text() : "")).then((x) => setDic(new Set(x ? x.split("\n") : []))).catch(() => setDic(new Set()));
  }, []);

  const pulsar = useCallback((k: string) => {
    if (fin) return;
    setAviso("");
    if (k === "⌫") return setActual((a) => a.slice(0, -1));
    if (k !== "↵") return setActual((a) => (a.length < 5 ? a + k : a));
    if (actual.length < 5) return setAviso("Faltan letras");
    if (dic && dic.size > 0 && !dic.has(actual)) return setAviso("Esa palabra no está en la lista");
    const nuevos = [...intentos, actual];
    setIntentos(nuevos);
    setActual("");
    if (libre === null) {
      guardar("vl_palabra", { d: dia, i: nuevos });
      if (actual === secreta || nuevos.length >= 6) marcarHecho("palabra-del-dia");
    }
  }, [actual, dia, dic, fin, intentos, libre, secreta]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const enBoton = e.target instanceof HTMLElement && e.target.closest("button,a,summary");
      if (e.key === "Enter" && !enBoton) pulsar("↵");
      else if (e.key === "Backspace") pulsar("⌫");
      else if (/^[a-zñáéíóúü]$/i.test(e.key)) pulsar(sinTildes(e.key));
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [pulsar]);

  const marcas = intentos.map((i) => puntuar(i, secreta));
  const deTecla = (k: string): Marca | undefined => {
    let m: Marca | undefined;
    intentos.forEach((t, f) => [...t].forEach((c, j) => {
      if (c !== k) return;
      const x = marcas[f][j];
      if (x === "bien" || (x === "casi" && m !== "bien") || !m) m = x;
    }));
    return m;
  };
  const emojis = marcas.map((f) => f.map((m) => (m === "bien" ? "🟩" : m === "casi" ? "🟨" : "⬜")).join("")).join("\n");

  return (
    <div className="mx-auto max-w-md">
      <div className="mx-auto grid w-full max-w-[19rem] gap-1.5" role="grid" aria-label="Tus intentos">
        {Array.from({ length: 6 }, (_, f) => (
          <div key={f} role="row" className="grid grid-cols-5 gap-1.5">
            {Array.from({ length: 5 }, (_, c) => {
              const letra = f < intentos.length ? intentos[f][c] : f === intentos.length ? actual[c] : undefined;
              const m = marcas[f]?.[c];
              return (
                <div key={c} role="gridcell" aria-label={letra ? `${letra}${m ? `, ${NOMBRE[m]}` : ""}` : "vacía"} className={`casilla ${m ? `casilla-${m}` : ""}`}>
                  {letra?.toUpperCase()}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <p className="my-3 min-h-6 text-center font-semibold" role="status">
        {fin ? `${ganado ? `La has sacado en ${intentos.length} de 6.` : "Se acabaron los intentos."} La palabra era «${real}».` : aviso}
      </p>
      {fin ? (
        <div className="space-y-3 text-center">
          <Compartir texto={`Palabra del día ${libre === null ? n : "(práctica)"} ${ganado ? intentos.length : "X"}/6\n${emojis}`} ruta="/juegos/palabra-del-dia" />
          <Boton onClick={() => { setLibre(1000 + Math.floor(Math.random() * 1e6)); setIntentos([]); setActual(""); setAviso(""); }}>Jugar otra de práctica</Boton>
        </div>
      ) : (
        <div className="space-y-1.5" aria-label="Teclado">
          {TECLAS.map((f) => (
            <div key={f} className="flex justify-center gap-1">
              {[...f].map((k) => (
                <button key={k} type="button" onClick={() => pulsar(k)} aria-label={k === "↵" ? "Probar palabra" : k === "⌫" ? "Borrar" : k} className={`tecla ${k === "↵" || k === "⌫" ? "flex-[1.6]" : "flex-1"} ${deTecla(k) ? `casilla-${deTecla(k)}` : ""}`}>
                  {k === "↵" ? "Probar" : k.toUpperCase()}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PalabraDelDia() {
  return <SoloNavegador alto={600}>{() => <Juego />}</SoloNavegador>;
}
