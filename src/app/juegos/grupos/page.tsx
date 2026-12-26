import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Grupos from "@/juegos/Grupos";

export const metadata = meta(PAGINAS.Grupos);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Grupos}><Grupos /></PaginaJuego>;
}
