// Dominó doble seis: mano a mano (con robo) o por parejas (cuatro jugadores, sin robo).
export type Ficha = readonly [number, number];
export type Puesta = { dentro: number; fuera: number }; // valor que casa con la cadena y valor que queda en la punta
export type Mano = {
  n: 2 | 4; manos: Ficha[][]; monton: Ficha[]; turno: number; pases: number;
  salida: Ficha | null; izq: Puesta[]; der: Puesta[]; falta: number[][]; // números que cada jugador ha demostrado no tener
  fin: null | { gana: number | null; puntos: number; cierre: boolean }; // gana: equipo 0 (tú) o 1
};
export type Lado = "izq" | "der";
export const suma = (m: Ficha[]) => m.reduce((s, [a, b]) => s + a + b, 0);
export const equipo = (j: number) => j % 2;
export const puntas = (s: Mano): [number, number] | null => s.salida && [s.izq.length ? s.izq[s.izq.length - 1].fuera : s.salida[0], s.der.length ? s.der[s.der.length - 1].fuera : s.salida[1]];

export function repartir(n: 2 | 4, sale: number | null, r: () => number = Math.random): Mano {
  const f: Ficha[] = [];
  for (let a = 0; a < 7; a++) for (let b = a; b < 7; b++) f.push([a, b]);
  for (let i = 27; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [f[i], f[j]] = [f[j], f[i]]; }
  const manos = Array.from({ length: n }, (_, i) => f.slice(i * 7, i * 7 + 7).sort((x, y) => x[0] - y[0] || x[1] - y[1]));
  let t = sale;
  if (t === null) { t = 0; let m = -1; manos.forEach((h, i) => h.forEach(([a, b]) => { if (a === b && a > m) { m = a; t = i; } })); }
  return { n, manos, monton: f.slice(n * 7), turno: t, pases: 0, salida: null, izq: [], der: [], falta: manos.map(() => []), fin: null };
}
export function opciones(s: Mano, j = s.turno): { i: number; lado: Lado }[] {
  const p = puntas(s), o: { i: number; lado: Lado }[] = [];
  s.manos[j].forEach(([a, b], i) => {
    if (!p) { o.push({ i, lado: "der" }); return; }
    if (a === p[0] || b === p[0]) o.push({ i, lado: "izq" });
    if ((a === p[1] || b === p[1]) && p[0] !== p[1]) o.push({ i, lado: "der" });
  });
  return o;
}
function cerrar(s: Mano, gana: number | null, cierre: boolean): Mano {
  const contra = s.manos.reduce((t, m, j) => t + (gana !== null && equipo(j) !== gana ? suma(m) : 0), 0);
  return { ...s, fin: { gana, puntos: contra, cierre } };
}
export function poner(s: Mano, i: number, lado: Lado): Mano {
  const j = s.turno, [a, b] = s.manos[j][i], p = puntas(s);
  const n: Mano = { ...s, manos: s.manos.map((m, k) => (k === j ? m.filter((_, q) => q !== i) : m)), pases: 0, turno: (j + 1) % s.n };
  if (!p) n.salida = [a, b];
  else {
    const v = lado === "izq" ? p[0] : p[1];
    if (a !== v && b !== v) throw new Error("no casa");
    n[lado] = [...s[lado], { dentro: v, fuera: a === v ? b : a }];
  }
  return n.manos[j].length ? n : cerrar(n, equipo(j), false);
}
export const robar = (s: Mano): Mano => ({ ...s, manos: s.manos.map((m, k) => (k === s.turno ? [...m, s.monton[0]] : m)), monton: s.monton.slice(1), falta: s.falta.map((x, k) => (k === s.turno ? [...new Set(puntas(s)!)] : x)) });
export function pasar(s: Mano): Mano {
  const n: Mano = { ...s, pases: s.pases + 1, turno: (s.turno + 1) % s.n, falta: s.falta.map((x, k) => (k === s.turno ? [...new Set([...x, ...puntas(s)!])] : x)) };
  if (n.pases < s.n) return n;
  // Cierre: gana el equipo con menos puntos en la mano
  const e = [0, 1].map((q) => s.manos.reduce((t, m, k) => t + (equipo(k) === q ? suma(m) : 0), 0));
  return cerrar(n, e[0] === e[1] ? null : e[0] < e[1] ? 0 : 1, true);
}
/** La máquina sólo usa sus fichas, la mesa y los pases que ha visto. */
export function pensar(s: Mano, r: () => number = Math.random): { i: number; lado: Lado } | null {
  const j = s.turno, o = opciones(s);
  let mejor = null as { i: number; lado: Lado } | null, top = -Infinity;
  for (const x of o) {
    const f = s.manos[j][x.i], n = poner(s, x.i, x.lado), p = puntas(n)!, resto = n.manos[j];
    let v = (f[0] + f[1]) * 0.45 + (f[0] === f[1] ? 3.5 + f[0] * 0.3 : 0) + r() * 0.8;
    v += resto.filter(([a, b]) => p.includes(a) || p.includes(b)).length * 1.6;
    for (let k = 1; k < s.n; k++) {
      const q = (j + k) % s.n, no = new Set(p).size && [...new Set(p)].every((e) => s.falta[q].includes(e)), uno = p.filter((e) => s.falta[q].includes(e)).length;
      v += (equipo(q) === equipo(j) ? -1 : 1) * (no ? 6 : uno * 1.2) * (k === 1 ? 1 : 0.6);
    }
    if (!resto.length) v += 1000;
    if (v > top) { top = v; mejor = x; }
  }
  return mejor;
}
/** Dibuja la cadena en culebra. Medidas en mitades de ficha; la rama izquierda es la derecha girada 180°. */
export type Dibujada = { x: number; y: number; pie: boolean; a: number; b: number };
export function trazar(s: Mano, L = 6): Dibujada[] {
  if (!s.salida) return [];
  const [a0, b0] = s.salida, dob = a0 === b0, medio = dob ? 0.5 : 1;
  const out: Dibujada[] = [dob ? { x: -0.5, y: -1, pie: true, a: a0, b: b0 } : { x: -1, y: -0.5, pie: false, a: a0, b: b0 }];
  for (const [rama, sg] of [[s.der, 1], [s.izq, -1]] as const) {
    let x = medio, y = 0, dir = 1, antesDoble = dob;
    for (const { dentro: a, fuera: b } of rama) {
      const d = a === b, largo = d ? 1 : 2;
      let c: Dibujada;
      if ((x * dir + largo > L) && !antesDoble) {
        // esquina: la ficha baja desde el extremo de la fila
        c = { x: dir > 0 ? x - 1 : x, y: y + 0.5, pie: true, a, b };
        x = dir > 0 ? x - 1 : x + 1; y += 2; dir = -dir; antesDoble = false;
      } else {
        const x0 = dir > 0 ? x : x - largo;
        c = d ? { x: x0, y: y - 1, pie: true, a, b } : { x: x0, y: y - 0.5, pie: false, a: dir > 0 ? a : b, b: dir > 0 ? b : a };
        x += dir * largo; antesDoble = d;
      }
      if (sg < 0) { const w = c.pie ? 1 : 2, h = c.pie ? 2 : 1; c = { x: -c.x - w, y: -c.y - h, pie: c.pie, a: c.b, b: c.a }; }
      out.push(c);
    }
  }
  return out;
}
