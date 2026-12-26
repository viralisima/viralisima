// Se empaqueta con esbuild y se ejecuta en un navegador: usa el mismo código que la web, trazos incluidos.
import { aImagen, montarRed, reconocer, type Trazo } from "@/lib/red_dibujos";
(window as unknown as Record<string, unknown>).probar = (m: Parameters<typeof montarRed>[0], bin: number[], L: { n: string; t: Trazo[] }[]) => {
  const red = montarRed(m, Int8Array.from(bin));
  let a = 0, b = 0; const mal: Record<string, number> = {}, t = performance.now();
  for (const x of L) { const i = reconocer(red, aImagen(x.t)).slice(0, 3).map((q) => q.nombre); if (i[0] === x.n) a++; else mal[x.n] = (mal[x.n] ?? 0) + 1; if (i.includes(x.n)) b++; }
  return { total: L.length, acierto: a / L.length, entreTres: b / L.length, ms: (performance.now() - t) / L.length, peores: Object.entries(mal).sort((p, q) => q[1] - p[1]).slice(0, 8) };
};
