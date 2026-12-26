"use client";
// Piezas comunes de los juegos nuevos: botón, tablero y compartir.
import { useEffect, useState, useSyncExternalStore, type ButtonHTMLAttributes, type ReactNode } from "react";

const nada = () => () => {};
/** false en el servidor y en la primera pintura; true después. Evita que el azar o la fecha descuadren la hidratación. */
export const useMontado = () => useSyncExternalStore(nada, () => true, () => false);

export function Boton({ tipo = "normal", className = "", ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { tipo?: "normal" | "fuerte" }) {
  return <button type="button" {...p} className={`boton ${tipo === "fuerte" ? "boton-fuerte" : ""} ${className}`} />;
}

export function SoloNavegador({ alto = 420, children }: { alto?: number; children: () => ReactNode }) {
  const listo = useMontado();
  return listo ? <>{children()}</> : <div style={{ minHeight: alto }} aria-hidden="true" />;
}

export function Compartir({ texto, ruta }: { texto: string; ruta: string }) {
  const [copiado, setCopiado] = useState(false);
  const url = `https://www.viralisima.com${ruta}`;
  const todo = `${texto}\n${url}`;
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(todo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      window.prompt("Copia el texto:", todo);
    }
  };
  return (
    <div className="flex flex-wrap justify-center gap-2">
      <a className="boton boton-fuerte" href={`https://wa.me/?text=${encodeURIComponent(todo)}`} target="_blank" rel="noopener noreferrer">
        Enviar por WhatsApp
      </a>
      <Boton onClick={copiar}>{copiado ? "Copiado" : "Copiar resultado"}</Boton>
    </div>
  );
}

export function Selector<T extends string>({ opciones, valor, cambiar, etiqueta }: { opciones: readonly (readonly [T, string])[]; valor: T; cambiar: (v: T) => void; etiqueta: string }) {
  return (
    <div role="group" aria-label={etiqueta} className="flex flex-wrap justify-center gap-1.5">
      {opciones.map(([v, t]) => (
        <button key={v} type="button" aria-pressed={v === valor} onClick={() => cambiar(v)} className="ficha">
          {t}
        </button>
      ))}
    </div>
  );
}

export function useReloj(activo: boolean, reinicio: unknown) {
  const [s, setS] = useState(0);
  const [clave, setClave] = useState(reinicio);
  if (clave !== reinicio) {
    setClave(reinicio);
    setS(0);
  }
  useEffect(() => {
    if (!activo) return;
    const i = setInterval(() => setS((x) => x + 1), 1000);
    return () => clearInterval(i);
  }, [activo, reinicio]);
  return s;
}

export const reloj = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
