import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Crucigrama from "@/juegos/Crucigrama";

export const metadata = meta(PAGINAS.Crucigrama);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Crucigrama}><Crucigrama /></PaginaJuego>;
}
