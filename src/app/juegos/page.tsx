import Link from "next/link";
import Rejilla, { Lista } from "@/components/Rejilla";
import { AMIGOS, ARCADE, CLASICOS, EMOJI, IA } from "@/data/catalogo";
import { GAMES } from "@/lib/leaderboard";

export const metadata = {
  title: "Juegos gratis online: clásicos, con IA y con amigos",
  description: "Todos los juegos de Viralísima: solitario, sudoku, ajedrez, buscaminas, sopa de letras, crucigrama, juegos con IA y para grupos. Gratis y sin registro.",
  alternates: { canonical: "https://www.viralisima.com/juegos" },
  openGraph: { title: "Juegos gratis online | Viralísima", description: "Clásicos, con IA y para jugar con amigos.", url: "https://www.viralisima.com/juegos", images: [{ url: "/api/og?quiz=juegos", width: 1200, height: 630 }] },
};
const H = ({ id, children }: { id?: string; children: React.ReactNode }) => <h2 id={id} className="titulo mb-5 mt-14 scroll-mt-4 text-3xl">{children}</h2>;
export default function Page() {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-10">
      <h1 className="titulo text-4xl sm:text-6xl">Todos los juegos</h1>
      <p className="mt-3 text-lg">Se juegan en el navegador del móvil o del ordenador. <Link href="/perfil" className="enlace">Reservar un apodo para los rankings</Link></p>
      <H>Los de siempre</H><Rejilla fichas={CLASICOS} />
      <H id="ia">Con IA</H><Rejilla fichas={IA} />
      <H id="arcade">Arcade</H><Rejilla fichas={ARCADE} />
      <H id="amigos">Con amigos</H><Rejilla fichas={AMIGOS} />
      <H id="rapidos">Partidas de un minuto</H>
      <Lista items={Object.entries(GAMES).map(([s, g]) => [`/juegos/${s}`, g.label, EMOJI[s] ?? "🎮"])} />
    </main>
  );
}
