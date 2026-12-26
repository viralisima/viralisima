import PaginaJuego, { meta } from "@/components/PaginaJuego";
import { PAGINAS } from "@/data/juegos-nuevos";
import Sudoku from "@/juegos/Sudoku";

export const metadata = meta(PAGINAS.Sudoku);
export default function Page() {
  return <PaginaJuego p={PAGINAS.Sudoku}><Sudoku /></PaginaJuego>;
}
