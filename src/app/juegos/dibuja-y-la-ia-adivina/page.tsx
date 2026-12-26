import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Dibuja from "@/juegos/Dibuja";

export const metadata = meta(PAGINAS.Dibuja);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Dibuja}><Dibuja /></PaginaJuego>;
}
