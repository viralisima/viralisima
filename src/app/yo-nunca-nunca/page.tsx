import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import { YoNunca } from "@/juegos/Cartas";

export const metadata = meta(PAGINAS.YoNunca);
export default function Page() {
  return <PaginaJuego p={PAGINAS.YoNunca}><YoNunca /></PaginaJuego>;
}
