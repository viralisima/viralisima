import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Damas from "@/juegos/Damas";

export const metadata = meta(PAGINAS.Damas);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Damas}><Damas /></PaginaJuego>;
}
