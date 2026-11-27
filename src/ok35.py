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
  ("Tocá cuando llega", ["bateo", "chocala"]),
  ("Esperá la señal", ["light", "duelo"]),
  ("Cronómetro", ["clock", "cl_fast"]),
  ("Frená la barra", ["timing", "candado"]),
  ("Apilá", ["stack", "torre"]),
  ("Soltá sobre el blanco", ["cortasoga", "grua"]),
  ("Tirá al blanco que se mueve", ["kn_log", "a_d1"]),
  ("Tocá para volar", ["avioncito", "ri_one"]),
  ("Mantené para volar", ["pecesito", "rocket"]),
  ("Saltá obstáculos", ["corredor", "soga"]),
  ("Subí saltando", ["sapo", "conejo"]),
  ("Cruzá y cambiá de carril", ["ln_car", "gallina"]),
  ("Cambiá de lado", ["lenador", "wj_base"]),
  ("Esquivá arrastrando", ["pinchos", "autos"]),
  ("Seguí el camino", ["esqui", "ruta"]),
  ("Atrapá arrastrando", ["canasta", "hamburguesa"]),
  ("Paleta y pelota", ["ladrillos", "pong"]),
  ("Mantené en el aire", ["jueguito", "colchon"]),
  ("Atajá y tapá", ["gk_base", "paraguas"]),
  ("Hockey", ["ah_base"]),
  ("Limpiá pasando", ["limpia", "cortapasto"]),
  ("Nave que dispara", ["galaxia", "inv"]),
  ("Tocá rapidísimo", ["carrera", "muneco"]),
  ("Tirá con física", ["smash", "bolos"]),
  ("Culebrita", ["snake"]),
  ("Caída por la torre", ["tw_base"]),
  ("Pegale del lado de la pelota", ["flipper", "malabar"]),
  ("Cortá deslizando", ["cortafrutas"]),
  ("Torreta", ["tu_base"]),
]
KEEP = [i for _, l in MECA for i in l]
assert len(KEEP) == len(set(KEEP))
R35('  (function () { var sd = 20260;', '  var KEEP2 = %s; CATALOG = CATALOG.filter(function (g) { return KEEP2.indexOf(g.id) >= 0; }); /* ok35: 2 por mecánica */\n  (function () { var sd = 20260;' % json.dumps(KEEP))
print('ok35', len(KEEP))
