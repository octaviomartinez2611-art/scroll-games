# 150 juegos nuevos (27/11: "150 juegos más, todos con mecánicas diferentes y escenarios diferentes, con realismo y sonidos acorde")
Archivos `src/fgNN.js` (10 por archivo). Se registran con `RG(id, nombre, cómo, color, clase, escena, [3 líneas de ayuda])` (syn.js), entran solos al catálogo (ok35 lee los `RG("id"`) y al build (ok34 los mete con glob).
Sonidos armados: `syn(tipo)` en syn.js (splash, drip, whoosh, wind, sizzle, crowd, thud, crack, squeak, chirp, buzz, honk, rumble, boing, ding, slurp, zap, ice, engine, flap, cheer) y `synLoop("engine"|"wind"|"water"|"sizzle")` con `.set(vol, ritmo)` en cada cuadro (se apaga solo).
Dibujos nuevos: `src/kpick_extra.txt` (clave|ruta en el clon de ETdoFresh/kenney.nl|tamaño) y `python3 kpick.py <clon> prefijos`.
Escenas válidas para regD: space moon sky sea city storm volcano snow forest garden farm kitchen road desert build court lane pub golf school table arcade workshop circus cave beach.

OJO nombres del motor: antes de construir correr `python3 chknames.py` (avisa si un juego pisa una propiedad del motor). Pasó con `ramp` (Mortal: colgaba el juego siguiente), `cv` (Rally: el canvas) y `best` (Colinas: borraba el récord). Bots inteligentes de las tandas nuevas: `sweep/smart4.js` y `smart5.js` (scratchpad). OJO: `sg_cloud1/2` son nubes huecas (solo borde): usar `jp_cloud`; `pi_dinghy*` y `pi_ship*` son barcos vistos desde arriba (no usarlos de costado).

OJO: si un fg tiene un error de sintaxis el build se cuelga (mkcat espera la página). Antes de construir: `node --check` del archivo envuelto en `(function(){ ... })();`.

## Hechos
- fg01 (A): gravedad, planetas, gancho, zigzag, escalones, bumeran, copter, satelite, reaccion, globo
- fg02 (B): lancha, derrape, canoa, bandeja, pluma, arovolador, escudo, botella, pozo, zombis
- fg03 (C): antiaerea, curling, pool, penales, boxeo, saltoesqui, asado, vias, cruce, paracaidista
- fg04 (D): surf2, alunizaje, globosagua, tirolesa2, grafitis, guerranieve, cuchillas, platoschinos, martillo2, canonazos
- fg05 (E): escoba, abduccion, balanza, tempanos, bolita, bateria, molinos, sumo, frisbee, laser
- fg06 (F): dragon, lengua, fuegos, rescate, limbo, sapitos, paraguasvolador, natacion, roca, catapulta2
- fg07 (G): topadora, onda, colectivo, mira, impulso, faro2, soplador, hamaca2, demoledora2, cometa
- fg08 (H): cuerdafloja, colinas, gato2, mortal, rally, escudos, arana, trapecio2, guardavidas, chorro2
- fg09 (I): saltasoga, tiburon, etapas, corral, jabalina, cienmetros, palillos, peloton, macetas, perro
- fg10 (J): aros, reflector, gaviotas, buzo, carga, malvavisco, sapito, lazo, hamster, ballenas
- fg11 (K): piano, torrecanon, pang, torta, hachas, barrera, defensa, justa, barman, lobos
- fg12 (L): pared, minigolf2, rotonda, huevos, burbujas2, dron, leon, soldador, broma, remate
- fg13 (M): pescaprofunda, cadena, escalada2, pendulo, rio, manguera, linterna2, oso2, sortija2, vidrios2
- fg14 (N): cardumen, candado2, ritmo, matamoscas, tejado, helirescate, ovillo, wheelie, anillos, submarino
- fg15 (O): vela, girar, doblesalto, ascensor2, focas, mariposas2, tuercas, globosube, paraguas3, avioncirculo

TERMINADO (27/11): los 150 están hechos. Catálogo: 205 juegos (55 + 150). Barrido `sweep2.js 0 999`: 0 errores.

## Ideas para las próximas (no repetir mecánica)
surf (quedate en la cresta), alunizaje (mantené para frenar), globosagua (tirá desde el balcón), tirolesa (mantené para frenar bajo troncos), pintor (pintá la cerca), guerra de nieve (mantené para esconderte), cuchillas (mantené para caminar, soltá antes de las cuchillas), platos chinos (tocá el plato que se frena), martillo olímpico (soltá al girar), cañonazos (tocá el lado para disparar), escoba (equilibrá con el dedo), abducción (ovni: mantené el rayo sobre la vaca)
