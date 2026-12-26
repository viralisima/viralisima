import Link from "next/link";
import Hoy from "@/components/Hoy";
import Rejilla, { Lista } from "@/components/Rejilla";
import { AMIGOS, ARCADE, CLASICOS, EMOJI, IA, TESTS, UTILES } from "@/data/catalogo";
import { BLOG } from "@/data/blog";
import { QUIZZES } from "@/data/quizzes";
import { PizarraPortada } from "@/juegos/Dibuja";
import { GAMES } from "@/lib/leaderboard";

export const metadata = {
  title: { absolute: "Viralísima: juegos gratis online en español, sin registro" },
  description: "Juegos gratis para jugar ahora: palabra del día, sudoku, solitario, crucigrama, sopa de letras, ajedrez y juegos con IA. En español, sin registro ni descargas.",
  alternates: { canonical: "https://www.viralisima.com/" },
};

const Bloque = ({ id, titulo, children, mas }: { id?: string; titulo: string; children: React.ReactNode; mas?: [string, string] }) => (
  <section id={id} className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-14">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><h2 className="titulo text-3xl sm:text-4xl">{titulo}</h2>{mas && <Link href={mas[0]} className="enlace py-2">{mas[1]}</Link>}</div>
    {children}
  </section>
);

export default function Home() {
  const rapidos = Object.entries(GAMES).map(([s, g]) => [`/juegos/${s}`, g.label, EMOJI[s] ?? "🎮"] as [string, string, string]);
  return (
    <main>
      <section className="bg-yema">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-8 md:grid-cols-[1.15fr_1fr] md:py-14">
          <div>
            <h1 className="titulo text-[2.6rem] leading-[1.02] sm:text-6xl lg:text-7xl">Juegos gratis para matar el rato</h1>
            <p className="mt-5 max-w-md text-lg sm:text-xl">En español, sin registro y sin descargar nada. Empieza por la pizarra: dibuja lo que quieras y la IA te dice qué ve.</p>
            <Link href="/juegos/dibuja-y-la-ia-adivina" className="boton boton-fuerte mt-6 !text-lg">Jugar por rondas</Link>
          </div>
          <div className="mx-auto w-full max-w-md"><PizarraPortada /></div>
        </div>
      </section>
      <section id="hoy" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-12"><Hoy /></section>
      <Bloque titulo="Juegos con IA"><Rejilla fichas={IA} /></Bloque>
      <Bloque titulo="Arcade" mas={["/minijuegos", "Ver todos los minijuegos"]}><Rejilla fichas={ARCADE} /></Bloque>
      <Bloque titulo="Los de siempre" mas={["/juegos", "Ver todos los juegos"]}><Rejilla fichas={CLASICOS.filter((f) => !f.diario)} /></Bloque>
      <Bloque titulo="Para jugar con amigos"><Rejilla fichas={AMIGOS} /></Bloque>
      <Bloque titulo="Partidas de un minuto"><Lista items={rapidos.slice(0, 15)} /></Bloque>
      <Bloque titulo="Tests" mas={["/tests", "Ver todos los tests"]}><Lista items={[...TESTS, ...QUIZZES.slice(0, 8).map((q) => [`/quiz/${q.slug}`, q.title, q.emoji] as [string, string, string])]} /></Bloque>
      <Bloque id="utiles" titulo="Útiles"><Lista items={UTILES} /></Bloque>
      {BLOG.length > 0 && <Bloque titulo="Para leer" mas={["/blog", "Ir al blog"]}><Lista items={[...BLOG].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6).map((p) => [`/blog/${p.slug}`, p.title, p.emoji])} /></Bloque>}
    </main>
  );
}
