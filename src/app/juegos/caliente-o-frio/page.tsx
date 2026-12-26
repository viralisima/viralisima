import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import CalienteFrio from "@/juegos/CalienteFrio";

export const metadata = meta(PAGINAS.CalienteFrio);
export default function Page() {
  return <PaginaJuego p={PAGINAS.CalienteFrio}><CalienteFrio /></PaginaJuego>;
}
