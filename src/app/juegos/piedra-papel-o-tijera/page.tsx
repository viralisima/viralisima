import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import PiedraPapel from "@/juegos/PiedraPapel";

export const metadata = meta(PAGINAS.PiedraPapel);
export default function Page() {
  return <PaginaJuego p={PAGINAS.PiedraPapel}><PiedraPapel /></PaginaJuego>;
}
