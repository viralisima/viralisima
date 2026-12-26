import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Ajedrez from "@/juegos/Ajedrez";

export const metadata = meta(PAGINAS.Ajedrez);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Ajedrez}><Ajedrez /></PaginaJuego>;
}
