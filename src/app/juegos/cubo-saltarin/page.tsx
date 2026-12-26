import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Salto from "@/juegos/Salto";

export const metadata = meta(PAGINAS.Salto);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Salto}><Salto /></PaginaJuego>;
}
