// Palabras de la «Palabra del día»: cinco letras, de uso común en España y América. Se comparan sin tildes.
export const PALABRAS5 = `playa perro gatos libro mesas silla campo noche fuego tigre lápiz árbol verde negro blusa pluma nieve lluvia cielo tarde
reloj papel leche carne queso fruta limón melón mango fresa arroz pasta salsa trigo harina avena huevo pollo cerdo vacas oveja cabra burro caballo
mosca avispa araña cisne pulpo ballena delfín tortuga sapos ranas zorro lobos monos ratón conejo koala panda cebra coral algas barco tren avión
motor rueda freno curva calle plaza acera hotel banco museo cines radio disco banda ritmo canto baile fiesta globo vela torta dulce miel canela
menta clavo ajos perejil sopas caldo horno plato vasos tazas jarra olla sartén cubos escoba trapo jabón toalla baños ducha espejo peine
cepillo falda bolso botas gorra traje corbata lana sedas aguja hilos botón metro litro kilo gramo suma resta doble medio cuarto quinto sexto octavo
enero marzo abril mayo junio julio agosto lunes jueves martes hojas ramas rosas pinos roble palma selva playas arena rocas monte valle isla lagos
costa puerto norte oeste mapas viaje ruta mundo reino corona rey reina conde noble honor valor miedo susto pena llanto risas broma chiste cuento
poema verso prosa letra texto carta sobre sello firma tinta pared techo suelo patio jardín huerta cerca verja llave puerta salón cocina cama
manta sofás sábana lámpara foco cable pilas video juego dados ficha naipe torre alfil peón dama campo pelota balón equipo golpe salto carrera
nadar correr saltar comer beber dormir soñar amigo prima hijos nieto abuela padre madre novia novio bebés joven viejo feliz triste loco sabio
listo tonto fuerte débil alto bajo largo corto ancho fino grueso suave duro frío calor tibio seco nuevo usado limpio sucio claro oscuro lento
veloz bueno malos mejor peor santo ángel diablo bruja hadas magia truco varita cueva tesoro pirata espada escudo flecha arco lanza casco
nariz boca ojos oreja mano dedos brazo codo pierna rodilla talón uñas diente lengua labio cuello pecho hombro mente sangre hueso venas pulso
salud dolor fiebre gripe virus tenis surf remo vuelo globo cohete astro luces brisa trueno rayos nubes marea grano cacao pavos ciego`
  .split(/\s+/)
  .filter((p, i, t) => p.length === 5 && t.indexOf(p) === i);
