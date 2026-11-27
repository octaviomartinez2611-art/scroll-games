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
assert len(KEEP) == len(set(KEEP))
R35('  (function () { var sd = 20260;', '  var KEEP2 = %s; CATALOG = CATALOG.filter(function (g) { return KEEP2.indexOf(g.id) >= 0; }); /* ok35: 2 por mecánica */\n  (function () { var sd = 20260;' % json.dumps(KEEP))
print('ok35', len(KEEP))
