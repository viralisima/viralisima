"use client";
import { useRef, useState } from "react";
import { barajar, guardar, leer } from "@/lib/diario";
import { Boton, Compartir, Selector, SoloNavegador, reloj, useReloj } from "./ui";

const NIVEL = { facil: [9, 9, 10], medio: [12, 12, 24], dificil: [12, 20, 48] } as const;
type N = keyof typeof NIVEL;
type Celda = { mina: boolean; n: number; abierta: boolean; bandera: boolean };

const vecinos = (i: number, w: number, h: number) => {
  const x = i % w, y = (i / w) | 0, r: number[] = [];
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if ((a || b) && x + a >= 0 && x + a < w && y + b >= 0 && y + b < h) r.push((y + b) * w + x + a);
  return r;
};
const vacio = (n: N): Celda[] => Array.from({ length: NIVEL[n][0] * NIVEL[n][1] }, () => ({ mina: false, n: 0, abierta: false, bandera: false }));
const COLOR = ["", "#2B36D9", "#0B7A5C", "#C8200E", "#5B1E9C", "#8A3B00", "#00697F", "#17155C", "#555"];

function Juego() {
  const [nivel, setNivel] = useState<N>("facil");
  const [t, setT] = useState<Celda[]>(() => vacio("facil"));
  const [estado, setEstado] = useState<"nuevo" | "juega" | "gana" | "pierde">("nuevo");
  const [marcar, setMarcar] = useState(false);
  const [ronda, setRonda] = useState(0);
  const pulsacion = useRef<ReturnType<typeof setTimeout> | null>(null);
  const larga = useRef(false);
  const s = useReloj(estado === "juega", ronda);
  const [w, h, minas] = NIVEL[nivel];
  const [mejor, setMejor] = useState<Partial<Record<N, number>>>(() => leer("vl_minas", {}));

  const nuevo = (n: N = nivel) => { setNivel(n); setT(vacio(n)); setEstado("nuevo"); setRonda((r) => r + 1); };
  const bandera = (i: number) => {
    if (estado === "gana" || estado === "pierde" || t[i].abierta) return;
    setT((a) => a.map((c, k) => (k === i ? { ...c, bandera: !c.bandera } : c)));
  };
  const abrir = (i: number) => {
    if (estado === "gana" || estado === "pierde" || t[i].bandera) return;
    const a = t.map((c) => ({ ...c }));
    if (estado === "nuevo") {
      // la primera casilla y sus vecinas nunca llevan mina
      const libres = new Set([i, ...vecinos(i, w, h)]);
      barajar(a.map((_, k) => k).filter((k) => !libres.has(k))).slice(0, minas).forEach((k) => { a[k].mina = true; });
      a.forEach((c, k) => { c.n = vecinos(k, w, h).filter((v) => a[v].mina).length; });
    }
    let cola = [i];
    if (a[i].abierta) { // sobre un número con sus banderas puestas: abre el resto
      const v = vecinos(i, w, h);
      if (v.filter((k) => a[k].bandera).length !== a[i].n) return;
      cola = v.filter((k) => !a[k].bandera);
    }
    let pum = false;
    while (cola.length) {
      const k = cola.pop()!;
      if (a[k].abierta || a[k].bandera) continue;
      a[k].abierta = true;
      if (a[k].mina) pum = true;
      else if (!a[k].n) cola.push(...vecinos(k, w, h));
    }
    setT(a);
    if (pum) setEstado("pierde");
    else if (a.every((c) => c.mina || c.abierta)) {
      setEstado("gana");
      if (!mejor[nivel] || s < mejor[nivel]!) { const m = { ...mejor, [nivel]: Math.max(1, s) }; setMejor(m); guardar("vl_minas", m); }
    } else setEstado("juega");
  };
  const fin = estado === "gana" || estado === "pierde";
  return (
    <div>
      <Selector etiqueta="Nivel" valor={nivel} cambiar={nuevo} opciones={[["facil", "Fácil"], ["medio", "Medio"], ["dificil", "Difícil"]]} />
      <p className="my-3 text-center font-semibold tabular-nums" role="status">
        {estado === "gana" ? `Campo limpio en ${reloj(s)}` : estado === "pierde" ? "Has pisado una mina" : `Quedan ${minas - t.filter((c) => c.bandera).length} minas, ${reloj(s)}`}
        {mejor[nivel] ? <span className="font-normal"> (tu récord: {reloj(mejor[nivel]!)})</span> : null}
      </p>
      <div className="mx-auto grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${w}, 1fr)`, maxWidth: w * 40 }}>
        {t.map((c, i) => (
          <button key={i} type="button"
            aria-label={`Fila ${((i / w) | 0) + 1}, columna ${(i % w) + 1}: ${c.abierta ? (c.mina ? "mina" : c.n || "vacía") : c.bandera ? "bandera" : "tapada"}`}
            onClick={() => { if (larga.current) { larga.current = false; return; } if (marcar && !c.abierta) bandera(i); else abrir(i); }}
            onContextMenu={(e) => { e.preventDefault(); if (!larga.current) bandera(i); }}
            onTouchStart={() => { larga.current = false; pulsacion.current = setTimeout(() => { larga.current = true; bandera(i); }, 380); }}
            onTouchEnd={() => { if (pulsacion.current) clearTimeout(pulsacion.current); }}
            onTouchMove={() => { if (pulsacion.current) clearTimeout(pulsacion.current); }}
            className={`grid aspect-square select-none place-items-center rounded-[4px] text-sm font-extrabold sm:text-lg ${c.abierta ? (c.mina ? "bg-rojo text-white" : "bg-white") : "bg-menta hover:brightness-110"}`} style={c.abierta && !c.mina ? { color: COLOR[c.n] } : undefined}>
            {c.abierta ? (c.mina ? "✸" : c.n || "") : c.bandera ? "⚑" : fin && c.mina ? "✸" : ""}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {!fin && <Boton aria-pressed={marcar} onClick={() => setMarcar(!marcar)}>{marcar ? "⚑ Poniendo banderas" : "⚑ Poner banderas"}</Boton>}
        <Boton tipo={fin ? "fuerte" : "normal"} onClick={() => nuevo()}>Partida nueva</Boton>
      </div>
      {estado === "gana" && <div className="mt-3"><Compartir texto={`He limpiado el buscaminas ${nivel === "facil" ? "fácil" : nivel === "medio" ? "medio" : "difícil"} en ${reloj(s)}. ¿Lo bajas?`} ruta="/juegos/buscaminas" /></div>}
    </div>
  );
}
export default function Buscaminas() {
  return <SoloNavegador alto={520}>{() => <Juego />}</SoloNavegador>;
}
