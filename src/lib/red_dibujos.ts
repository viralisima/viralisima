// Red neuronal propia que reconoce 72 dibujos. Se entrenó con Quick, Draw! (Google, CC BY 4.0) y corre en el navegador:
// el dibujo no sale del aparato. Pesos en public/ia/dibujos.bin (int8, una escala por capa) y nombres en dibujos.json.
export type Trazo = [number, number][];
type Capa = { n: string; forma: number[]; escala: number };
type Red = { nombres: string[]; w: Record<string, Float32Array>; capas: Record<string, Capa> };
let red: Promise<Red> | null = null;

export function cargarRed(): Promise<Red> {
  red ??= Promise.all([fetch("/ia/dibujos.json"), fetch("/ia/dibujos.bin")]).then(async ([a, b]) => {
    if (!a.ok || !b.ok) throw new Error("no se pudo cargar");
    return montarRed(await a.json(), new Int8Array(await b.arrayBuffer()));
  }).catch((e) => { red = null; throw e; });
  return red;
}
export function montarRed(m: { nombres: string[]; capas: Capa[] }, d: Int8Array): Red {
  const w: Red["w"] = {}, capas: Red["capas"] = {};
  let o = 0;
  for (const c of m.capas) {
    const n = c.forma.reduce((x, y) => x * y, 1), f = new Float32Array(n);
    for (let i = 0; i < n; i++) f[i] = d[o + i] * c.escala;
    o += n; w[c.n] = f; capas[c.n] = c;
  }
  return { nombres: m.nombres, w, capas };
}

/** Convolución 3×3 con relleno, ReLU y reducción a la mitad. */
function conv(x: Float32Array, ce: number, l: number, w: Float32Array, b: Float32Array, cs: number): Float32Array {
  const m = l >> 1, r = new Float32Array(cs * m * m), t = new Float32Array(l * l);
  for (let s = 0; s < cs; s++) {
    t.fill(b[s]);
    for (let e = 0; e < ce; e++) for (let k = 0; k < 9; k++) {
      const p = w[(s * ce + e) * 9 + k], dy = ((k / 3) | 0) - 1, dx = (k % 3) - 1;
      for (let y = Math.max(0, -dy); y < Math.min(l, l - dy); y++) for (let z = Math.max(0, -dx); z < Math.min(l, l - dx); z++) t[y * l + z] += p * x[(e * l + y + dy) * l + z + dx];
    }
    for (let y = 0; y < m; y++) for (let z = 0; z < m; z++) {
      const i = 2 * y * l + 2 * z;
      r[(s * m + y) * m + z] = Math.max(0, t[i], t[i + 1], t[i + l], t[i + l + 1]);
    }
  }
  return r;
}
function densa(x: Float32Array, w: Float32Array, b: Float32Array): Float32Array {
  return b.map((v, s) => { for (let i = 0; i < x.length; i++) v += x[i] * w[s * x.length + i]; return v; });
}
export function reconocer(r: Red, img: Float32Array): { nombre: string; p: number }[] {
  const { w } = r;
  let x = conv(img, 1, 28, w["c1.weight"], w["c1.bias"], w["c1.bias"].length);
  x = conv(x, w["c1.bias"].length, 14, w["c2.weight"], w["c2.bias"], w["c2.bias"].length);
  x = conv(x, w["c2.bias"].length, 7, w["c3.weight"], w["c3.bias"], w["c3.bias"].length);
  const z = densa(densa(x, w["f1.weight"], w["f1.bias"]).map((v) => Math.max(0, v)), w["f2.weight"], w["f2.bias"]);
  const mx = Math.max(...z), e = z.map((v) => Math.exp(v - mx)), s = e.reduce((a, b) => a + b, 0);
  return r.nombres.map((nombre, i) => ({ nombre, p: e[i] / s })).sort((a, b) => b.p - a.p);
}

/** Pasa los trazos a 28×28 igual que se prepararon los dibujos del entrenamiento: centrado, lado mayor a 255 y trazo de 16. */
export function aImagen(trazos: Trazo[]): Float32Array {
  const xs = trazos.flat().map((p) => p[0]), ys = trazos.flat().map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), an = Math.max(...xs) - x0, al = Math.max(...ys) - y0, k = 255 / Math.max(an, al, 1);
  const c = document.createElement("canvas"); c.width = c.height = 28;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.scale(28 / 304, 28 / 304);
  g.translate(24 + (256 - an * k) / 2, 24 + (256 - al * k) / 2);
  g.lineWidth = 16; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#fff";
  for (const t of trazos) {
    g.beginPath();
    t.forEach(([x, y], i) => (i ? g.lineTo((x - x0) * k, (y - y0) * k) : g.moveTo((x - x0) * k, (y - y0) * k)));
    if (t.length === 1) g.lineTo((t[0][0] - x0) * k + 0.1, (t[0][1] - y0) * k);
    g.stroke();
  }
  const d = g.getImageData(0, 0, 28, 28).data;
  return Float32Array.from({ length: 784 }, (_, i) => d[i * 4 + 3] / 255);
}
