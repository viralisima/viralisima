import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import PalabraDelDia from "@/juegos/PalabraDelDia";

export const metadata = meta(PAGINAS.PalabraDelDia);
export default function Page() {
  return <PaginaJuego p={PAGINAS.PalabraDelDia}><PalabraDelDia /></PaginaJuego>;
}
