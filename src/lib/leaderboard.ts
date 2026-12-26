import { Redis } from "@upstash/redis";

export const redis = Redis.fromEnv();

// Config por juego. scoreOrder:
//   "high" → el mayor score es mejor (Simon, Tap Sprint)
//   "low"  → el menor score es mejor (Reflejos ms)
export const GAMES = {
  "no-parpadees-con-el-gato": { label: "No le quites el ojo al gato", unit: "aciertos", scoreOrder: "high" as const },
  "no-toques-el-suelo": { label: "El suelo es lava", unit: "segundos", scoreOrder: "high" as const },
  "tortilla-al-vuelo": { label: "Tortilla al Vuelo", unit: "puntos", scoreOrder: "high" as const },
  "no-despiertes-a-la-abuela": { label: "No despiertes a la abuela", unit: "segundos", scoreOrder: "high" as const },
  "cuanto-pesa-tu-intuicion": { label: "¿Cuánto pesa?", unit: "puntos", scoreOrder: "high" as const },
  "mama-dice": { label: "Mamá Dice", unit: "aciertos", scoreOrder: "high" as const },
  "parte-la-pizza": { label: "Parte la Pizza", unit: "puntos", scoreOrder: "high" as const },
  "cuanto-dura-un-segundo": { label: "¿Cuánto dura un segundo?", unit: "ms", scoreOrder: "low" as const },
  "tilde-veloz": { label: "Tilde Veloz", unit: "aciertos", scoreOrder: "high" as const },
  "globo-valiente": { label: "Globo Valiente", unit: "puntos", scoreOrder: "high" as const },
  "portero-de-fiesta": { label: "Portero de Fiesta", unit: "puntos", scoreOrder: "high" as const },
  "refranes-en-emoji": { label: "Refranes en Emoji", unit: "aciertos", scoreOrder: "high" as const },
  "rey-por-un-minuto": { label: "Rey por un minuto", unit: "puntos", scoreOrder: "high" as const },
  "bolsillo-exacto": { label: "Bolsillo Exacto", unit: "puntos", scoreOrder: "high" as const },
  "esquiva-meteoritos": { label: "Esquiva Meteoritos", unit: "segundos", scoreOrder: "high" as const },
  "ritmo-emoji": { label: "Ritmo Emoji", unit: "nivel", scoreOrder: "high" as const },
  "atrapa-pastelitos": { label: "Atrapa Pastelitos", unit: "pastelitos", scoreOrder: "high" as const },
  "color-trampa": { label: "Color Trampa", unit: "aciertos", scoreOrder: "high" as const },
  "palabras-encadenadas": { label: "Palabras Encadenadas", unit: "palabras", scoreOrder: "high" as const },
  asteroides: { label: "Asteroides", unit: "puntos", scoreOrder: "high" as const },
  "space-invaders": { label: "Space Invaders", unit: "puntos", scoreOrder: "high" as const },
  bloques: { label: "Bloques", unit: "puntos", scoreOrder: "high" as const },
  snake: { label: "Snake", unit: "puntos", scoreOrder: "high" as const },
  breakout: { label: "Breakout", unit: "puntos", scoreOrder: "high" as const },
  pong: { label: "Pong", unit: "peloteos", scoreOrder: "high" as const },
  "atrapa-la-palabra": { label: "Atrapa la Palabra", unit: "puntos", scoreOrder: "high" as const },
  reflejos: { label: "Test de Reflejos", unit: "ms", scoreOrder: "low" as const },
  memoria: { label: "Memoria Simon", unit: "nivel", scoreOrder: "high" as const },
  "tap-sprint": { label: "Tap Sprint", unit: "clicks", scoreOrder: "high" as const },
};

export type GameSlug = keyof typeof GAMES;

export const isValidGame = (g: string): g is GameSlug =>
  Object.prototype.hasOwnProperty.call(GAMES, g);

const key = (game: string) => `lb:${game}`;

// Redis Sorted Set usa orden natural ascendente.
// Para "high" guardamos el score real, leemos con ZREVRANGE.
// Para "low" guardamos score tal cual, leemos con ZRANGE.
export async function submitScore(game: GameSlug, name: string, score: number) {
  const clean = sanitizeName(name);
  if (!clean) throw new Error("invalid_name");
  if (!Number.isFinite(score) || score <= 0) throw new Error("invalid_score");
  // Nadie reacciona en menos de 100 ms: es un toque adelantado o un envío manipulado
  if (game === "reflejos" && score < 100) throw new Error("invalid_score");

  // Si el mismo usuario ya tiene score, conservamos solo el mejor
  const existing = await redis.zscore(key(game), clean);
  const cfg = GAMES[game];

  let keep: number;
  if (existing == null) {
    keep = score;
  } else {
    const existingNum = Number(existing);
    keep = cfg.scoreOrder === "high" ? Math.max(existingNum, score) : Math.min(existingNum, score);
  }
  await redis.zadd(key(game), { score: keep, member: clean });
  // Mantener solo top 500 para no crecer sin límite
  const total = await redis.zcard(key(game));
  if (total > 500) {
    if (cfg.scoreOrder === "high") {
      await redis.zremrangebyrank(key(game), 0, total - 501);
    } else {
      await redis.zremrangebyrank(key(game), 500, total - 1);
    }
  }
  return keep;
}

export async function getTop(game: GameSlug, limit = 100) {
  const cfg = GAMES[game];
  const raw = cfg.scoreOrder === "high"
    ? await redis.zrange<string[]>(key(game), 0, limit - 1, { rev: true, withScores: true })
    : await redis.zrange<string[]>(key(game), 0, limit - 1, { withScores: true });
  // Respuesta es [member, score, member, score, ...]
  const arr = raw as unknown as (string | number)[];
  const out: { name: string; score: number }[] = [];
  for (let i = 0; i < arr.length; i += 2) {
    out.push({ name: String(arr[i]), score: Number(arr[i + 1]) });
  }
  return out;
}

export async function getRank(game: GameSlug, name: string): Promise<number | null> {
  const clean = sanitizeName(name);
  if (!clean) return null;
  const cfg = GAMES[game];
  const rank = cfg.scoreOrder === "high"
    ? await redis.zrevrank(key(game), clean)
    : await redis.zrank(key(game), clean);
  return rank == null ? null : rank + 1;
}

function sanitizeName(raw: string) {
  const s = String(raw).trim().replace(/\s+/g, " ").slice(0, 20);
  // Permitir letras, números, espacios, emojis básicos y algunos símbolos
  if (!/^[\p{L}\p{N}\p{Emoji_Presentation}\p{Extended_Pictographic} .\-_]+$/u.test(s)) return "";
  return s;
}
