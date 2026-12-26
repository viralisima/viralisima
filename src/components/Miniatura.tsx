// El tablero de cada juego en pequeño. SVG de servidor, sin imágenes que descargar.
const T = "#17155C", W = "#fff", Y = "#FFC400", M = "#0FA37A", R = "#E8261A", N = "#FF6B2C";
const txt = (x: number, y: number, t: string, s = 14, c = T, k?: string | number) => <text key={k} x={x} y={y} fontSize={s} fontWeight="800" fill={c} textAnchor="middle" dominantBaseline="central">{t}</text>;
const cuadro = (x: number, y: number, l: number, f: string, k?: string | number) => <rect key={k} x={x} y={y} width={l} height={l} fill={f} />;
const naipe = (x: number, y: number, t: string, c: string, g = 0) => <g transform={`rotate(${g} ${x + 20} ${y + 28})`}><rect x={x} y={y} width="40" height="56" rx="4" fill={W} stroke={T} strokeWidth="2" />{txt(x + 13, y + 13, t, 13, c)}</g>;

const D: Record<string, React.ReactNode> = {
  dibuja: <><rect x="22" y="10" width="116" height="80" fill={W} /><g fill="none" stroke={T} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M55 40L58 20L72 32Q82 29 91 32L105 20L108 42Q112 72 82 74Q51 72 55 40Z" /><path d="M70 48v1M94 48v1M78 58Q82 63 86 58M40 52h16M40 62l16-3M108 52h15M108 59l15 3" /></g></>,
  caliente: <>{[["playa", 108, N], ["costa", 84, Y], ["verano", 58, "#7FE0C4"], ["mesa", 26, "#A9B0FF"]].map(([t, w, c], i) => <g key={i}><rect x="22" y={12 + i * 20} width="116" height="16" fill={W} /><rect x="22" y={12 + i * 20} width={w} height="16" fill={c as string} /><text x="28" y={24.5 + i * 20} fontSize="11" fontWeight="700" fill={T}>{t}</text></g>)}</>,
  ppt: <>{txt(42, 52, "✊", 40)}{txt(80, 50, "✋", 40)}{txt(118, 52, "✌️", 40)}</>,
  ajedrez: <>{Array.from({ length: 32 }, (_, i) => cuadro((i % 8) * 20, ((i / 8) | 0) * 25 , 0, W, i))}{Array.from({ length: 24 }, (_, i) => <rect key={`c${i}`} x={(i % 6) * 26.7} y={((i / 6) | 0) * 25} width="26.7" height="25" fill={((i % 6) + ((i / 6) | 0)) % 2 ? "#8F98F5" : W} />)}{txt(40, 37, "♞\uFE0E", 26)}{txt(93.5, 62, "♛\uFE0E", 26)}{txt(120, 12, "♜\uFE0E", 24)}{txt(66.7, 87, "♟\uFE0E", 22)}</>,
  palabra: <>{[..."PLAYACAMPO"].map((l, i) => <g key={i}><rect x={15 + (i % 5) * 27} y={i < 5 ? 20 : 52} width="24" height="28" fill={i < 5 ? [W, Y, W, W, W][i] : [W, M, W, Y, W][i - 5]} />{txt(27 + (i % 5) * 27, i < 5 ? 35 : 67, l, 16, i === 6 ? W : T)}</g>)}</>,
  sudoku: <><rect x="38" y="8" width="84" height="84" fill={W} />{[1, 2].map((i) => <path key={i} d={`M${38 + i * 28} 8v84M38 ${8 + i * 28}h84`} stroke={T} strokeWidth="2.5" />)}{[5, 0, 3, 0, 7, 0, 1, 0, 9].map((n, i) => n ? txt(52 + (i % 3) * 28, 23 + ((i / 3) | 0) * 28, String(n), 18, i % 4 ? "#2B36D9" : T, i) : null)}<rect x="38" y="8" width="84" height="84" fill="none" stroke={T} strokeWidth="3.5" /></>,
  crucigrama: <>{["..S....", "..O.P..", "GATO.A.", "..P..N.", "..A...."].flatMap((f, y) => [...f].map((l, x) => l !== "." && !(y === 1 && x === 4) ? <g key={`${x}${y}`}><rect x={24 + x * 18} y={6 + y * 18} width="17" height="17" fill={W} />{txt(32.5 + x * 18, 15 + y * 18, y === 2 && x === 2 ? "T" : l, 11)}</g> : null))}</>,
  grupos: <>{Array.from({ length: 16 }, (_, i) => <rect key={i} x={20 + (i % 4) * 31} y={10 + ((i / 4) | 0) * 21} width="28" height="18" rx="3" fill={i < 4 ? Y : i < 8 ? "#7FE0C4" : i === 9 || i === 14 ? T : W} />)}</>,
  sopa: <><rect x="68" y="7" width="22" height="89" rx="11" fill={Y} />{[..."MASLOTARENOVIPUOLFSTRESA"].map((l, i) => txt(20 + (i % 6) * 24 - (i % 6 > 1 ? 0 : 0) + (i % 6 === 2 ? 11 : i % 6 > 2 ? 8 : 0), 18 + ((i / 6) | 0) * 22, l, 14, T, i))}</>,
  solitario: <>{naipe(28, 24, "K♠", T, -8)}{naipe(60, 20, "Q♥", R)}{naipe(92, 24, "J♣", T, 8)}</>,
  minas: <>{Array.from({ length: 24 }, (_, i) => cuadro(20 + (i % 6) * 20.5, 9 + ((i / 6) | 0) * 20.5, 18.5, [7, 8, 13, 14, 15, 19, 20].includes(i) ? W : M, i))}{txt(50, 39, "1", 14, "#2B36D9")}{txt(91, 59, "2", 14, R)}{txt(50, 80, "1", 14, "#2B36D9")}{txt(111, 39, "⚑", 13)}{txt(29, 18, "⚑", 13)}</>,
  colorear: <g stroke={T} strokeWidth="1.8">{Array.from({ length: 10 }, (_, i) => <path key={i} transform={`rotate(${i * 36} 80 50)`} d="M80 6C94 18 92 30 80 36C68 30 66 18 80 6Z" fill={[N, W, "#FF9CC6", W, Y][i % 5]} />)}<circle cx="80" cy="50" r="13" fill={Y} /><circle cx="80" cy="50" r="6" fill={W} /></g>,
  nunca: <>{[-9, 5].map((g, i) => <rect key={g} x="52" y="12" width="56" height="76" rx="7" fill={i ? W : "#FF6B2C"} stroke={T} strokeWidth="2.5" transform={`rotate(${g} 80 50)`} />)}<g transform="rotate(5 80 50)">{txt(80, 41, "Yo", 15)}{txt(80, 59, "nunca", 14)}</g></>,
  reto: <><circle cx="58" cy="50" r="33" fill={T} />{txt(58, 50, "V", 32, W)}<circle cx="104" cy="50" r="33" fill={N} />{txt(104, 50, "R", 32)}</>,
  prefieres: <><rect x="20" y="16" width="56" height="68" rx="8" fill={W} /><rect x="84" y="16" width="56" height="68" rx="8" fill={T} />{txt(48, 50, "A", 32)}{txt(112, 50, "B", 32, Y)}</>,
  ruleta: <>{[Y, "#FF9CC6", "#7FE0C4", W, N, "#9ADAFF"].map((c, i) => { const a = (i * Math.PI) / 3, b = a + Math.PI / 3, p = (t: number) => `${(80 + 40 * Math.sin(t)).toFixed(1)} ${(53 - 40 * Math.cos(t)).toFixed(1)}`; return <path key={i} d={`M80 53L${p(a)}A40 40 0 0 1 ${p(b)}Z`} fill={c} stroke={T} strokeWidth="2" />; })}<circle cx="80" cy="53" r="5" fill={T} /><path d="M72 4h16l-8 15Z" fill={R} /></>,
};
export default function Miniatura({ de }: { de: string }) {
  return <svg viewBox="0 0 160 100" className="block h-auto w-full" aria-hidden="true">{D[de]}</svg>;
}
