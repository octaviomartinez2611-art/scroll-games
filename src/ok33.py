# ok33 (27/11, "sigue sin ser adictivo"): RACHA DE JUEGOS, estilo microjuegos.
# Cada juego tiene una meta corta (8 puntos = 8 puntitos debajo del puntaje). Al llegar: festejo, la racha sube,
# te da puntos extra y pasa solo al juego siguiente, que va un poco más rápido. Perder corta la racha.
def R33(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)

R33('.lv.up b { color: #ffd23f; }\n', '''.lv.up b { color: #ffd23f; }
/* ok33: meta del juego y racha */
.meta { display: flex; gap: 4px; margin-top: 5px; justify-content: center; pointer-events: none; }
.meta i { width: 9px; height: 9px; border-radius: 50%; background: rgba(255, 255, 255, 0.22); transition: background 0.15s, transform 0.15s; }
.meta i.on { background: #ffd23f; transform: scale(1.2); }
.racha { display: none; margin-top: 6px; font: 900 13px/1 var(--display); color: #17121f; background: #ffd23f; border-radius: 10px; padding: 4px 9px; pointer-events: none; width: max-content; }
.racha.on { display: block; }
.racha.hot { background: #ff4d6d; color: #fff; }
.racha.rota { display: block; background: rgba(255, 255, 255, 0.22); color: #fff; text-decoration: line-through; }
.racha.pop { animation: rpop 0.5s; }
@keyframes rpop { 0% { transform: scale(1); } 40% { transform: scale(1.6); } 100% { transform: scale(1); } }
''')
R33('<em></em></span></div><div class="c"><span class="score">0</span><span class="best">Mejor 0</span></div>', '<em></em></span><span class="racha"></span></div><div class="c"><span class="score">0</span><span class="best">Mejor 0</span><span class="meta"></span></div>')
R33('  UI.onEnd = function (g) {\n', open('ok33.js', encoding='utf-8').read() + '  UI.onEnd = function (g) {\n')
print('ok33')
