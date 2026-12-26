import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Buscaminas from "@/juegos/Buscaminas";

export const metadata = meta(PAGINAS.Buscaminas);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Buscaminas}><Buscaminas /></PaginaJuego>;
}
