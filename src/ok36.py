# ===== ok36 (28/11): plataforma al nivel de TikTok (ok36.css + ok36.js) =====
def R36(a, b):
    global s
    assert s.count(a) == 1, ('ok36', a[:70])
    s = s.replace(a, b, 1)
R36('/* ok27: nivel en cada juego */', open('ok36.css', encoding='utf-8').read() + '\n/* ok27: nivel en cada juego */')
R36('  /* ---------- main loop ---------- */', open('ok36.js', encoding='utf-8').read() + '\n  /* ---------- main loop ---------- */')
print('ok36')
# fondos nuevos para los juegos viejos que quedaban lisos (cronómetros, Clavala, Hockey de mesa)
R36('  function decor(c, g) {\n', '''  var SCX = { clock: "stadium", cl_fast: "stadium", cl_long: "stadium", cl_blind: "stadium", cl_cent: "stadium", cl_bar: "neon", cl_barb: "neon", cl_tun: "neon", cl_tunl: "neon", timing: "neon", ah_base: "neon" };
  function decor(c, g) {
    if (SCX[g.cfg.id] && typeof SC === "function") { c.save(); SC(c, g.W, g.H, performance.now() / 1000, SCX[g.cfg.id], { gy: g.H * (SCX[g.cfg.id] === "stadium" ? 0.97 : 0.62), pt: g.pt }); c.restore(); return; }
''')
print('ok36b')
