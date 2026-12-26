import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Bingo from "@/juegos/Bingo";

export const metadata = meta(PAGINAS.Bingo);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Bingo}><Bingo /></PaginaJuego>;
}
