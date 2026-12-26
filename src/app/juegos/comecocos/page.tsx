import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Gato from "@/juegos/Gato";

export const metadata = meta(PAGINAS.Gato);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Gato}><Gato /></PaginaJuego>;
}
