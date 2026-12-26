import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Impostor from "@/juegos/Impostor";

export const metadata = meta(PAGINAS.Impostor);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Impostor}><Impostor /></PaginaJuego>;
}
