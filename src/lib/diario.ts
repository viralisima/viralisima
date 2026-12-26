// Reto del día, racha y azar con semilla. Todo vive en el navegador: no hay cuenta ni servidor.
const INICIO = Date.UTC(2026, 11, 26);

/** Número de día según la fecha local de quien juega (el 26-dic-2026 es el 1). */
export function numeroDeDia(d = new Date()): number {
  return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - INICIO) / 864e5) + 1;
}

export function modulo(n: number, m: number): number {
  return ((n % m) + m) % m;
}

export function azar(semilla: number): () => number {
  let a = (semilla * 2654435761) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function barajar<T>(lista: readonly T[], r: () => number = Math.random): T[] {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function leer<T>(clave: string, defecto: T): T {
  try {
    const v = localStorage.getItem(clave);
    return v === null ? defecto : (JSON.parse(v) as T);
  } catch {
    return defecto;
  }
}

export function guardar(clave: string, valor: unknown) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* modo privado: se juega igual, sin guardar */
  }
}

type Hechos = Record<string, string[]>;
const CLAVE = "vl_diario";

/** Apunta un reto diario como terminado hoy y avisa a la cabecera. */
export function marcarHecho(juego: string) {
  const h = leer<Hechos>(CLAVE, {});
  const hoy = String(numeroDeDia());
  if (h[hoy]?.includes(juego)) return;
  h[hoy] = [...(h[hoy] ?? []), juego];
  guardar(CLAVE, h);
  window.dispatchEvent(new Event("vl-diario"));
}

export function hechosHoy(): string[] {
  return leer<Hechos>(CLAVE, {})[String(numeroDeDia())] ?? [];
}

/** Días seguidos con algún reto terminado. Si hoy aún no hay ninguno, cuenta hasta ayer. */
export function racha(h: Hechos = leer<Hechos>(CLAVE, {}), hoy = numeroDeDia()): number {
  let d = h[String(hoy)]?.length ? hoy : hoy - 1;
  let n = 0;
  while (h[String(d)]?.length) {
    n++;
    d--;
  }
  return n;
}

export const sinTildes = (t: string) =>
  t.toLowerCase().replace(/ñ/g, "\u0001").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\u0001/g, "ñ");
