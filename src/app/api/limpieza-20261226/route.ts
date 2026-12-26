// De un solo uso: quita de tres rankings las entradas sembradas en abril y una marca imposible.
// Lista cerrada y sin parámetros; sólo borra si la puntuación sigue siendo la sembrada. Se elimina tras ejecutarla.
import { redis } from "@/lib/leaderboard";
export const runtime = "edge";
const QUITAR: Record<string, [string, number][]> = {"reflejos": [["Aurorilla", 15], ["Marco", 168], ["Franco", 172], ["Paula", 179], ["Luna", 183], ["Andrés B.", 189], ["Lencho", 195], ["Isabella ✨", 201], ["Dani 🔥", 208], ["Joaquín", 213], ["Facu", 219], ["Dario", 224], ["Dieguito", 231], ["Ainhoa", 236], ["Gabo", 244], ["Victoria", 251], ["Aimar", 258], ["Zaira", 263], ["Bruno", 268], ["Camila", 275], ["Leo", 281], ["Crisbel", 287], ["Regina", 294], ["Santiago", 301], ["Pepo", 308], ["Eva", 318], ["Martina", 327], ["Sebas", 339], ["Mariana", 348], ["Pablo", 361], ["Abril", 375], ["Sofía R.", 392], ["Mateo", 411], ["Tere", 428]], "memoria": [["Julia", 28], ["Santi", 26], ["Claudia", 24], ["Fer", 22], ["Regina", 21], ["Mía", 19], ["Franco", 18], ["Antonella", 17], ["Lencho", 16], ["Emma", 15], ["Aimar", 14], ["Benji", 13], ["Rodri", 12], ["Sebas", 11], ["Camila", 11], ["Rafa", 10], ["Crisbel", 10], ["Paula", 9], ["Eva", 9], ["Martina", 8], ["Iker", 8], ["Facu", 8], ["Mariano", 7], ["Karla", 7], ["Bruno", 7], ["Victoria", 6], ["Marco", 6], ["Chelo", 6], ["Nico", 5], ["Andrés B.", 5], ["Santiago", 4], ["Lucía M.", 4], ["Abril", 4], ["Maxi", 3], ["Dieguito", 3], ["Valentina", 2]], "tap-sprint": [["Victoria", 98], ["Lucía M.", 93], ["Manu", 89], ["Andrés B.", 85], ["Emma", 81], ["Claudia", 78], ["Renata", 74], ["Mariana", 71], ["Nico", 68], ["Valentina", 66], ["Facu", 63], ["Eva", 61], ["Santi", 58], ["Tere", 56], ["Camila", 54], ["Sebas", 52], ["Daniela", 50], ["Zaira", 48], ["Thiago", 46], ["Leo", 45], ["Mateo", 43], ["Zoe", 42], ["Joaquín", 40], ["Chelo", 39], ["Antonella", 37], ["Iker", 35], ["Ainhoa", 33], ["Alejo", 32], ["Luna", 30], ["Benji", 28], ["Inés", 26], ["Regina", 24], ["Pepo", 22], ["Crisbel", 20]]};
export async function POST() {
  const out: Record<string, number> = {};
  for (const [g, l] of Object.entries(QUITAR)) {
    let n = 0;
    for (const [m, s] of l) if (Number(await redis.zscore(`lb:${g}`, m)) === s) n += await redis.zrem(`lb:${g}`, m);
    out[g] = n;
  }
  return Response.json(out);
}
