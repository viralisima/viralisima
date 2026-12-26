import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Mahjong from "@/juegos/Mahjong";

export const metadata = meta(PAGINAS.Mahjong);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Mahjong}><Mahjong /></PaginaJuego>;
}
