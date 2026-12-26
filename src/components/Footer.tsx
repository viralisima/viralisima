import Link from "next/link";
import { QUIZZES } from "@/data/quizzes";
import { GAMES } from "@/lib/leaderboard";
import { BotonCookies } from "./Cookies";
import { NUEVOS, TESTS, UTILES } from "@/data/catalogo";

// Pie con enlaces en el HTML del servidor (2026-10-16): es lo que Google sigue para llegar a cada página.
const COL: [string, [string, string][]][] = [
  ["Juegos", NUEVOS.map((f) => [f.href, f.titulo])],
  ["Juegos rápidos", Object.entries(GAMES).map(([s, g]) => [`/juegos/${s}`, g.label])],
  ["Tests", [...TESTS.map(([h, t]) => [h, t] as [string, string]), ...QUIZZES.map((q) => [`/quiz/${q.slug}`, q.title] as [string, string])]],
  ["Útiles y más", [...UTILES.map(([h, t]) => [h, t] as [string, string]), ["/blog", "Blog"], ["/sobre-nosotros", "Quiénes somos"], ["/contacto", "Contacto"], ["/privacidad", "Privacidad"], ["/terminos", "Términos"]]],
];
export default function Footer() {
  return (
    <footer className="no-imprimir mt-16 bg-tinta text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        {COL.map(([t, l]) => (
          <nav key={t} aria-label={t}><p className="titulo mb-2 text-lg">{t}</p><ul>{l.map(([h, x]) => <li key={h}><Link href={h} className="block py-1 text-white/85 hover:text-yema hover:underline">{x}</Link></li>)}{t === "Útiles y más" && <li><BotonCookies className="block cursor-pointer py-1 text-left text-white/85 hover:text-yema hover:underline" /></li>}</ul></nav>
        ))}
      </div>
    </footer>
  );
}
