import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Domino from "@/juegos/Domino";

export const metadata = meta(PAGINAS.Domino);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Domino}><Domino /></PaginaJuego>;
}
