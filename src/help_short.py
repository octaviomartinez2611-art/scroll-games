# Ayuda corta de cada juego: se lee en 3 segundos.
# Tres líneas: [cómo se mueve, qué tenés que hacer, cuándo perdés]. Pocas palabras, sin títulos.
import json, sys

ids = [r[0] for r in json.load(open('cat.json'))]
H = {}

def fam(pre, move, goals, lose, loses=None):
    loses = loses or {}
    for k, g in goals.items():
        H[pre + k] = [move, g, loses.get(k, lose)]

# Atrapar
fam('c_', "Arrastrá la canasta", {
    'onlygrn': "Atrapá solo lo verde", 'onlyred': "Atrapá solo lo rojo", 'notred': "Atrapá todo menos lo rojo",
    'fruit': "Atrapá las frutas", 'drop': "Atrapá todas las gotas", 'stars': "Atrapá las estrellas",
    'eggs': "Atrapá todos los huevos", 'rmb': "Atrapá solo los rombos", 'onlystar': "Atrapá solo las estrellas",
    'pizza': "Atrapá todas las pizzas", 'coins': "Atrapá las monedas", 'notsq': "Atrapá todo menos cuadrados",
    'tri': "Atrapá solo los triángulos", 'sq': "Atrapá solo los cuadrados", 'circ': "Atrapá solo los círculos",
    'fast': "Atrapá las estrellas"},
    "Perdés si atrapás otra cosa",
    {'fruit': "Perdés si atrapás una bomba", 'drop': "Perdés si cae una", 'eggs': "Perdés si cae uno",
     'stars': "Perdés si atrapás un pincho", 'pizza': "Perdés si cae una pizza", 'coins': "Perdés si atrapás una piedra",
     'fast': "Perdés si atrapás una roca", 'notred': "Perdés si atrapás algo rojo", 'notsq': "Perdés si atrapás un cuadrado"})

# Esquivar
g = {'brk': "Esquivá los ladrillos", 'saw': "Esquivá las sierras", 'wind': "Esquivá las piedras", 'acid': "Esquivá las gotas",
     'ufo': "Esquivá los platillos", 'hail': "Esquivá el granizo", 'leaf': "Esquivá las hojas", 'snow': "Esquivá los copos",
     'big': "Esquivá las piedras gigantes", 'met': "Esquivá las rocas", 'arr': "Esquivá las flechas", 'mis': "Esquivá los misiles",
     'cnn': "Esquivá las balas", 'cube': "Esquivá los cubos", 'bub': "Esquivá las burbujas", 'ninja': "Esquivá las estrellas ninja",
     'fire': "Esquivá el fuego", 'need': "Esquivá las agujas", 'bar': "Esquivá las vigas", 'spk': "Esquivá los pinchos", 'rkt2': "Esquivá los cohetes"}
g.update({'laser': "Salí de la línea roja", 'ray': "Salí de la línea roja", 'col': "Metete entre las columnas",
          'aval': "Buscá el hueco", 'mix': "Esquivá todo"})
fam('d_', "Arrastrá para moverte", g, "Perdés si algo te toca")

# Volar
fam('f_', "Mantené para subir", {
    'glide': "Pasá por los aros", 'drone': "Pasá por los aros", 'ringm': "Pasá por los aros",
    'comet': "Esquivá las minas", 'sub': "Esquivá las minas", 'bal': "Pasá por los huecos", 'night': "Pasá por los huecos",
    'tight': "Pasá por los huecos chicos", 'heli': "Pasá por los huecos", 'jet': "Juntá monedas, esquivá minas",
    'coins': "Juntá las monedas", 'cave': "No toques la cueva"}, "Perdés si chocás")

# Tocar en el momento
fam('g_', "Tocá la pantalla", {
    'grn': "Tocá cuando sale el verde", 'big': "Tocá cuando sale el grande", 'sml': "Tocá cuando sale el chico",
    'tri': "Tocá cuando sale un triángulo", 'star': "Tocá cuando sale una estrella", 'yel': "Tocá cuando sale amarillo",
    'x': "Tocá cuando sale la X", 'nost': "Tocá siempre, menos la estrella", 'red': "Tocá siempre, menos el rojo"},
    "Perdés si te equivocás")

# Caminos
fam('h_', "Arrastrá la bolita", {k: "Quedate en el camino" for k in ['mount', 'belt', 'zig', 'riv', 'ice', 'lab', 'nar', 'wide', 'ser', 'tur']}, "Perdés si te salís")

# Deslizar a un lado
fam('k_', "Deslizá a un costado", {
    'arr': "Hacia donde apunta la flecha", 'arv': "Al revés de la flecha",
    'tc': "Triángulo →  ·  círculo ←", 'cc': "Círculo →  ·  cuadrado ←", 'gc': "Grande →  ·  chico ←",
    'yp': "Amarillo →  ·  violeta ←", 'rnd': "Redondo →  ·  con puntas ←", 'rv': "Rojo →  ·  verde ←"},
    "Perdés si te equivocás o tardás")

# Lanzamientos
fam('l_', "Mantené y soltá", {
    'can': "Que caiga en el blanco", 'bow': "Que caiga en el blanco", 'hi': "Que caiga en el blanco", 'moon': "Poca fuerza: que caiga en el blanco",
    'golf': "Que frene en el hoyo", 'golf2': "Que frene en el hoyo", 'mini': "Poca fuerza: que frene en el hoyo"},
    "Perdés si no acertás")

# Momento justo
pg = {}
for k in ['bar', 'barf', 'barw', 'ease']: pg[k] = "Tocá con la raya en lo verde"
for k in ['cup', 'cupf']: pg[k] = "Tocá con el agua en la zona"
for k in ['needle', 'secs', 'prec']: pg[k] = "Tocá con la aguja en lo verde"
for k in ['pend', 'pendf']: pg[k] = "Tocá con la bola en lo verde"
for k in ['shr', 'shrf', 'shrs']: pg[k] = "Tocá cuando el círculo toca el aro"
pg.update({'lift': "Tocá con el ascensor en lo verde", 'swing': "Tocá con la hamaca en lo verde",
           'snip': "Tocá con la mira en la zona", 'therm': "Tocá con la línea en lo verde"})
fam("p_", "Tocá la pantalla", pg, "Perdés si fallás")

# Corredores
rg = {k: "Saltá los obstáculos" for k in ['moon', 'turbo', 'mix', 'float']}
rg.update({'pit': "Saltá los pozos", 'spk': "Saltá los pinchos", 'box': "Saltá las cajas", 'sprint': "Saltá las cajas",
           'hurd': "Saltá las vallas", 'dbl': "Tocá otra vez en el aire", 'dturbo': "Tocá otra vez en el aire",
           'wall': "Mantené para saltar alto", 'giant': "Mantené para saltar alto",
           'low': "Saltá cajas, no las barras", 'pitfly': "Saltá pozos, no las barras", 'mara': "Saltá todo menos las barras"})
fam('r_', "Tocá para saltar", rg, "Perdés si chocás")

# Naves que disparan
sg = {k: "Rompé a los enemigos" for k in ['fast', 'swm', 'ufo', 'zz', 'bom', 'fort', 'bug', 'rkt']}
sg.update({'bal': "Reventá los globos", 'met': "Rompé las rocas", 'rain': "Rompé las rocas", 'hard': "Rompé los bloques",
           'tank': "Rompé los tanques", 'boss': "Rompé a los gigantes", 'frd': "Rompé solo los rojos", 'frd2': "Rompé solo los rojos"})
fam('s_', "Arrastrá la nave", sg, "Perdés si te pegan o llegan abajo",
    {'frd': "Perdés si le pegás a un verde", 'frd2': "Perdés si le pegás a un verde"})

# Tocar objetos
fam('t_', "Tocá con el dedo", {
    'big': "Tocá solo los grandes", 'sml': "Tocá solo los chicos", 'cir': "Tocá solo los círculos", 'sq': "Tocá solo los cuadrados",
    'tri': "Tocá solo los triángulos", 'st': "Tocá solo las estrellas", 'pur': "Tocá solo los violetas", 'yel': "Tocá solo los amarillos",
    'rdrop': "Tocá solo las gotas rojas", 'gr': "Tocá solo los verdes", 'gfast': "Tocá los verdes, rápido", 'gry': "Tocá los de color",
    'face': "Tocá las caras contentas", 'bomb': "Tocá todo menos las bombas", 'dots': "Tocá cada punto",
    'fast': "Tocalos rápido", 'fly': "Tocá las moscas", 'bub': "Reventá las burbujas"},
    "Perdés si tocás otro",
    {'gr': "Perdés si tocás un rojo", 'gfast': "Perdés si tocás un rojo", 'gry': "Perdés si tocás un gris", 'face': "Perdés si tocás una triste",
     'bomb': "Perdés si tocás una bomba", 'dots': "Perdés si se te escapa uno", 'fast': "Perdés si se te escapa uno",
     'fly': "Perdés si se te escapa una", 'bub': "Perdés si se te escapa una"})

fam('w_', "Arrastrá la paleta", {'shr': "Que la pelota no caiga", 'wild': "Que la pelota no caiga", 'acc': "Que la pelota no caiga",
    'mini': "Que la pelota no caiga", 'gr': "Devolvé la pelota", 'two': "Que no caiga ninguna"}, "Perdés si se te cae")
fam('z_', "Tocá para disparar", {k: "Tocá con el plato en la línea" for k in 'abg'}, "Perdés si tocás sin plato")
fam('a_', "Tocá para tirar", {k: "Tocá con la mira en el centro" for k in ['d1', 'd2', 'd3']}, "Perdés si tocás afuera")
H['a_bowl'] = ["Arrastrá y soltá", "Tirá a los pinos", "Perdés si no les pegás"]
fam('b_', "Mantené y arrastrá", {k: "Que la bola no se caiga" for k in 'aiswf'}, "Perdés si se cae")
H['b_t'] = ["Mantené y arrastrá", "Que no se caiga ninguna", "Perdés si se cae una"]

S = {
 'keep': ("Tocá la pelota", "No la dejes caer", "Perdés si se cae"),
 'jump': ("Arrastrá a los costados", "Subí por las plataformas", "Perdés si caés"),
 'brick': ("Arrastrá la paleta", "Rompé los ladrillos", "Perdés si se te cae la pelota"),
 'hoop': ("Arrastrá y soltá", "Embocá en el aro", "Perdés si no entra"),
 'rocket': ("Mantené para subir", "Pasá por los huecos", "Perdés si chocás"),
 'follow': ("Arrastrá la bolita", "Quedate en lo amarillo", "Perdés si te salís"),
 'boat': ("Arrastrá y mantené", "Pescá los peces", "Perdés si enganchás un erizo"),
 'cups': ("Seguí la bolita", "Tocá su cubilete", "Perdés si fallás"),
 'grav': ("Tocá para dar vuelta", "Esquivá los pinchos", "Perdés si chocás"),
 'land': ("Mantené y arrastrá", "Aterrizá suave en lo verde", "Perdés si caés fuerte o afuera"),
 'fish': ("Tocá para tirar el anzuelo", "Pescá los peces", "Perdés si enganchás un erizo"),
 'cross': ("Tocá para avanzar", "Cruzá sin que te pisen", "Perdés si te pisa un auto"),
 'ship': ("Tocá donde querés ir", "Rompé a los enemigos", "Perdés si te chocan"),
 'timing': ("Tocá en el momento justo", "Con la barra en lo amarillo", "Perdés si tocás afuera"),
 'clock': ("Tocá la pantalla", "Cuando llega al tiempo pedido", "Perdés si errás por mucho"),
 'plink': ("Tocá arriba para soltar", "Que no caiga en el 0", "Perdés si cae en el 0"),
 'pong': ("Tocá donde querés ir", "Devolvé la pelota", "Perdés si se te cae"),
 'slice': ("Pasá el dedo", "Cortá las frutas", "Perdés si cortás una bomba"),
 'aster': ("Mantené un lado para girar", "Rompé las rocas", "Perdés si una te toca"),
 'light': ("Tocá la pantalla", "Apenas se pone verde", "Perdés si tocás en rojo"),
 'bub': ("Arrastrá y soltá", "Juntá tres del mismo color", "Perdés si llegan abajo"),
 'catch': ("Tocá donde querés ir", "Atrapá lo bueno", "Perdés si atrapás lo rojo"),
 'pop': ("Tocá los círculos", "Antes de que el aro llegue", "Perdés si el aro llega"),
 'snake': ("Mantené un lado para girar", "Comé sin chocar", "Perdés si chocás"),
 'cata': ("Mantené y soltá", "Que caiga en el blanco", "Perdés si no acertás"),
 'rhythm': ("Tocá la columna", "Cuando la nota llega al marco", "Perdés si se te pasa una"),
 'hop': ("Tocá para saltar", "Pasá entre los tubos", "Perdés si chocás"),
 'ceil': ("Mantené para ir al techo", "Esquivá los pinchos", "Perdés si chocás"),
 'aim': ("Tocá la pantalla", "Con la mira en el centro", "Perdés si tocás lejos"),
 'run': ("Tocá para saltar", "Saltá los obstáculos", "Perdés si chocás"),
 'inv': ("Arrastrá la nave", "Rompé a los invasores", "Perdés si te pegan"),
 'hold': ("Tocá para inflar", "Quedate entre los aros", "Perdés si te pasás"),
 'dodge': ("Arrastrá para moverte", "Pasá por el hueco", "Perdés si chocás"),
 'stack': ("Tocá para soltar", "Justo arriba del anterior", "Perdés si cae afuera"),
 'orbit': ("Tocá para girar al revés", "Esquivá los cuadrados", "Perdés si chocás"),
 'balloon': ("Mantené para inflar", "Quedate entre los aros", "Perdés si te pasás"),
 'moles': ("Tocá los topos", "Antes de que se escondan", "Perdés si tocás una bomba"),
}
for k, v in S.items(): H[k] = list(v)

# Tanda dopamina
fam('ln_', "Deslizá para cambiar de carril", {
    'car': "Esquivá autos, juntá estrellas", 'night': "Esquivá los autos", 'ski': "Esquivá árboles y piedras",
    'surf': "Esquivá las rocas", 'city': "Esquivá las vallas", 'space': "Esquivá rocas, juntá gemas", 'lava': "Esquivá el fuego",
    'gate': "Pasá por cada bandera", 'farm': "Esquivá cajas, juntá frutas", 'turbo': "Esquivá los autos"},
    "Perdés si chocás", {'gate': "Perdés si te salteás una"})
fam('kn_', "Tocá para tirar", {k: "Clavá en la rueda" for k in ['log', 'wob', 'flip', 'pre', 'fast', 'small', 'target']}, "Perdés si chocás otra flecha")
for k in ['app', 'pizza', 'gold']: H['kn_' + k] = ["Tocá para tirar", "Clavá y pegale a las manzanas" if k != 'pizza' else "Clavá en la pizza", "Perdés si chocás otra flecha"]
fam('ri_', "Tocá para subir", {k: "Pasá por los huecos" for k in ['one', 'fast', 'two', 'dbl', 'wob', 'alt', 'tiny', 'moon', 'mix']}, "Perdés si tocás el aro")
H['ri_star'] = ["Tocá para subir", "Pasá los aros, juntá estrellas", "Perdés si tocás el aro"]
fam('tw_', "Arrastrá los pisos", {k: "Caé por los huecos" for k in ['base', 'red', 'move', 'thin', 'fast', 'wide', 'two', 'ice', 'fire', 'storm']}, "Perdés si caés en lo rojo")
fam('sm_', "Mantené para romper", {k: "Soltá antes de lo negro" for k in ['base', 'fast', 'dark', 'rev', 'fire', 'slow', 'stripe', 'wave', 'big', 'mix']}, "Perdés si rompés negro")
fam('zz_', "Tocá para doblar", {k: "No te salgas del camino" for k in ['base', 'fast', 'thin', 'short', 'gem', 'turbo', 'snow', 'long', 'lava', 'mix']}, "Perdés si te caés")
H['zz_gem'][1] = "Doblá y juntá gemas"
fam('sj_', "Tocá para saltar", {k: "Caé arriba del bloque" for k in ['base', 'fast', 'both', 'rush', 'var', 'tall', 'cake', 'box', 'cloud', 'crazy']}, "Perdés si el bloque te choca")
fam('hk_', "Mantené y soltá", {k: "De gancho en gancho" for k in ['base', 'far', 'star', 'saw', 'move', 'moon', 'fast', 'short', 'vine', 'mix']}, "Perdés si tocás el piso",
    {'saw': "Perdés si tocás piso o sierra", 'mix': "Perdés si tocás piso o sierra"})
H['hk_vine'][1] = "De liana en liana"
fam('dk_', "Tocá para picar", {k: "Metela en el aro" for k in ['base', 'small', 'move', 'slide', 'fast', 'heavy', 'moon', 'wind', 'beach', 'mix']}, "Perdés si toca el piso")
fam('br_', "Mantené y soltá", {k: "Que el palo llegue justo" for k in ['base', 'fast', 'thin', 'far', 'move', 'osc', 'slow', 'night', 'forest', 'pro']}, "Perdés si queda corto o largo")
fam('pt_', "Tocá las teclas", {k: "Tocalas antes de que bajen" for k in ['base', 'fast', 'three', 'five', 'dbl', 'acc', 'short', 'neon', 'wave', 'pro']}, "Perdés si se escapa una")
fam('ah_', "Arrastrá tu paleta", {k: "Hacé goles arriba" for k in ['base', 'fast', 'wide', 'hard', 'two', 'small', 'ice', 'easy', 'spin', 'mix']}, "Perdés si te hacen gol")
fam('gk_', "Arrastrá al arquero", {k: "Atajá todo" for k in ['base', 'fast', 'curve', 'rush', 'small', 'wide', 'defl', 'rain', 'lob', 'mix']}, "Perdés si te hacen gol")
fam('sh_', "Arrastrá para girar", {k: "Frená las rocas con el escudo" for k in ['base', 'two', 'fast', 'spin', 'small', 'swarm', 'wave', 'big', 'mix']}, "Perdés si tocan el planeta")
H['sh_sun'] = ["Arrastrá para girar", "Frená el fuego con el escudo", "Perdés si toca el planeta"]
fam('wj_', "Tocá para saltar", {k: "Esquivá los pinchos" for k in ['base', 'fast', 'gem', 'long', 'dense', 'ice', 'slow']}, "Perdés si chocás")
H['wj_mid'] = ["Tocá para saltar", "Esquivá pinchos y bichos", "Perdés si chocás"]
H['wj_mix'] = ["Tocá para saltar", "Esquivá pinchos y bichos", "Perdés si chocás"]
H['wj_lava'] = ["Tocá para saltar", "Esquivá el fuego", "Perdés si te quemás"]
fam('bg_', "Arrastrá el plato", {k: "Apilá lo que cae" for k in ['burger', 'pan', 'cake', 'ice', 'book', 'box', 'fast', 'wind', 'tall']}, "Perdés si se cae algo")
H['bg_bad'] = ["Arrastrá el plato", "Apilá y esquivá las bombas", "Perdés si atrapás una bomba"]
fam('fh_', "Arrastrá y mantené", {k: "Apagá el fuego" for k in ['base', 'big', 'fast', 'wind', 'deb', 'tree', 'weak', 'many', 'night', 'mix']}, "Perdés si un fuego crece mucho",
    {'deb': "Perdés si te pega un ladrillo", 'mix': "Perdés si te pega un ladrillo"})
fam('tr_', "Arrastrá la cama", {k: "Que reboten hasta la ambulancia" for k in ['base', 'many', 'fast', 'small', 'wind', 'heavy', 'moon', 'mix', 'circus']}, "Perdés si cae uno")
H['tr_ball'] = ["Arrastrá la cama", "Que reboten hasta la otra punta", "Perdés si cae una"]
fam('tu_', "Tocá para disparar", {k: "Disparales cuando apuntás" for k in ['base', 'fast', 'rev', 'tri', 'tank', 'swarm', 'slow', 'bug', 'ufo', 'rock']}, "Perdés si llegan al centro")
fam('rp_', "Tocá para soltar", {k: "Que caiga en el vaso" for k in ['base', 'fast', 'small', 'long', 'short', 'two', 'wind', 'moon', 'candy', 'mix']}, "Perdés si cae afuera")

# Cronómetros (16/11)
H.update({"cl_fast": ["Tocá la pantalla", "Frená justo en el tiempo", "Perdés si errás por mucho"], "cl_long": ["Tocá la pantalla", "Frená justo en el tiempo", "Perdés si errás por mucho"], "cl_blind": ["Tocá la pantalla", "Frená justo en el tiempo", "Perdés si errás por mucho"], "cl_fine": ["Tocá la pantalla", "Frená justo en el tiempo", "Perdés si errás un poquito"], "cl_bar": ["Tocá la pantalla", "Frená la barra en la raya", "Perdés si errás por mucho"], "cl_bar2": ["Tocá la pantalla", "Frená la barra en la raya", "Perdés si errás por mucho"], "cl_tun": ["Tocá la pantalla", "Frená la pelota en la raya", "Perdés si errás por mucho"], "cl_tun2": ["Tocá la pantalla", "Frená la pelota en la raya", "Perdés si errás por mucho"]})
# Latas (16/11)
H.update({"smash": ["Tocá donde querés tirar", "Tirá todas las latas del estante", "Perdés si se te acaban las pelotas"]})
# 100 nuevos, tanda 1 (18/11)
H.update({"pochoclo": ["Tocá el pochoclo", "Que no vuelva a la olla", "Perdés si cae sin tocarlo"], "mosquito": ["Tocá el mosquito", "Aplastalo rápido", "Perdés si te pica"], "cohetes": ["Tocá los cohetes", "Arriba de todo valen doble", "Perdés si caen sin explotar"], "martillo": ["Tocá cuando esté arriba del clavo", "3 golpes por clavo", "Perdés si le pegás a la madera"], "soga": ["Tocá para saltar", "Saltá cuando pasa la soga", "Perdés si te enganchás"], "paraguas": ["Arrastrá el paraguas", "Tapá al nene de la lluvia", "Perdés si una gota lo moja"], "grua": ["Tocá para bajar la garra", "Agarrá un peluche", "Perdés si bajás sin agarrar nada"], "vaso": ["Mantené apretado y soltá", "Llená hasta la franja verde", "Perdés si se rebalsa o falta"], "cortasoga": ["Tocá para cortar la soga", "Que el caramelo caiga en la boca", "Perdés si cae afuera"], "pinata": ["Tocá la piñata", "Con 6 golpes se rompe", "Perdés si se acaba el tiempo"], "vidrios": ["Tocá las ventanas", "Rompelas todas", "Perdés si una se escapa"], "sapo": ["Tocá para saltar", "Subí de nenúfar en nenúfar", "Perdés si caés al agua"], "bateo": ["Tocá cuando llega la pelota", "Batea fuerte", "Perdés si pasa de largo"], "penal": ["Tocá dónde patear", "Hacé el gol", "Perdés si ataja o va afuera"], "lenador": ["Tocá izquierda o derecha", "Hachá el tronco", "Perdés si te pega una rama"], "muneco": ["Tocá el muñeco", "Pegale todo lo que puedas", "Termina a los 15 segundos"], "plantas": ["Tocá la planta", "Regá las que se secan", "Perdés si una se seca"], "hormigas": ["Tocá las hormigas", "Aplastalas", "Perdés si llegan a la torta"], "pirata": ["Tocá para disparar", "Hundí los barcos", "Perdés si un barco se escapa"], "bolos": ["Tocá dónde tirar", "Volteá todos los bolos", "Perdés si quedan muchos parados"]})
H.update({"esqui": ["Arrastrá al esquiador", "Pasá entre las banderas", "Perdés si pasás por afuera"], "limpia": ["Arrastrá el limpiador", "Sacá el barro del vidrio", "Perdés si se llena de barro"], "carrera": ["Tocá rapidísimo", "Que tu auto rojo llegue primero", "Perdés si gana el otro"], "flipper": ["Tocá del lado de la pelota", "Pegale con la paleta", "Perdés si se cae abajo"], "parrilla": ["Tocá el chorizo doradito", "Sacalo antes de que se queme", "Perdés si se quema"], "luzroja": ["Mantené para caminar", "Soltá cuando se da vuelta", "Perdés si te ve caminando"], "pezglobo": ["Tocá para inflarte", "Justo cuando llega el tiburón", "Perdés si te muerde"], "pararrayos": ["Arrastrá el pararrayos", "Ponelo bajo la nube que titila", "Perdés si el rayo pega en una casa"], "jardin": ["Tocá el carril", "Dispará a los zombis", "Perdés si llegan a las plantas"], "equilibrista": ["Tocá del lado contrario", "Que no se caiga", "Perdés si se inclina mucho"], "ovejas": ["Tocá para saltar", "Que la oveja pase la cerca", "Perdés si choca la cerca"], "pesca": ["Tocá cuando se hunde el corcho", "Sacá el pez", "Perdés si tardás"], "malabar": ["Tocá del lado de la pelota", "Cuando baja a la mano", "Perdés si se cae una"], "hamaca": ["Tocá cuando está atrás", "Andá cada vez más alto", "Perdés si se frena"], "prensa": ["Tocá cuando la lata está abajo", "Aplastalas todas", "Perdés si se escapa una"], "inflador": ["Tocá rápido", "Que la rueda quede en lo verde", "Perdés si se desinfla o explota"], "cruzar": ["Tocá para avanzar", "Cruzá la calle", "Perdés si te pisa un auto"], "camaleon": ["Tocá la mosca", "El camaleón saca la lengua", "Perdés si una mosca se escapa"], "frenar": ["Mantené para frenar", "Pará el tren en la raya", "Perdés si te pasás o quedás corto"], "remo": ["Tocá izquierda y derecha", "Alternando, para ir rápido", "Perdés si el otro te saca mucha ventaja"]})
H.update({"cortapasto": ["Arrastrá la cortadora", "Cortá el pasto alto", "Perdés si pisás una piedra"], "plastico": ["Tocá las burbujas", "Reventalas todas", "Perdés si se acaba la barra"], "minigolf": ["Tocá para pegarle", "Pasá entre las aspas", "Perdés si pega en el molino"], "aro": ["Tocá para tirar", "Cuando el aro pasa arriba", "Perdés si no entra"], "faro": ["Mantené para girar la luz", "Pará la luz sobre el barco", "Perdés si un barco choca"], "patito": ["Tocá cuando toca el agua", "Que la piedra siga saltando", "Perdés si se hunde"], "paracaidas": ["Tocá para abrirlo", "Lo más abajo que te animes", "Perdés si lo abrís tarde"], "candado": ["Tocá en el punto", "Cuando pasa la aguja", "Perdés si te pasás o tocás antes"], "cuchillo": ["Tocá para cortar", "Cortá la verdura", "Perdés si cortás la mano"], "oso": ["Tocá para morder", "Cuando el salmón pasa por la boca", "Perdés si se escapa"], "patos": ["Tocá los patos", "Cada pato llena la barra", "Perdés si se vacía la barra"], "tejo": ["Mantené y soltá", "Que pare en el centro", "Perdés si queda afuera"], "rapidos": ["Mantené: derecha. Soltá: izquierda", "Esquivá las piedras", "Perdés si chocás"], "tambor": ["Tocá cuando llega el aro", "Justo sobre el tambor", "Perdés si tocás antes o tarde"], "trapecio": ["Tocá para soltarte", "Agarrá el otro trapecio", "Perdés si caés a la red"], "platos": ["Tocá los platos", "Rompelos en el aire", "Perdés si cae uno"], "carpintero": ["Tocá rápido", "Pará si viene el halcón", "Perdés si picás con el halcón"], "bocon": ["Mantené para abrir la boca", "Comé caramelos, no piedras", "Perdés si comés una piedra"], "almohada": ["Tocá cuando levanta la almohada", "Si se tapa, esperá", "Perdés si tocás cuando se tapa"], "mozo": ["Arrastrá la bandeja", "Que no se caigan los vasos", "Perdés si se cae la pila"]})
H.update({"demoledora": ["Tocá para soltar la bola", "Tirá el edificio", "Perdés si quedan muchos bloques"], "colibri": ["Mantené para volar", "Quedate frente a la flor", "Perdés si tocás arriba o abajo"], "ovni": ["Mantené para el rayo", "Llevate las vacas", "Perdés si el rayo toca un avión"], "bebes": ["Tocá al bebé", "Dalo vuelta antes de la raya", "Perdés si pasa la raya"], "oro": ["Tocá para tirar el gancho", "Agarrá el oro", "Perdés si no agarrás nada"], "espadas": ["Tocá arriba o abajo", "Poné la espada donde ataca", "Perdés si te pega"], "bungee": ["Tocá abajo de todo", "Agarrá la estrella", "Perdés si tocás antes o tarde"], "levadizo": ["Mantené: sube. Soltá: baja", "Arriba para barcos, abajo para autos", "Perdés si choca un barco"], "luciernagas": ["Tocá la luciérnaga", "Mientras brilla", "Perdés si se apaga sin tocarla"], "lanzador": ["Tocá cuando apunta a lo verde", "Soltá la bola", "Perdés si cae afuera"], "montana": ["Mantené para acelerar", "Soltá antes de la curva roja", "Perdés si entrás rápido a la curva"], "fogata": ["Frotá de costado", "Fuego en la zona verde", "Perdés si se apaga o se pasa"], "guitarra": ["Tocá la cuerda que brilla", "Antes de que se apague", "Perdés si tocás otra"], "cartero": ["Tocá para tirar el diario", "Embocalo en el buzón", "Perdés si un buzón queda vacío"], "sortija": ["Tocá bajo la sortija", "Agarrala al pasar", "Perdés si pasás sin agarrarla"], "foto": ["Tocá para sacar la foto", "Con el animal en el cuadro", "Perdés si sale vacía"], "clavado": ["Tocá: bolita. Tocá: abrite", "Girá y abrite antes del agua", "Perdés si caés hecho bolita"], "sacos": ["Tocá cuando se llena el círculo", "Saltá al ritmo", "Perdés si te salteás uno"], "linterna": ["Arrastrá la linterna", "Alumbrá a los monstruos", "Perdés si llegan a la cama"], "escarabajo": ["Tocá rápido", "Subí la bola a la bandera", "Perdés si rueda hasta abajo"]})
H.update({"torre": ["Tocá para soltar el bloque", "Apilalo arriba de la torre", "Perdés si se cae"], "bala": ["Tocá para disparar", "Cuando los puntos llegan a la red", "Perdés si caés afuera"], "volcan": ["Tocá las piedras de lava", "Antes de que caigan", "Perdés si pegan en una casa"], "delfin": ["Tocá para saltar", "Pasá por el aro", "Perdés si no pasás"], "estadio": ["Tocá cuando llega la ola", "Parate en tu lugar", "Perdés si tocás antes o tarde"], "pisoton": ["Arrastrá de costado", "Salí de la sombra", "Perdés si te pisan"], "duelo": ["Esperá", "Tocá cuando el cielo se pone rojo", "Perdés si tocás antes o tarde"], "gato": ["Tocá para empujar", "Tirá las cosas de la mesa", "Perdés si una se escapa"], "aspiradora": ["Tocá para girar", "Juntá la mugre", "Perdés si chocás la pared"], "moto": ["Mantené en el aire", "Caé con las dos ruedas", "Perdés si caés de cabeza"], "papilla": ["Tocá para mandar la cuchara", "Que llegue con la boca abierta", "Perdés si llega cerrada"], "tirolesa": ["Tocá para soltarte", "Caé en la pileta", "Perdés si caés afuera"], "papa": ["Tocá para pasar la papa", "Antes de quemarte", "Perdés si tocás con la papa en el aire"], "rieles": ["Arrastrá de costado", "Abrí en los rieles, cerrá en las puertas", "Perdés si chocás"], "gelatina": ["Mantené: alta. Soltá: ancha", "Pasá por el hueco", "Perdés si chocás la pared"], "jabon": ["Deslizá de lado a lado", "Cortá todo el jabón", "Perdés si se acaba la barra"], "subte": ["Tocá frente a la puerta", "Subite al subte", "Perdés si tocás la pared o se va"], "fantasma": ["Mantené: atravesás. Soltá: comés", "Atravesá paredes, comé caramelos", "Perdés si chocás una pared"], "jirafa": ["Mantené para estirarte", "Comé la hoja", "Perdés si tocás las espinas"], "helado": ["Tocá las gotas", "Antes de que caigan", "Perdés si se cae una"]})
H.update({"pompas": ["Tocá las pompas", "Reventalas", "Perdés si una se va arriba"], "cucarachas": ["Tocá las cucarachas", "Aplastalas", "Perdés si una cruza"], "fugaz": ["Tocá la estrella", "Mientras cruza el cielo", "Perdés si se va"], "medusas": ["Tocá las medusas", "Antes de que suban", "Perdés si una llega arriba"], "meteoritos": ["Tocá los meteoritos", "Antes de que caigan", "Perdés si uno llega a la ciudad"], "tostadora": ["Tocá arriba de todo", "Agarrá la tostada en el cuadro", "Perdés si tocás antes o tarde"], "flecha": ["Tocá para tirar", "Cuando la manzana pasa por la línea", "Perdés si errás"], "llave": ["Tocá para bajar la llave", "Justo arriba de la cerradura", "Perdés si errás"], "hoyo": ["Tocá para frenar", "Con la pelota arriba del hoyo", "Perdés si errás"], "sombrilla": ["Arrastrá la sombrilla", "Que la sombra tape al que duerme", "Perdés si se quema"], "ruta": ["Arrastrá el auto", "Seguí el camino", "Perdés si te salís"], "inflaglobo": ["Tocá rápido", "Inflá el globo hasta que explote", "Perdés si se desinfla"], "manzanas": ["Tocá la manzana", "Mientras se cae", "Perdés si llega al piso"], "ratones": ["Tocá al ratón", "Mientras corre", "Perdés si llega al agujero"], "pescaditos": ["Tocá los peces", "Mientras saltan", "Perdés si vuelven al agua"], "marcianos": ["Tocá a los marcianos", "Antes de que aterricen", "Perdés si uno llega al piso"], "pulgas": ["Tocá las pulgas", "Sacáselas al perro", "Perdés si una se escapa"], "incendio": ["Tocá el fuego", "Apagá las ventanas", "Perdés si una se quema toda"], "aranas": ["Tocá las arañas", "Antes de que bajen", "Perdés si una llega a la cama"], "palomas": ["Tocá las palomas", "Espantalas de la estatua", "Perdés si una se queda mucho"]})
H.update({"hojas": ["Tocá las hojas", "Antes de que caigan", "Perdés si una llega al piso"], "globos": ["Tocá los globos", "Reventalos", "Perdés si uno se escapa"], "fantasmitas": ["Tocá los fantasmas", "Mientras se asoman", "Perdés si uno se va"], "caracoles": ["Tocá los caracoles", "Antes de la lechuga", "Perdés si uno llega"], "goteras": ["Tocá las gotas", "Antes de que caigan", "Perdés si una llega al piso"], "abejas": ["Tocá las abejas", "Antes de la flor", "Perdés si una llega"], "pajaritos": ["Tocá los pajaritos", "Antes de que se vuelen", "Perdés si uno se va"], "lucecitas": ["Tocá la luz que titila", "Antes de que se apague", "Perdés si se apaga"], "copos": ["Tocá los copos", "Antes de que caigan", "Perdés si uno llega al piso"], "cangrejos": ["Tocá los cangrejos", "Antes del mar", "Perdés si uno llega"], "baldazo": ["Tocá cuando pasa abajo", "Mojalo con el balde", "Perdés si errás o se va"], "pinguino": ["Arrastrá al pingüino", "Comé los pescados", "Perdés si chocás una piedra"], "barrilete": ["Arrastrá el barrilete", "Esquivá los pájaros", "Perdés si te toca uno"], "cinchada": ["Tocá rápido", "Tirá de la soga", "Perdés si te ganan"], "carnivora": ["Tocá cuando la mosca está en el círculo", "Que la planta se la coma", "Perdés si errás"], "bolsa": ["Tocá cuando vuelve la bolsa", "Pegale con el guante", "Perdés si te pega o errás"], "saltarana": ["Tocá para saltar", "Comete la mosca de arriba", "Perdés si errás"], "tacho": ["Tocá para tirar el papel", "Que caiga en el tacho", "Perdés si errás"], "voley": ["Tocá cuando llega la pelota", "En el círculo de tus manos", "Perdés si tocás antes o tarde"], "regadera": ["Arrastrá la regadera", "Regá la planta que se seca", "Perdés si una se seca"]})
H.update({"artificiales": ["Tocá los cohetes", "Hacelos explotar", "Perdés si uno se va"], "tumbas": ["Tocá las manos", "Que vuelvan a la tumba", "Perdés si una se queda"], "nubes": ["Tocá las nubes", "Antes de que lleguen al picnic", "Perdés si una llega"], "caries": ["Tocá las manchitas", "Limpiá los dientes", "Perdés si una se pone negra"], "murcielagos": ["Tocá los murciélagos", "Antes de que crucen", "Perdés si uno cruza"], "aletas": ["Tocá las aletas", "Antes de que lleguen al bañista", "Perdés si una llega"], "polillas": ["Tocá las polillas", "Antes de la lámpara", "Perdés si una llega"], "conejos": ["Tocá los conejos", "Antes de las zanahorias", "Perdés si uno llega"], "pelusas": ["Tocá las pelusas", "Antes del sillón", "Perdés si una se mete"], "manchas": ["Tocá las manchas", "Antes de que crezcan", "Perdés si una crece toda"], "luna": ["Tocá para lanzar", "Pegale a la luna en el punto", "Perdés si errás"], "surf": ["Arrastrá al surfista", "Quedate en la ola", "Perdés si te caés de la ola"], "trepar": ["Tocá rápido", "Subí la soga", "Perdés si te alcanza el agua"], "pique": ["Tocá cuando sube la pelota", "A la altura de tu mano", "Perdés si tocás antes o tarde"], "red": ["Tocá para bajar la red", "Cuando pasa un pez", "Perdés si errás o se escapa"], "colchon": ["Arrastrá el colchón", "Atajá a los que saltan", "Perdés si uno cae afuera"], "sumergir": ["Tocá cuando llega la ola", "Sumergite", "Perdés si te agarra la ola"], "escalada": ["Tocá en la piedra roja", "Agarrate y subí", "Perdés si errás"], "chimenea": ["Tocá para soltar el regalo", "Que caiga en la chimenea", "Perdés si errás o te pasás"], "sandias": ["Tocá las sandías", "Antes de que caigan", "Perdés si una cae"]})
H.update({"platillos": ["Tocá los platillos", "Antes de que aterricen", "Perdés si uno aterriza"], "huevitos": ["Tocá los huevitos", "Mientras se asoman", "Perdés si uno se esconde"], "gusanos": ["Tocá los gusanitos", "Mientras se asoman", "Perdés si uno se esconde"], "misiles": ["Tocá los misiles", "Antes de la base", "Perdés si uno llega"], "ventanas": ["Tocá las pelotas", "Antes de las ventanas", "Perdés si rompen una"], "chispas": ["Tocá las chispas", "Antes de la carpa", "Perdés si una llega"], "lava": ["Tocá las burbujas", "Antes de que exploten", "Perdés si una explota"], "pinas": ["Tocá las piñas", "Antes de que caigan", "Perdés si una le cae al oso"], "barcos": ["Tocá los barcos", "Antes de la isla", "Perdés si uno llega"], "corchos": ["Tocá los corchos", "Mientras vuelan", "Perdés si uno cae"], "tenis": ["Tocá cuando la pelota llena el círculo", "Devolvela", "Perdés si tocás antes o tarde"], "pecera": ["Tocá para tirar comida", "Que caiga en el pez", "Perdés si errás"], "ascensor": ["Tocá para correr", "Con las puertas abiertas", "Perdés si se cierran"], "autopista": ["Arrastrá el auto", "Esquivá a los otros", "Perdés si chocás"], "ovejero": ["Arrastrá al perro", "Que las ovejas reboten", "Perdés si una se cae"], "chorro": ["Tocá rápido", "Mantené la pelota arriba", "Perdés si se cae"], "largada": ["Esperá", "Tocá cuando se apagan las luces", "Perdés si tocás antes o tarde"], "mono": ["Arrastrá al mono", "Agarrá bananas", "Perdés si te pega un coco"], "flotador": ["Arrastrá el flotador", "Esquivá los troncos", "Perdés si chocás"], "mariposas": ["Arrastrá la red", "Atrapá las mariposas", "Perdés si una se escapa"]})
H.update({"ranitas": ["Tocá las ranitas", "Mientras saltan", "Perdés si una llega arriba"], "dinos": ["Tocá el huevo que se rompe", "Antes de que salga el dino", "Perdés si sale uno"], "astronautas": ["Tocá a los astronautas", "Antes de que se vayan", "Perdés si uno se pierde"], "fresas": ["Tocá las frutillas", "Antes de que se caigan", "Perdés si una cae"], "playa": ["Tocá las pelotas", "Antes del mar", "Perdés si una llega"], "monstruos": ["Tocá los monstruitos", "Mientras se asoman", "Perdés si uno sale"], "petardos": ["Tocá los petardos", "Antes de que exploten", "Perdés si uno explota"], "despertadores": ["Tocá los despertadores", "Apagalos", "Perdés si uno suena mucho"], "caramelos": ["Arrastrá la bolsa", "Juntá caramelos", "Perdés si te pega una piedra"], "trineo": ["Arrastrá el trineo", "Juntá regalos", "Perdés si chocás un árbol"], "pizza": ["Arrastrá la pizza", "Atrapá los ingredientes", "Perdés si se cae uno"], "nave": ["Arrastrá la nave", "Esquivá los asteroides", "Perdés si chocás"], "cabezazo": ["Tocá cuando llega la pelota", "Al círculo de la cabeza", "Perdés si tocás antes o tarde"], "bowling": ["Tocá para tirar", "Cuando los pinos están en el medio", "Perdés si errás"], "charcos": ["Tocá para saltar", "Pasá los charcos", "Perdés si pisás uno"], "avion": ["Tocá para despegar", "En la zona verde", "Perdés si tocás antes o te pasás"], "lata": ["Tocá cuando llega la lata", "Pateala", "Perdés si tocás antes o tarde"], "tolva": ["Tocá para soltar", "Llená cada vagón", "Perdés si pasa uno vacío"], "chocala": ["Tocá cuando llega la mano", "Chocala", "Perdés si tocás antes o tarde"], "escape": ["Tocá rápido", "Corré", "Perdés si te alcanza el perro"]})
H.update({"avioncito": ["Tocá para subir", "Pasá entre las rocas", "Perdés si chocás"], "galaxia": ["Arrastrá la nave", "Dispara sola: rompé las rocas", "Perdés si te choca una"]})
H.update({"animalitos": ["Tocá los animales", "Antes de que se escondan", "Perdés si uno se esconde"], "feria": ["Tocá los patitos", "Los dorados valen doble", "Perdés si uno se escapa"], "canasta": ["Arrastrá el bol", "Atrapá las frutas", "Perdés si cae una"], "hamburguesa": ["Arrastrá el plato", "Atrapá los ingredientes", "Perdés si cae uno"], "cortafrutas": ["Pasá el dedo", "Cortá las frutas", "Perdés si cae una entera"], "conejo": ["Arrastrá de costado", "Subí por las plataformas", "Perdés si caés"], "autos": ["Arrastrá el auto", "Esquivá a los demás", "Perdés si chocás"], "ladrillos": ["Arrastrá la paleta", "Rompé los ladrillos", "Perdés si se te cae la pelota"]})
H.update({"corredor": ["Tocá para saltar", "Saltá los bichos, juntá monedas", "Perdés si chocás"], "pecesito": ["Mantené para subir", "Esquivá los peces globo", "Perdés si chocás"], "pinchos": ["Arrastrá a la coneja", "Esquivá los pinchos", "Perdés si te pega uno"], "gallina": ["Tocá para avanzar", "Cruzá las calles", "Perdés si te pisa un auto"], "jueguito": ["Tocá la pelota", "Hacé jueguito", "Perdés si toca el piso"]})
H.update({"invasores": ["Arrastrá la nave", "Dispara sola: bajá a los invasores", "Perdés si te pegan"], "helice": ["Mantené para subir", "Esquivá los pinchos", "Perdés si chocás"], "ranita": ["Tocá para saltar", "Caé en la madera", "Perdés si caés al agua"], "paredes": ["Tocá para saltar", "Esquivá los pinchos", "Perdés si chocás"], "picada": ["Tocá rapidísimo", "Que tu auto rojo llegue primero", "Perdés si gana el negro"], "sandia": ["Tocá para tirar", "Clavá cuchillos en la sandía", "Perdés si pegás a otro cuchillo"], "dardos": ["Tocá para tirar", "Cuando el blanco pasa por la línea", "Perdés si errás"], "culebra": ["Tocá izquierda o derecha", "Comé frutas", "Perdés si chocás"], "apilar": ["Tocá para soltar", "Justo arriba del anterior", "Perdés si cae afuera"]})
H.update({"garra": ["Tocá para bajar la garra", "Agarrá un peluche", "Perdés si no agarrás nada"], "caramelo": ["Tocá para cortar la soga", "Que caiga en la boca", "Perdés si cae afuera"], "hachero": ["Tocá izquierda o derecha", "Hachá el tronco", "Perdés si te pega una rama"], "carriles": ["Tocá a un lado del auto", "Esquivá conos y barriles", "Perdés si chocás"], "pingpong": ["Arrastrá tu paleta", "Devolvé la pelota", "Perdés si se te pasa"], "arquero": ["Arrastrá al arquero", "Atajá los tiros", "Perdés si te hacen gol"], "semaforo": ["Esperá el verde", "Tocá rápido", "Perdés si tocás antes o tarde"]})
H.update({"abeja": ["Tocá para aletear", "Pasá entre los pilares", "Perdés si chocás"], "nieve": ["Tocá para saltar", "Saltá los pinchos de hielo", "Perdés si chocás"], "slalom": ["Arrastrá al pingüino", "Pasá entre las banderas", "Perdés si pasás por afuera"], "curvas": ["Arrastrá el auto", "Quedate en la ruta", "Perdés si te salís"], "rebotes": ["Arrastrá la cama elástica", "Que reboten los animales", "Perdés si uno toca el piso"], "lluvia": ["Arrastrá el paraguas", "Tapá al pollito", "Perdés si se moja"]})
H.update({"karate": ["Tocá en el cuadro rojo", "Partí las tablas", "Perdés si pasa una"], "pescar": ["Esperá el pique", "Tocá rápido", "Perdés si tocás antes o tarde"], "fuerza": ["Tocá arriba de todo", "Tocá la campana", "Perdés si te quedás corto"], "cortapasto2": ["Arrastrá la cortadora", "Cortá el pasto alto", "Perdés si crece del todo"], "torreta": ["Tocá para disparar", "Cuando apunta a un enemigo", "Perdés si llegan al medio"], "bateo2": ["Tocá cuando llega", "Bateá la pelota", "Perdés si pasa de largo"]})
missing = [i for i in ids if i not in H]
extra = [i for i in H if i not in ids]
longest = sorted(((sum(len(x.split()) for x in v), k) for k, v in H.items() if k in ids), reverse=True)[:5]
print('faltan', missing, 'sobran', len(extra), 'más largos', longest, file=sys.stderr)
open('help.js', 'w', encoding='utf-8').write('  var HELP = ' + json.dumps({k: v for k, v in H.items() if k in ids}, ensure_ascii=False) + ';\n')
