import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Colorear from "@/juegos/Colorear";

export const metadata = meta(PAGINAS.PorNumeros);
export default function Page() {
  return <PaginaJuego p={PAGINAS.PorNumeros}><Colorear modo="numeros" /></PaginaJuego>;
}
