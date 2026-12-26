import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Solitario from "@/juegos/Solitario";

export const metadata = meta(PAGINAS.Solitario);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Solitario}><Solitario /></PaginaJuego>;
}
