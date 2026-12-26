import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import SopaDeLetras from "@/juegos/SopaDeLetras";

export const metadata = meta(PAGINAS.SopaDeLetras);
export default function Page() {
  return <PaginaJuego p={PAGINAS.SopaDeLetras}><SopaDeLetras /></PaginaJuego>;
}
