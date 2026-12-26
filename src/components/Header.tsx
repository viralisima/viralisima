import Link from "next/link";
import { Racha } from "./Hoy";

const MENU: [string, string][] = [["/#hoy", "Hoy"], ["/juegos", "Juegos"], ["/minijuegos", "Minijuegos"], ["/juegos#ia", "Con IA"], ["/juegos#amigos", "Con amigos"], ["/tests", "Tests"], ["/#utiles", "Útiles"]];

export default function Header() {
  return (
    <header className="no-imprimir bg-tinta text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 md:h-16 md:flex-nowrap">
        <Link href="/" className="titulo py-3 text-2xl">Viralísima</Link>
        <div className="ml-auto text-tinta md:order-3"><Racha /></div>
        <nav aria-label="Principal" className="-mx-4 w-[calc(100%+2rem)] overflow-x-auto px-2 pb-1 [scrollbar-width:none] md:mx-0 md:w-auto md:pb-0">
          <ul className="flex">{MENU.map(([h, t]) => <li key={h}><Link href={h} className="block whitespace-nowrap px-2 py-3 max-md:text-[.94rem] md:px-2.5 font-semibold hover:text-yema">{t}</Link></li>)}</ul>
        </nav>
      </div>
    </header>
  );
}
