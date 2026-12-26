"use client";
import { useRouter } from "next/navigation";
export default function AlAzar({ rutas }: { rutas: string[] }) {
  const r = useRouter();
  return <button type="button" className="boton boton-fuerte !text-lg" onClick={() => r.push(rutas[Math.floor(Math.random() * rutas.length)])}>Elige uno por mí</button>;
}
