"use client";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { guardar, leer, marcarHecho, modulo, numeroDeDia, sinTildes } from "@/lib/diario";
import { Boton, Compartir, SoloNavegador } from "./ui";

export const SECRETAS = 166;
type Intento = { p: string; n: number; pista?: boolean };
const tono = (n: number) => (n <= 100 ? ["#FF6B2C", "Quema"] : n <= 500 ? ["#FFC400", "Caliente"] : n <= 2500 ? ["#7FE0C4", "Templado"] : ["#A9B0FF", "Frío"]);

function Juego() {
  const [dia] = useState(numeroDeDia);
  const [n, setN] = useState(dia);
  const [vocab, setVocab] = useState<string[] | null>(null);
  const [puestos, setPuestos] = useState<{ n: number; d: Uint16Array } | null>(null);
  const [error, setError] = useState(false);
  const [intentos, setIntentos] = useState<Intento[]>(() => { const g = leer<{ d: number; i: Intento[]; r: boolean }>("vl_caliente", { d: 0, i: [], r: false }); return g.d === dia ? g.i : []; });
  const [rendido, setRendido] = useState(() => { const g = leer<{ d: number; r: boolean }>("vl_caliente", { d: 0, r: false }); return g.d === dia && g.r; });
  const [texto, setTexto] = useState("");
  const [aviso, setAviso] = useState("");
  const [intentoCarga, setIntentoCarga] = useState(0);

  useEffect(() => {
    let vale = true;
    const id = modulo(n * 59, SECRETAS);
    Promise.all([fetch("/ia/vocab.json").then((r) => { if (!r.ok) throw 0; return r.json(); }), fetch(`/ia/s/${id}.bin`).then((r) => { if (!r.ok) throw 0; return r.arrayBuffer(); })])
      .then(([v, b]) => { if (vale) { setVocab(v); setPuestos({ n, d: new Uint16Array(b) }); setError(false); } })
      .catch(() => { if (vale) setError(true); });
    return () => { vale = false; };
  }, [n, intentoCarga]);
  const indice = useMemo(() => new Map((vocab ?? []).map((p, i) => [sinTildes(p), i])), [vocab]);
  const listo = vocab && puestos?.n === n;
  const gana = intentos.some((i) => i.n === 1);
  const fin = gana || rendido;
  const secreta = listo ? vocab[puestos.d.indexOf(1)] : "";

  const anotar = (i: Intento) => {
    const l = [...intentos, i]; setIntentos(l);
    if (n === dia) { guardar("vl_caliente", { d: dia, i: l, r: false }); if (i.n === 1) marcarHecho("caliente-o-frio"); }
  };
  const probar = (e: FormEvent) => {
    e.preventDefault();
    if (!listo) return;
    const w = sinTildes(texto.trim()); if (!w) return;
    // si no está tal cual, se prueba el singular
    const k = [w, w.replace(/ces$/, "z"), w.replace(/s$/, ""), w.replace(/es$/, "")].map((x) => indice.get(x)).find((x) => x !== undefined);
    setTexto("");
    if (k === undefined) return setAviso(`No conozco «${texto.trim()}». Prueba con una palabra en singular`);
    if (intentos.some((i) => i.p === vocab[k])) return setAviso(`«${vocab[k]}» ya la has dicho`);
    setAviso(""); anotar({ p: vocab[k], n: puestos.d[k] });
  };
  const pista = () => {
    if (!listo) return;
    const mejor = Math.min(3000, ...intentos.map((i) => i.n));
    let meta = Math.max(2, Math.floor(mejor / 2));
    const inverso = new Map(Array.from(puestos.d, (v, i) => [v, i]));
    while (meta < 3000 && intentos.some((i) => i.n === meta)) meta++;
    anotar({ p: vocab[inverso.get(meta)!], n: meta, pista: true });
  };
  const rendirse = () => { setRendido(true); if (n === dia) { guardar("vl_caliente", { d: dia, i: intentos, r: true }); marcarHecho("caliente-o-frio"); } };
  const ultimo = intentos[intentos.length - 1];
  const lista = [...intentos].sort((a, b) => a.n - b.n);
  const fila = (i: Intento, clave: string) => {
    const [c, t] = tono(i.n);
    return (
      <li key={clave} className="relative flex justify-between overflow-hidden bg-white px-3 py-2 font-semibold">
        <span className="absolute inset-y-0 left-0" style={{ background: c, width: `${Math.max(4, 100 - Math.log(i.n) * 10)}%` }} aria-hidden="true" />
        <span className="relative">{i.p}{i.pista ? " (pista)" : ""}</span><span className="relative tabular-nums"><span className="sr-only">{t}, puesto </span>{i.n}</span>
      </li>
    );
  };
  const pistas = intentos.filter((i) => i.pista).length;
  return (
    <div className="mx-auto max-w-md">
      {error && <p role="alert" className="mb-3 text-center font-semibold text-rojo">No se ha podido cargar el juego. <button type="button" className="enlace" onClick={() => setIntentoCarga((x) => x + 1)}>Reintentar</button></p>}
      {!fin ? (
        <form onSubmit={probar} className="flex gap-2">
          <input className="campo min-w-0 flex-1 !text-lg" value={texto} onChange={(e) => setTexto(e.target.value)} placeholder={listo ? "Escribe una palabra" : "Cargando palabras…"} aria-label="Tu palabra" autoComplete="off" autoCapitalize="none" enterKeyHint="go" />
          <Boton tipo="fuerte" disabled={!listo} onClick={(e) => e.currentTarget.form?.requestSubmit()}>Probar</Boton>
        </form>
      ) : (
        <div className="space-y-3 text-center" role="status">
          <p className="titulo text-2xl">{gana ? `La tienes en ${intentos.length} ${intentos.length === 1 ? "intento" : "intentos"}` : "Otra vez será"}: «{secreta || ultimo?.p}»</p>
          {listo && <p>Las más cercanas eran {Array.from({ length: 6 }, (_, k) => vocab[puestos.d.indexOf(k + 2)]).join(", ")}.</p>}
          {gana && <Compartir texto={`Caliente o frío ${n === dia ? `del día ${n}` : ""}: ${intentos.length} intentos${pistas ? ` y ${pistas} ${pistas === 1 ? "pista" : "pistas"}` : ", sin pistas"} 🔥`} ruta="/juegos/caliente-o-frio" />}
          <Boton onClick={() => { setN(1000 + Math.floor(Math.random() * 1e6)); setIntentos([]); setRendido(false); setAviso(""); }}>Jugar otra palabra</Boton>
        </div>
      )}
      <p className="my-2 min-h-6 text-center font-semibold" role="status">{aviso}</p>
      {!fin && ultimo && <ul className="mb-4 border-[3px] border-tinta">{fila(ultimo, "u")}</ul>}
      <ul className="space-y-1">{lista.map((i) => fila(i, i.p))}</ul>
      {!fin && listo && <div className="mt-4 flex justify-center gap-2"><Boton onClick={pista}>Una pista</Boton>{intentos.length > 0 && <Boton onClick={rendirse}>Rendirse</Boton>}</div>}
    </div>
  );
}
export default function CalienteFrio() {
  return <SoloNavegador alto={420}>{() => <Juego />}</SoloNavegador>;
}
