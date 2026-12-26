import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Ruleta from "@/juegos/Ruleta";

export const metadata = meta(PAGINAS.Ruleta);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Ruleta}><Ruleta /></PaginaJuego>;
}
