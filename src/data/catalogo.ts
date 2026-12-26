// Fuente única de lo que hay en la web: la usan cabecera, pie, portada, /juegos, /tests y el sitemap.
export type Ficha = { href: string; titulo: string; corto: string; color: string; dibujo: string; diario?: string };
const C = { yema: "#FFC400", chicle: "#FF9CC6", menta: "#7FE0C4", lila: "#A9B0FF", mandarina: "#FF9A6B", cielo: "#9ADAFF" };

export const IA: Ficha[] = [
  { href: "/juegos/dibuja-y-la-ia-adivina", titulo: "Dibuja y la IA adivina", corto: "Seis dibujos, veinte segundos cada uno.", color: C.yema, dibujo: "dibuja" },
  { href: "/juegos/caliente-o-frio", titulo: "Caliente o frío", corto: "Busca la palabra secreta por su significado.", color: C.mandarina, dibujo: "caliente", diario: "caliente-o-frio" },
  { href: "/juegos/piedra-papel-o-tijera", titulo: "Piedra, papel o tijera", corto: "La IA aprende tus manías mientras juegas.", color: C.chicle, dibujo: "ppt" },
];
export const ARCADE: Ficha[] = [
  { href: "/juegos/cubo-saltarin", titulo: "Cubo saltarín", corto: "Salta al ritmo de la música y no toques un pincho.", color: C.lila, dibujo: "salto" },
  { href: "/juegos/gato-gloton", titulo: "El gato glotón", corto: "Un laberinto, muchas croquetas y robots aspiradores.", color: C.menta, dibujo: "gato" },
];
export const CLASICOS: Ficha[] = [
  { href: "/juegos/palabra-del-dia", titulo: "Palabra del día", corto: "Cinco letras y seis intentos.", color: C.menta, dibujo: "palabra", diario: "palabra-del-dia" },
  { href: "/juegos/sudoku", titulo: "Sudoku", corto: "El de hoy y cuatro niveles.", color: C.cielo, dibujo: "sudoku", diario: "sudoku" },
  { href: "/juegos/crucigrama", titulo: "Crucigrama", corto: "Uno corto cada día.", color: C.yema, dibujo: "crucigrama", diario: "crucigrama" },
  { href: "/juegos/grupos", titulo: "Grupos", corto: "Dieciséis palabras, cuatro grupos.", color: C.chicle, dibujo: "grupos", diario: "grupos" },
  { href: "/juegos/sopa-de-letras", titulo: "Sopa de letras", corto: "Diez temas, también para imprimir.", color: C.mandarina, dibujo: "sopa", diario: "sopa-de-letras" },
  { href: "/juegos/solitario", titulo: "Solitario", corto: "El clásico de cartas.", color: C.menta, dibujo: "solitario" },
  { href: "/juegos/mahjong", titulo: "Mahjong", corto: "Tres tableros, siempre con solución.", color: C.chicle, dibujo: "mahjong" },
  { href: "/juegos/ajedrez", titulo: "Ajedrez", corto: "Contra la máquina, en tres niveles.", color: C.lila, dibujo: "ajedrez" },
  { href: "/juegos/damas", titulo: "Damas", corto: "Contra la máquina o entre dos.", color: C.yema, dibujo: "damas" },
  { href: "/juegos/domino", titulo: "Dominó", corto: "Mano a mano o por parejas.", color: C.menta, dibujo: "domino" },
  { href: "/juegos/buscaminas", titulo: "Buscaminas", corto: "Con banderas y tres tamaños.", color: C.lila, dibujo: "minas" },
  { href: "/colorear", titulo: "Colorear", corto: "Mandalas, por números y de Navidad.", color: C.cielo, dibujo: "colorear" },
  { href: "/juegos/rompecabezas", titulo: "Rompecabezas", corto: "De 9 a 49 piezas, o con tu foto.", color: C.mandarina, dibujo: "rompecabezas" },
];
export const AMIGOS: Ficha[] = [
  { href: "/juegos/impostor", titulo: "El impostor", corto: "Un móvil, una palabra y alguien que miente.", color: C.mandarina, dibujo: "impostor" },
  { href: "/juegos/bingo", titulo: "Bingo en casa", corto: "Canta los números e imprime cartones.", color: C.cielo, dibujo: "bingo" },
  { href: "/yo-nunca-nunca", titulo: "Yo nunca nunca", corto: "45 frases para confesar.", color: C.chicle, dibujo: "nunca" },
  { href: "/verdad-o-reto", titulo: "Verdad o reto", corto: "Preguntas y pruebas para el grupo.", color: C.menta, dibujo: "reto" },
  { href: "/que-prefieres", titulo: "¿Qué prefieres?", corto: "Dilemas para votar entre todos.", color: C.yema, dibujo: "prefieres" },
  { href: "/ruleta", titulo: "Ruleta", corto: "Pon nombres u opciones y gira.", color: C.lila, dibujo: "ruleta" },
];
export const DIARIOS = [...CLASICOS, ...IA].filter((f) => f.diario);
export const NUEVOS = [...ARCADE, ...IA, ...CLASICOS, ...AMIGOS];
/** Variantes con página propia que se enlazan desde /colorear, no desde las rejillas. */
export const VARIANTES = ["/colorear/por-numeros", "/colorear/navidad"];

/** Juegos rápidos anteriores. El nombre sale de lib/leaderboard; aquí va el emoji. */
export const EMOJI: Record<string, string> = {
  "no-parpadees-con-el-gato": "🐈", "no-toques-el-suelo": "🌋", "tortilla-al-vuelo": "🍳", "no-despiertes-a-la-abuela": "😴", "cuanto-pesa-tu-intuicion": "⚖️", "mama-dice": "🧑‍🍳", "parte-la-pizza": "🍕",
  "cuanto-dura-un-segundo": "⏱️", "tilde-veloz": "✍️", "globo-valiente": "🎈", "portero-de-fiesta": "🕺", "refranes-en-emoji": "🧉", "rey-por-un-minuto": "👑", "bolsillo-exacto": "💰", "esquiva-meteoritos": "☄️", "ritmo-emoji": "🎵",
  "atrapa-pastelitos": "🐱", "color-trampa": "🎨", "palabras-encadenadas": "🔗", asteroides: "🚀", "space-invaders": "👾", bloques: "🧱", snake: "🐍", breakout: "🏓", pong: "🏓", "atrapa-la-palabra": "🔤", reflejos: "⚡", memoria: "🧠", "tap-sprint": "👆",
};
export const TESTS: [string, string, string][] = [
  ["/edad-mental", "Test de edad mental", "🧠"], ["/aura", "¿De qué color es tu aura?", "🔮"], ["/compatibilidad", "Compatibilidad de pareja", "💕"], ["/horoscopo", "Horóscopo de la semana", "✨"],
];
export const UTILES: [string, string, string][] = [
  ["/generadores/username", "Nombres para Instagram y TikTok", "📱"], ["/frases", "Frases para Instagram", "💬"], ["/memes", "Generador de memes", "🖼️"], ["/generadores/nombre-artista", "Tu nombre artístico", "🎤"],
  ["/historias", "Historias inventadas", "📚"], ["/calculadora-imc", "Calculadora de IMC", "⚖️"], ["/dias-vividos", "Cuántos días has vivido", "🎈"], ["/edad-perro", "Edad de tu perro", "🐕"],
];
