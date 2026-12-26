// Sonido sintetizado: sin ficheros de audio. Se crea al primer toque, como exigen los navegadores.
let ctx: AudioContext | null = null;
export function audio(): AudioContext | null {
  try { ctx ??= new AudioContext(); if (ctx.state === "suspended") void ctx.resume(); return ctx; } catch { return null; }
}
export function nota(f: number, dur: number, tipo: OscillatorType = "square", vol = 0.05, en = 0, hasta?: number) {
  const a = audio(); if (!a) return;
  const t = Math.max(a.currentTime, en || a.currentTime), o = a.createOscillator(), g = a.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f, t); if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
