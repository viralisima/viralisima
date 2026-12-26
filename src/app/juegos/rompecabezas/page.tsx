import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Rompecabezas from "@/juegos/Rompecabezas";

export const metadata = meta(PAGINAS.Rompecabezas);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Rompecabezas}><Rompecabezas /></PaginaJuego>;
}
