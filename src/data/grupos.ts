// Tableros de «Grupos»: cuatro grupos de cuatro, del más fácil al más rebuscado. Escritos para esta web.
export type Tablero = { tema: string; palabras: [string, string, string, string] }[];
const t = (...g: [string, string][]): Tablero => g.map(([tema, p]) => ({ tema, palabras: p.split("|") as [string, string, string, string] }));
export const GRUPOS: Tablero[] = [
  t(["En la cena de Navidad", "turrón|uvas|brindis|villancico"], ["Reyes Magos y su equipaje", "oro|incienso|mirra|camello"], ["Cosas con estrella", "hotel|sheriff|árbol|capitán"], ["___ de nieve", "bola|muñeco|copo|punto"]),
  t(["Frutas rojas", "fresa|cereza|frambuesa|granada"], ["Armas antiguas", "lanza|espada|ballesta|catapulta"], ["Ciudades de España", "Cuenca|León|Soria|Lugo"], ["Signos del zodiaco", "Cáncer|Virgo|Aries|Libra"]),
  t(["Instrumentos de cuerda", "guitarra|violín|arpa|laúd"], ["Partes de un coche", "capó|volante|freno|faro"], ["Se lanzan", "dado|moneda|beso|jabalina"], ["Palabras que se leen igual al revés", "oso|radar|reconocer|ala"]),
  t(["Cosas del baño", "toalla|espejo|ducha|jabón"], ["Quesos", "manchego|brie|gouda|cabrales"], ["Planetas", "Marte|Venus|Saturno|Urano"], ["___ de sol", "gafas|crema|reloj|rayo"]),
  t(["Animales de granja", "vaca|gallina|oveja|cerdo"], ["Muebles", "mesa|armario|cómoda|sofá"], ["Piezas del ajedrez", "alfil|peón|torre|caballo"], ["También son herramientas", "gato|sierra|pinza|llave"]),
  t(["Bebidas calientes", "café|té|chocolate|manzanilla"], ["Bailes", "salsa|tango|bachata|vals"], ["Países", "Perú|Cuba|Chile|Panamá"], ["Con ellos se come", "cuchara|tenedor|palillos|dedos"]),
  t(["Prendas de abrigo", "bufanda|guantes|gorro|abrigo"], ["Medios de transporte", "tren|barco|avión|metro"], ["Unidades de medida", "litro|gramo|milla|pulgada"], ["Tienen hojas", "libro|árbol|cuchilla|lechuga"]),
  t(["En el colegio", "pizarra|recreo|mochila|examen"], ["Colores", "verde|azul|negro|gris"], ["Tipos de pasta", "macarrones|espagueti|lasaña|raviolis"], ["Flores que son nombres de mujer", "Rosa|Margarita|Violeta|Azucena"]),
  t(["Deportes de raqueta", "tenis|pádel|bádminton|ping-pong"], ["Partes de la cara", "nariz|ceja|mejilla|barbilla"], ["En el cielo", "nube|estrella|cometa|luna"], ["Tienen corona", "rey|diente|reina|virus"]),
  t(["Desayuno", "tostada|cereales|zumo|mermelada"], ["Oficios", "panadero|fontanero|pintor|juez"], ["Ríos", "Ebro|Amazonas|Nilo|Danubio"], ["Lo que se puede perder", "tiempo|llaves|paciencia|tren"]),
  t(["Reptiles", "cocodrilo|serpiente|iguana|tortuga"], ["En la oficina", "grapadora|impresora|teclado|silla"], ["Juegos de mesa", "parchís|oca|dominó|damas"], ["___ de agua", "botella|vaso|pistola|gota"]),
  t(["Verduras", "zanahoria|espinaca|calabacín|brócoli"], ["Estilos de música", "rock|jazz|cumbia|flamenco"], ["Se abren", "puerta|paraguas|regalo|ventana"], ["Monedas", "euro|peso|dólar|libra"]),
  t(["Dulces", "caramelo|piruleta|chicle|gominola"], ["Huesos", "fémur|tibia|costilla|cráneo"], ["Cosas redondas", "pelota|rueda|moneda|naranja"], ["Tienen teclas", "piano|calculadora|ordenador|acordeón"]),
  t(["Insectos", "mosca|abeja|hormiga|grillo"], ["Herramientas", "martillo|alicate|destornillador|taladro"], ["Personajes de cuento", "Pinocho|Cenicienta|Pulgarcito|Caperucita"], ["Se rompen", "récord|promesa|silencio|hielo"]),
];
