# ok35 (27/11: "todos tienen la misma maldita mecánica... únicamente 2 juegos por mecánica"):
import json
# se agrupó el catálogo por lo que hacés con el dedo (no por el escenario) y quedan 2 por mecánica.
# Los demás siguen en el código, solo salen del catálogo.
def R35(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)

MECA = [
  ("Tocá lo que aparece", ["animalitos", "feria"]),
  ("Tocá cuando llega", ["bateo2", "karate"]),
  ("Esperá la señal", ["semaforo", "pescar"]),
  ("Cronómetro", ["clock", "cl_fast"]),
  ("Frená la barra", ["timing", "fuerza"]),
  ("Apilá", ["apilar", "torre"]),
  ("Soltá sobre el blanco", ["caramelo", "garra"]),
  ("Tirá al blanco que se mueve", ["sandia", "dardos"]),
  ("Tocá para volar", ["avioncito", "abeja"]),
  ("Mantené para volar", ["pecesito", "helice"]),
  ("Saltá obstáculos", ["corredor", "nieve"]),
  ("Subí saltando", ["ranita", "conejo"]),
  ("Cruzá y cambiá de carril", ["carriles", "gallina"]),
  ("Cambiá de lado", ["hachero", "paredes"]),
  ("Esquivá arrastrando", ["pinchos", "autos"]),
  ("Seguí el camino", ["slalom", "curvas"]),
  ("Atrapá arrastrando", ["canasta", "hamburguesa"]),
  ("Paleta y pelota", ["ladrillos", "pingpong"]),
  ("Mantené en el aire", ["jueguito", "rebotes"]),
  ("Atajá y tapá", ["arquero", "lluvia"]),
  ("Hockey", ["ah_base"]),
  ("Limpiá pasando", ["limpia", "cortapasto2"]),
  ("Nave que dispara", ["galaxia", "invasores"]),
  ("Tocá rapidísimo", ["picada", "muneco"]),
  ("Tirá con física", ["smash", "bolos"]),
  ("Culebrita", ["culebra"]),
  ("Caída por la torre", ["tw_base"]),
  ("Pegale del lado de la pelota", ["flipper", "malabar"]),
  ("Cortá deslizando", ["cortafrutas"]),
  ("Torreta", ["torreta"]),
]
KEEP = [i for _, l in MECA for i in l]
# los 150 nuevos (27/11: "150 juegos más, todos con mecánicas diferentes"): todos entran
import glob as _g, re as _re
for _f in sorted(_g.glob('fg[0-9]*.js')):
    KEEP += _re.findall(r'RG\("([a-z0-9]+)"', open(_f, encoding='utf-8').read())
# 28/11 "algunos juegos son muy difíciles de entender": fuera los de dos reglas, medidor, apuntar o control al revés
FUERA_FG = ['gancho', 'reaccion', 'lancha', 'derrape', 'pool', 'vias', 'cruce', 'alunizaje', 'guerranieve', 'martillo2',
            'escoba', 'balanza', 'bolita', 'laser', 'impulso', 'faro2', 'hamaca2', 'colinas', 'mortal', 'rally', 'peloton',
            'carga', 'malvavisco', 'sapitos', 'hamster', 'torrecanon', 'barrera', 'antiaerea', 'justa', 'dron', 'girar',
            'helirescate', 'pescaprofunda', 'escalada2', 'linterna2', 'wheelie', 'mariposas2', 'avioncirculo', 'gato2', 'cuerdafloja', 'boxeo']
KEEP = [i for i in KEEP if i not in FUERA_FG]
assert len(KEEP) == len(set(KEEP))
GFAM = {i: 'm:' + m for m, l in MECA for i in l if len(l) > 1}
R35('  (function () { var sd = 20260;', '  var GFAM = ' + json.dumps(GFAM) + '; var KEEP2 = %s; CATALOG = CATALOG.filter(function (g) { return KEEP2.indexOf(g.id) >= 0; }); /* ok35: 2 por mecánica */\n  (function () { var sd = 20260;' % json.dumps(KEEP))
print('ok35', len(KEEP))
