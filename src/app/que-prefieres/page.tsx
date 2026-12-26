import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import { Prefieres } from "@/juegos/Cartas";

export const metadata = meta(PAGINAS.Prefieres);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Prefieres}><Prefieres /></PaginaJuego>;
}
