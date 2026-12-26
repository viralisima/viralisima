"use client";
import { useState } from "react";
import { GRUPOS } from "@/data/grupos";
import { azar, barajar, guardar, leer, marcarHecho, modulo, numeroDeDia } from "@/lib/diario";
import { Boton, Compartir, SoloNavegador } from "./ui";

const COLOR = ["#FFC400", "#7FE0C4", "#A9B0FF", "#FF9CC6"];
const CUADRO = ["🟨", "🟩", "🟦", "🟪"];

function Partida({ n, diario }: { n: number; diario: boolean }) {
  const tablero = GRUPOS[modulo(n - 1, GRUPOS.length)];
  const clave = `vl_grupos_${diario ? "dia" : "libre"}`;
  const [g0] = useState(() => leer<{ n: number; pruebas: string[][] }>(clave, { n: -1, pruebas: [] }));
  const [pruebas, setPruebas] = useState<string[][]>(g0.n === n ? g0.pruebas : []);
  const [orden, setOrden] = useState(() => barajar(tablero.flatMap((g) => g.palabras), azar(n)));
  const [sel, setSel] = useState<string[]>([]);
  const [aviso, setAviso] = useState("");
  const de = (p: string) => tablero.findIndex((g) => (g.palabras as string[]).includes(p));
  const buenas = pruebas.filter((p) => new Set(p.map(de)).size === 1).map((p) => de(p[0]));
  const fallos = pruebas.length - buenas.length;
  const fin = buenas.length === 4 || fallos >= 4;
  const mostrar = fin ? [...buenas, ...[0, 1, 2, 3].filter((i) => !buenas.includes(i))] : buenas;
  const probar = () => {
    if (pruebas.some((p) => p.every((x) => sel.includes(x)))) return setAviso("Eso ya lo has probado");
    const nuevas = [...pruebas, sel];
    const cuenta = [0, 1, 2, 3].map((i) => sel.filter((p) => de(p) === i).length);
    const ok = Math.max(...cuenta) === 4;
    setPruebas(nuevas); guardar(clave, { n, pruebas: nuevas });
    setAviso(ok ? "" : Math.max(...cuenta) === 3 ? "Casi: te sobra una" : "No van juntas");
    if (ok) setSel([]);
    const b = buenas.length + (ok ? 1 : 0);
    if (diario && (b === 4 || fallos + (ok ? 0 : 1) >= 4)) marcarHecho("grupos");
  };
  return (
    <div className="mx-auto max-w-xl">
      <div className="space-y-1.5">
        {mostrar.map((i) => (
          <div key={i} className="rounded-lg px-3 py-3 text-center" style={{ background: COLOR[i] }}>
            <p className="font-extrabold">{tablero[i].tema}</p><p>{tablero[i].palabras.join(", ")}</p>
          </div>
        ))}
        {!fin && (
          <div className="grid grid-cols-4 gap-1.5">
            {orden.filter((p) => !buenas.includes(de(p))).map((p) => (
              <button key={p} type="button" aria-pressed={sel.includes(p)} onClick={() => { setAviso(""); setSel((s) => (s.includes(p) ? s.filter((x) => x !== p) : s.length < 4 ? [...s, p] : s)); }}
                className={`grid min-h-16 place-items-center break-words rounded-lg px-1 text-center font-bold leading-tight sm:min-h-20 ${p.length > 9 ? "text-[.72rem] sm:text-base" : "text-sm sm:text-lg"} ${sel.includes(p) ? "bg-tinta text-white" : "bg-white hover:bg-yema/40"}`}>{p}</button>
            ))}
          </div>
        )}
      </div>
      <p className="my-3 min-h-6 text-center font-semibold" role="status">{fin ? (buenas.length === 4 ? (fallos ? `Los cuatro, con ${fallos} ${fallos === 1 ? "fallo" : "fallos"}` : "Los cuatro sin un fallo") : "Se acabaron los intentos") : aviso || `Te quedan ${4 - fallos} ${4 - fallos === 1 ? "fallo" : "fallos"}`}</p>
      {fin ? <Compartir texto={`Grupos ${n}\n${pruebas.map((p) => p.map((x) => CUADRO[de(x)]).join("")).join("\n")}`} ruta="/juegos/grupos" /> : (
        <div className="flex flex-wrap justify-center gap-2">
          <Boton onClick={() => setOrden((o) => barajar(o))}>Mezclar</Boton>
          <Boton disabled={!sel.length} onClick={() => setSel([])}>Quitar selección</Boton>
          <Boton tipo="fuerte" disabled={sel.length !== 4} onClick={probar}>Probar</Boton>
        </div>
      )}
    </div>
  );
}
function Juego() {
  const [dia] = useState(numeroDeDia);
  const [n, setN] = useState(dia);
  return (
    <>
      <Partida key={n} n={n} diario={n === dia} />
      <div className="mt-6 flex justify-center gap-2">
        {n !== dia && <Boton onClick={() => setN(dia)}>Ir al de hoy</Boton>}
        <Boton onClick={() => setN(n - 1)}>Jugar uno anterior</Boton>
      </div>
    </>
  );
}
export default function Grupos() {
  return <SoloNavegador alto={520}>{() => <Juego />}</SoloNavegador>;
}
