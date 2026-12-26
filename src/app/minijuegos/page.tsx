import Link from "next/link";
import JsonLd, { SITE } from "@/components/JsonLd";
import Miniatura from "@/components/Miniatura";
import { ARCADE, EMOJI, NUEVOS } from "@/data/catalogo";
import AlAzar from "@/juegos/AlAzar";
import { GAMES } from "@/lib/leaderboard";

const N = NUEVOS.length + Object.keys(GAMES).length;
const desc = `${N} minijuegos gratis en una sola pantalla: arcade, cartas, tablero, palabras, habilidad y para grupos. Toca un dibujo y juega. Sin registro.`;
export const metadata = {
  title: { absolute: `Minijuegos gratis online: ${N} juegos para jugar ya` }, description: desc,
  alternates: { canonical: `${SITE}/minijuegos` },
  openGraph: { title: "Minijuegos gratis | Viralísima", description: desc, url: `${SITE}/minijuegos`, images: [{ url: "/api/og?titulo=Minijuegos%20gratis", width: 1200, height: 630 }] },
};
const COLOR = ["#FFC400", "#FF9CC6", "#7FE0C4", "#A9B0FF", "#FF9A6B", "#9ADAFF"];
export default function Page() {
  // Los nuevos y los rápidos se van alternando para que el mosaico no salga por bloques
  const a = [...ARCADE, ...NUEVOS.filter((f) => !ARCADE.includes(f))].map((f) => ({ href: f.href, t: f.titulo, color: f.color, d: <Miniatura de={f.dibujo} /> }));
  const b = Object.entries(GAMES).map(([s, g], i) => ({ href: `/juegos/${s}`, t: g.label, color: COLOR[(i * 5 + 2) % 6], d: <span className="text-5xl sm:text-6xl" aria-hidden="true">{EMOJI[s] ?? "🎮"}</span> }));
  const l = Array.from({ length: Math.max(a.length, b.length) }, (_, i) => [a[i], b[i]]).flat().filter(Boolean);
  return (
    <main className="mx-auto max-w-7xl px-2 pt-6 sm:px-4">
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ItemList", name: "Minijuegos gratis", numberOfItems: l.length, itemListElement: l.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.t, url: `${SITE}${x.href}` })) }} />
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 px-1"><div><h1 className="titulo text-3xl sm:text-5xl">Minijuegos gratis</h1><p className="mt-1 text-lg">{l.length} juegos. Toca uno y empieza.</p></div><AlAzar rutas={l.map((x) => x.href)} /></div>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-8">
        {l.map((x) => <li key={x.href}><Link href={x.href} className="group flex h-full flex-col overflow-hidden rounded-md bg-white"><span className="grid aspect-square place-items-center overflow-hidden" style={{ background: x.color }}>{x.d}</span><span className="p-1.5 text-sm font-bold leading-tight group-hover:underline sm:text-base">{x.t}</span></Link></li>)}
      </ul>
    </main>
  );
}
