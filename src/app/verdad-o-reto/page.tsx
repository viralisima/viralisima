import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import { VerdadReto } from "@/juegos/Cartas";

export const metadata = meta(PAGINAS.VerdadReto);
export default function Page() {
  return <PaginaJuego p={PAGINAS.VerdadReto}><VerdadReto /></PaginaJuego>;
}
