import Link from "next/link";
import Miniatura from "./Miniatura";
import type { Ficha } from "@/data/catalogo";

export function Tablero({ f, extra }: { f: Ficha; extra?: React.ReactNode }) {
  return (
    <Link href={f.href} className="tablero group">
      <span className="tablero-dibujo" style={{ background: f.color }}><Miniatura de={f.dibujo} />{extra}</span>
      <span className="mt-2 block text-lg font-extrabold leading-tight group-hover:underline">{f.titulo}</span>
      <span className="block leading-snug">{f.corto}</span>
    </Link>
  );
}
export default function Rejilla({ fichas }: { fichas: Ficha[] }) {
  return <div className={`grid grid-cols-2 gap-x-3 gap-y-6 md:gap-x-5 ${fichas.length === 2 ? "md:grid-cols-2" : fichas.length === 3 ? "max-md:[&>:first-child]:col-span-2 md:grid-cols-3" : fichas.length === 6 || fichas.length === 9 ? "md:grid-cols-3" : "md:grid-cols-4"}`}>{fichas.map((f) => <Tablero key={f.href} f={f} />)}</div>;
}
export function Lista({ items }: { items: [string, string, string][] }) {
  return (
    <ul className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
      {items.map(([href, t, e]) => <li key={href}><Link href={href} className="flex min-h-12 items-center gap-3 border-b-2 border-tinta/10 py-2 font-semibold hover:border-tinta"><span className="text-2xl" aria-hidden="true">{e}</span>{t}</Link></li>)}
    </ul>
  );
}
