s=open('swipe-arcade.html',encoding='utf-8').read()
b64=open('silent.b64').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
i=s.index("  /* ---------- sound ---------- */"); j=s.index("  function vib(ms)")
s=s[:i]+'''  /* ---------- sound ---------- */
  /* Web Audio. En iPhone el sonido de la web se silencia con el botón de silencio: para que suene igual
     se marca la sesión como "playback" y se reproduce un audio mudo al primer toque. */
  var AC = null, MG = null, lastSfx = 0, SIL = null;
  function audioUp() {
    try {
      if (navigator.audioSession) navigator.audioSession.type = "playback";
      if (!AC) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return; AC = new C(); MG = AC.createGain(); MG.gain.value = 1.6; MG.connect(AC.destination); }
      if (AC.state !== "running") AC.resume();
      var b = AC.createBuffer(1, 1, 22050), src = AC.createBufferSource(); src.buffer = b; src.connect(AC.destination); src.start(0);
      if (!SIL) { SIL = new Audio("data:audio/wav;base64,''' + b64 + '''"); SIL.loop = true; SIL.volume = 0.01; }
      if (P.sound && SIL.paused) { var pr = SIL.play(); if (pr && pr.catch) pr.catch(function () {}); }
    } catch (e) {}
  }
  ["pointerdown", "touchend", "keydown"].forEach(function (ev) { window.addEventListener(ev, audioUp, true); });
  function sfx(f, d, type, vol, slide) {
    if (!P.sound) return;
    try {
      if (!AC) audioUp(); if (!AC) return;
      if (AC.state === "suspended") AC.resume();
      var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); lastSfx = performance.now();
      o.type = type || "sine"; o.frequency.setValueAtTime(f, t);
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f * slide), t + d);
      g.gain.setValueAtTime(vol || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); g.connect(MG); o.start(t); o.stop(t + d);
    } catch (e) {}
  }
'''+s[j:]
# every point makes a small sound (unless another sound just played)
rep('''  Game.prototype.add = function (n) {
    this.score += (n || 1);''','''  Game.prototype.add = function (n) {
    this.score += (n || 1); if (performance.now() - lastSfx > 90) S.hit(Math.min(this.score, 12));''')
# speaker button next to coins
rep('<div class="topr" id="topr"><span class="coins">','<div class="topr" id="topr"><button class="snd" id="sndTop" aria-label="Sonido"><svg viewBox="0 0 24 24"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path class="w" d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="x" d="M15.5 9.5l5 5M20.5 9.5l-5 5"/></svg></button><span class="coins">')
rep('.topr { position: absolute;','.topr { display: flex; gap: 8px; align-items: center; position: absolute;')
rep('/* ---- sheets ---- */','''.snd { width: 34px; height: 34px; border-radius: 50%; background: rgba(255, 255, 255, 0.12); display: grid; place-items: center; }
.snd svg { width: 20px; height: 20px; fill: none; stroke: #fff; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
.snd .x { display: none; }
.snd.off .x { display: inline; } .snd.off .w { display: none; }
/* ---- sheets ---- */''')
rep('  $("sndBtn").addEventListener("click", function () { P.sound = !P.sound; save(); renderProfile(); if (P.sound) S.hit(3); });',
'''  function sndUI() { $("sndTop").classList.toggle("off", !P.sound); $("sndTop").setAttribute("aria-pressed", String(P.sound)); if (SIL) { if (P.sound) { var pr = SIL.play(); if (pr && pr.catch) pr.catch(function () {}); } else SIL.pause(); } }
  function toggleSound() { P.sound = !P.sound; save(); sndUI(); if (view === "profile") renderProfile(); if (P.sound) { audioUp(); S.perfect(); } }
  $("sndBtn").addEventListener("click", toggleSound);
  $("sndTop").addEventListener("click", function (e) { e.stopPropagation(); toggleSound(); });
  sndUI();''')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
# x2 speed: a small discreet button next to the speaker; the active game runs two steps per frame
rep('<div class="topr" id="topr"><button class="snd" id="sndTop"','<div class="topr" id="topr"><button class="spd" id="spdTop" aria-label="Velocidad x2" aria-pressed="false">2×</button><button class="snd" id="sndTop"')
rep('/* ---- sheets ---- */','''.spd { height: 26px; padding: 0 8px; border-radius: 999px; font: 700 12px/1 var(--body); color: rgba(255, 255, 255, 0.45); background: rgba(255, 255, 255, 0.06); }
.spd[aria-pressed="true"] { color: #000; background: #fff; }
/* ---- sheets ---- */''')
rep("        g.tick(dt); g.render(now); g.drawn = true;","        g.tick(dt); if (P.fast && g.state === \"play\") g.tick(dt); g.render(now); g.drawn = true;")
rep('  sndUI();','''  sndUI();
  function spdUI() { $("spdTop").setAttribute("aria-pressed", String(!!P.fast)); }
  $("spdTop").addEventListener("click", function (e) { e.stopPropagation(); P.fast = !P.fast; save(); spdUI(); sfx(P.fast ? 900 : 500, 0.1, "triangle", 0.06); });
  spdUI();''')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok2')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
# 2x moves to the rail, above the heart, bigger, and never hides
rep('<button class="spd" id="spdTop" aria-label="Velocidad x2" aria-pressed="false">2×</button>','')
rep('<div class="rail" id="rail">','<div class="rail" id="rail">\n      <button class="spd" id="spdTop" aria-label="Velocidad x2" aria-pressed="false">2×</button>')
rep('''.spd { height: 26px; padding: 0 8px; border-radius: 999px; font: 700 12px/1 var(--body); color: rgba(255, 255, 255, 0.45); background: rgba(255, 255, 255, 0.06); }''',
    '''.rail .spd { width: 46px; height: 46px; padding: 0; justify-content: center; border-radius: 50%; font: 700 17px/1 var(--body); color: #fff; background: rgba(255, 255, 255, 0.16); }''')
rep('.spd[aria-pressed="true"] { color: #000; background: #fff; }','.rail .spd[aria-pressed="true"] { color: #000; background: #fff; }')
rep('.rail.busy { opacity: 0; pointer-events: none; }','.rail button { transition: opacity 0.25s; }\n.rail.busy button:not(.spd) { opacity: 0; pointer-events: none; }')
# no coins anywhere
import re
s,n=re.subn(r'<span class="coins"><span class="coin"></span><span id="coinsN">0</span></span>','',s); assert n==1
rep('  function coinsUI() { $("coinsN").textContent = P.coins; }','  function coinsUI() {}')
rep('        <div class="stat"><b id="stCoins">0</b><span>Monedas</span></div>\n','')
rep(' $("stCoins").textContent = P.coins;','')
rep('.stats { display: grid; grid-template-columns: repeat(3, 1fr); }','.stats { display: grid; grid-template-columns: repeat(2, 1fr); }')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok3')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
# more room to play: the name goes up next to the hearts, smaller HUD, games use the whole height
rep("""'<div class="hud"><span class="hearts">' + HEART + HEART + HEART + '</span><div class="c">""",
    """'<div class="hud"><div class="l"><span class="hearts">' + HEART + HEART + HEART + '</span><b class="gname"></b></div><div class="c">""")
rep('''</div><div></div></div><div class="cap"><b></b></div>';''','''</div><div></div></div>';''')
rep('s.querySelector(".cap b").textContent = cfg.name;','s.querySelector(".gname").textContent = cfg.name;')
rep('.score { font: 600 52px/0.95 var(--display);','.score { font: 600 40px/0.95 var(--display);')
rep('.hearts { display: flex; gap: 4px; padding-top: 6px; }','''.hearts { display: flex; gap: 4px; padding-top: 4px; }
.hud .l { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.gname { font: 600 13px/1.15 var(--body); color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 38vw; }''')
rep('.hearts svg { width: 22px; height: 22px;','.hearts svg { width: 18px; height: 18px;')
rep("this.pt = this.sec.querySelector(\".hud\").offsetHeight + 12; this.pb = 72;","this.pt = this.sec.querySelector(\".hud\").offsetHeight + 8; this.pb = 24;")
rep("c.save(); c.beginPath(); c.rect(0, 0, this.W, this.H - 46); c.clip();","c.save();")
rep('.tab { flex: 1; min-height: 52px;','.tab { flex: 1; min-height: 44px;')
rep('  padding: 14px max(16px, env(safe-area-inset-right, 0px)) 0 max(16px, env(safe-area-inset-left, 0px)); pointer-events: none;','  padding: 10px max(16px, env(safe-area-inset-right, 0px)) 0 max(16px, env(safe-area-inset-left, 0px)); pointer-events: none;')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok4')
s=open('swipe-arcade.html',encoding='utf-8').read()
old="  CATALOG = CATALOG.concat(EXTRA);"
assert s.count(old)==1
s=s.replace(old,'  var MENOS = ["q_to100", "q_miss", "q_half", "q_side", "q_hmin", "q_hplus", "q_mid3", "q_prim", "q_sum3", "q_prev", "q_pct", "q_to10", "q_m3", "q_dec", "q_mul7", "q_smul", "q_nextn", "q_sml3", "q_big4", "q_third", "q_sub2", "q_big3", "q_div", "q_rnd", "q_cmp", "q_mod", "q_week", "q_sqr", "q_par", "k_dd", "k_g100", "k_imp", "k_x5", "k_m3", "k_m5", "k_pri", "g_zero", "g_par", "g_odd", "c_odd", "c_x4", "c_pri", "c_gt5", "c_lt4", "t_g5", "t_pri", "t_od", "t_l5", "t_t3", "x_nim", "lights", "q_sub", "q_vow", "e_c3", "q_mes", "q_ant", "q_eng", "m_s3", "y_l", "q_heavy", "q_leg", "m_s32", "q_mul", "q_ceng", "q_dbl", "q_cap", "q_fl", "m_s2", "y_f", "m_s42", "q_sign", "q_alp", "e_c43", "q_cont", "y_c", "q_sum", "q_col", "y_n2", "q_dots", "q_pla", "q_dmo", "q_plu", "q_len", "q_mis", "y_n", "q_dia", "q_bigc", "q_sadd", "q_rom", "q_clk", "q_aeng", "q_chg", "e_c5", "q_shp", "q_neng", "m_sn", "e_c4", "k_veg", "k_ani", "k_nl", "k_blt", "k_pais", "k_rest", "k_bsh", "k_fru", "k_par", "k_cal", "k_g50", "k_mam", "k_s10", "k_vow", "k_bco", "g_a", "g_sev", "g_dif", "g_rep", "t_con", "t_vow", "t_ev", "t_g50", "t_m5", "c_gt10", "c_con", "c_x3", "c_even", "c_vow", "mines", "pairs", "stroop", "more", "simon", "hilo", "truth", "four", "ttt", "rps", "k_tc", "k_cc", "k_gc", "k_yp", "k_rv", "k_rnd", "k_arr", "k_arv", "plink", "hold", "bub", "hoop", "boat", "balloon", "ceil", "aster", "cata", "orbit", "grav", "land", "cups", "sh_two", "t_gr", "c_onlygrn", "c_onlyred", "c_notred", "c_onlystar", "c_rmb", "c_notsq", "c_tri", "c_sq", "c_circ", "t_st", "t_tri", "t_big", "t_rdrop", "t_cir", "t_yel", "t_pur", "t_sml", "t_sq", "g_sml", "g_yel", "g_red", "g_star", "g_x", "g_nost", "g_big", "g_tri", "g_grn", "s_frd2"];\n  CATALOG = CATALOG.concat(EXTRA).filter(function (g) { return ["wheel", "x_21", "x_dice"].concat(MENOS).indexOf(g.id) < 0; }); /* sin apuestas y sin juegos de pensar: solo acción y reflejos */')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok5')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
# ---- color: cada juego tiene su fondo de color (plano) y sus paneles en el mismo tono ----
i=s.index('  function Game(sec, cfg) {'); j=s.index('  var CATALOG = [')
region=s[i:j]
for lits,tk in [(['"#111"','"#141414"','"#1a1a1a"','"#1c1c1c"'],'TH.p1'),(['"#1f1f1f"','"#222"','"#262626"'],'TH.p2'),(['"#2a2a2a"','"#2c2c2c"','"#333"','"#3a3a3a"'],'TH.p3'),(['"#444"','"#555"'],'TH.p4')]:
    for l in lits: region=region.replace(l,tk)
s=s[:i]+region+s[j:]
rep('  function Game(sec, cfg) {','''  /* Paletas: un tono por juego, lejos del color principal del juego para que todo se vea */
  var HUES = [268, 292, 318, 340, 356, 14, 28, 40, 132, 152, 166, 178];
  function hexHue(h) {
    if (!h || h[0] !== "#" || h.length < 7) return -1; var r = parseInt(h.substr(1, 2), 16) / 255, g = parseInt(h.substr(3, 2), 16) / 255, b = parseInt(h.substr(5, 2), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; if (d < 0.15) return -1;
    var hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (hh * 60 + 360) % 360;
  }
  function themeFor(cfg) {
    var id = cfg.id || "", hs = 0, k; for (k = 0; k < id.length; k++) hs = (hs * 31 + id.charCodeAt(k)) >>> 0;
    var ah = hexHue(cfg.accent), ok = HUES.filter(function (h) { if (ah < 0) return true; var dd = Math.abs(h - ah) % 360; return Math.min(dd, 360 - dd) > 60; });
    var h = ok[hs % ok.length], sat = (h > 120 && h < 190) ? 45 : 55;
    function L(l) { return "hsl(" + h + "," + sat + "%," + l + "%)"; }
    return { bg: L(15), p1: L(20), p2: L(25), p3: L(31), p4: L(40) };
  }
  var TH = themeFor({ id: "x" });
  function Game(sec, cfg) {
    this.th = themeFor(cfg);''')
rep('''  Game.prototype.render = function (now) {
    var c = this.ctx, i;''','''  Game.prototype.render = function (now) {
    var c = this.ctx, i; TH = this.th;''')
rep('    s.cfg = cfg; feed.appendChild(s); slides.push(s); N = slides.length;','    s.cfg = cfg; s.style.background = themeFor(cfg).bg; feed.appendChild(s); slides.push(s); N = slides.length;')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok6')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
# ---- volumen tipo juguete: todo lo que dibuja un juego tiene una base sólida más oscura debajo (sin difuminado) ----
rep('    return { bg: L(15), p1: L(20), p2: L(25), p3: L(31), p4: L(40) };','    return { bg: L(15), p1: L(20), p2: L(25), p3: L(31), p4: L(40), deco: L(18), seed: hs };')
i=s.index("  Game.prototype.render = function (now) {"); j=s.index("  Game.prototype.hud = function () {")
s=s[:i]+'''  /* Render en capas:
     1) fondo con formas grandes y quietas en un tono apenas más claro que el fondo del juego
     2) el juego se dibuja en una capa aparte
     3) esa capa se copia oscurecida y corrida 4 px hacia abajo (la base sólida) y encima va la capa normal */
  var LAY = null, TMP = null;
  function layers(w, h) {
    if (!LAY) { LAY = document.createElement("canvas"); TMP = document.createElement("canvas"); }
    if (LAY.width !== w || LAY.height !== h) { LAY.width = TMP.width = w; LAY.height = TMP.height = h; }
  }
  function decor(c, g) {
    if (!g.deco) {
      var sd = g.th.seed || 1, rn = function () { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; }, a = [], k;
      for (k = 0; k < 4; k++) a.push({ x: rn() * g.W, y: g.pt + rn() * (g.H - g.pt), r: 70 + rn() * 150, sq: rn() < 0.35, an: rn() * PI });
      g.deco = a;
    }
    c.fillStyle = g.th.deco;
    for (var i = 0; i < g.deco.length; i++) {
      var o = g.deco[i];
      if (o.sq) { c.save(); c.translate(o.x, o.y); c.rotate(o.an); rr(c, -o.r * 0.8, -o.r * 0.8, o.r * 1.6, o.r * 1.6, o.r * 0.35); c.fill(); c.restore(); }
      else { c.beginPath(); c.arc(o.x, o.y, o.r, 0, TAU); c.fill(); }
    }
  }
  Game.prototype.render = function (now) {
    var c = this.ctx, d = this.cv.width / this.W; TH = this.th;
    c.clearRect(0, 0, this.W, this.H); decor(c, this);
    layers(this.cv.width, this.cv.height);
    var L = LAY.getContext("2d"); L.setTransform(1, 0, 0, 1, 0, 0); L.clearRect(0, 0, LAY.width, LAY.height); L.setTransform(d, 0, 0, d, 0, 0);
    this.ctx = L; L.save(); try { this.draw(now); } finally { L.restore(); L.globalAlpha = 1; this.ctx = c; }
    var T = TMP.getContext("2d"); T.setTransform(1, 0, 0, 1, 0, 0); T.globalCompositeOperation = "copy"; T.drawImage(LAY, 0, 0);
    T.globalCompositeOperation = "source-atop"; T.fillStyle = "rgba(0,0,0,0.4)"; T.fillRect(0, 0, TMP.width, TMP.height); T.globalCompositeOperation = "source-over";
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(TMP, 0, Math.round(4 * d)); c.drawImage(LAY, 0, 0); c.restore();
  };
'''+s[j:]
s=s.replace("this.cv.width = Math.round(this.W * d); this.cv.height = Math.round(this.H * d);","this.cv.width = Math.round(this.W * d); this.cv.height = Math.round(this.H * d); this.deco = null;",1)
# el puntaje late un poquito cuando sumás
rep('''  Game.prototype.hud = function () {
    this.el.score.textContent = this.score;''','''  Game.prototype.hud = function () {
    var se = this.el.score;
    if (this.score > (this._ls || 0)) { se.style.transform = "scale(1.18)"; clearTimeout(this._bt); this._bt = setTimeout(function () { se.style.transform = ""; }, 110); }
    this._ls = this.score;
    this.el.score.textContent = this.score;''')
rep('.score { font: 600 40px/0.95 var(--display);','.score { transition: transform 0.11s ease-out; font: 600 40px/0.95 var(--display);')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok7')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new,allow=False):
    global s
    n=s.count(old); assert n==1 or (allow and n>=1),(n,old[:80]); s=s.replace(old,new)
# ---- caras para los personajes y un escenario propio para cada juego ----
rep('    return { bg: L(15), p1: L(20), p2: L(25), p3: L(31), p4: L(40), deco: L(18), seed: hs };',
    '    return { bg: L(15), p1: L(20), p2: L(25), p3: L(31), p4: L(40), lt: L(52), deco: L(18), seed: hs, h: h };')
rep('  var TH = themeFor({ id: "x" });','''  var TH = themeFor({ id: "x" });
  /* Cara: ojos con pupilas que miran hacia donde se mueve el personaje y una sonrisa */
  function face(c, x, y, r, look) {
    var e = r * 0.3, ex = r * 0.36, ey = -r * 0.14, lk = Math.max(-1, Math.min(1, look || 0)) * e * 0.4;
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x - ex, y + ey, e, 0, TAU); c.moveTo(x + ex + e, y + ey); c.arc(x + ex, y + ey, e, 0, TAU); c.fill();
    c.fillStyle = "#17121f"; c.beginPath(); c.arc(x - ex + lk, y + ey + e * 0.12, e * 0.52, 0, TAU); c.moveTo(x + ex + lk + e * 0.52, y + ey + e * 0.12); c.arc(x + ex + lk, y + ey + e * 0.12, e * 0.52, 0, TAU); c.fill();
    c.strokeStyle = "#17121f"; c.lineWidth = Math.max(1.6, r * 0.09); c.lineCap = "round"; c.beginPath(); c.arc(x, y + r * 0.2, r * 0.2, 0.15 * PI, 0.85 * PI); c.stroke(); c.lineCap = "butt";
  }
''')
# caras en juegos viejos
rep('ball(c, tx + this.mx * tw, ty, 22, inside ? "#3ddc84" : "#ff4d6d");','ball(c, tx + this.mx * tw, ty, 22, inside ? "#3ddc84" : "#ff4d6d"); face(c, tx + this.mx * tw, ty, 22, (this.tm - this.mx) * 6);')
rep('ball(c, this.cx, this.cy, Math.max(4, this.rad), inb ? "#3ddc84" : "#ff4d6d");','ball(c, this.cx, this.cy, Math.max(4, this.rad), inb ? "#3ddc84" : "#ff4d6d"); if (this.rad > 14) face(c, this.cx, this.cy, this.rad, 0);', True)
rep('''glossy(c, this.px - this.ps / 2, this.py - this.ps / 2, this.ps, this.ps, 12, "#ffffff", "#cfcfcf");
        c.fillStyle = this.cfg.accent; c.beginPath(); c.arc(this.px, this.py, this.ps * 0.17, 0, TAU); c.fill();''','''glossy(c, this.px - this.ps / 2, this.py - this.ps / 2, this.ps, this.ps, 12, "#ffd23f", "#ffd23f"); face(c, this.px, this.py + 1, this.ps / 2, (this.tx - this.px) / 30);''')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok8')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
# ---- escenarios relacionados con cada juego ----
rep('  /* Paletas: un tono por juego,', open('scenes.js',encoding='utf-8').read()+'\n  /* Paletas: un tono por juego,')
rep('    var h = ok[hs % ok.length], sat = (h > 120 && h < 190) ? 45 : 55;','    var scn = sceneOf(cfg), sc = SCENES[scn], h = sc.h, sat = sc.s;')
rep("    return { bg: L(15), p1: L(20), p2: L(25), p3: L(31), p4: L(40), lt: L(52), deco: L(18), seed: hs, h: h };","    return { bg: L(15), p1: L(20), p2: L(25), p3: L(31), p4: L(40), lt: L(52), deco: L(18), seed: hs || 1, h: h, scene: scn };")
i=s.index('  function decor(c, g) {'); j=s.index('  Game.prototype.render = function (now) {', i)
s=s[:i]+'''  function decor(c, g) {
    if (!g.bgc || g.bgc.width !== g.cv.width || g.bgc.height !== g.cv.height) {
      var d = g.cv.width / g.W, b = document.createElement("canvas"); b.width = g.cv.width; b.height = g.cv.height;
      var bc = b.getContext("2d"); bc.setTransform(d, 0, 0, d, 0, 0);
      var sd = g.th.seed, rn = function () { sd = (sd * 1103515245 + 12345) & 0x7fffffff; return sd / 0x7fffffff; };
      try { SCENES[g.th.scene].paint(bc, g.W, g.H, rn); } catch (e) { bc.fillStyle = g.th.bg; bc.fillRect(0, 0, g.W, g.H); }
      g.bgc = b;
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(g.bgc, 0, 0); c.restore();
  }
'''+s[j:]
s=s.replace("this.deco = null;","this.deco = null; this.bgc = null;",1)
# ---- nombre abajo, transparente, no tapa ni bloquea el juego ----
rep('''<div class="l"><span class="hearts">' + HEART + HEART + HEART + '</span><b class="gname"></b></div>''','''<div class="l"><span class="hearts">' + HEART + HEART + HEART + '</span></div>''')
rep('''</div><div></div></div>';''','''</div><div></div></div><b class="gname"></b>';''')
rep('.gname { font: 600 13px/1.15 var(--body); color: var(--dim); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 38vw; }',
    '.gname { position: absolute; left: max(16px, env(safe-area-inset-left, 0px)); bottom: 12px; z-index: 2; pointer-events: none; font: 700 16px/1.15 var(--body); color: rgba(255, 255, 255, 0.85); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 62%; }')
# ---- buscador al elegir un juego para mandar ----
rep('<h2 id="pkT">Elegí un juego</h2><div id="pickList"','<h2 id="pkT">Elegí un juego</h2><input id="pickQ" class="pickq" placeholder="Buscar juego" autocomplete="off" aria-label="Buscar juego"><div id="pickList"')
rep('/* ---- sheets ---- */','.pickq { flex: none; background: var(--panel2); border: 0; border-radius: 12px; padding: 12px 14px; color: #fff; font: 500 16px/1.2 var(--body); user-select: text; -webkit-user-select: text; }\n.pickq:focus { outline: 2px solid var(--brand); }\n/* ---- sheets ---- */')
rep('  /* ---------- main loop ---------- */','''  function normTxt(t) { return String(t).toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g, ""); }
  var HOW_BY_NAME = {}; CATALOG.forEach(function (g) { HOW_BY_NAME[g.name] = g.how || ""; });
  $("pickQ").addEventListener("input", function () {
    var q = normTxt(this.value.trim());
    [].forEach.call($("pickList").children, function (b) { var n = b.textContent; b.hidden = !!q && normTxt(n + " " + (HOW_BY_NAME[n] || "")).indexOf(q) < 0; });
  });
  $("chatGame").addEventListener("click", function () { $("pickQ").value = ""; [].forEach.call($("pickList").children, function (b) { b.hidden = false; }); });

  /* ---------- main loop ---------- */''')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok8')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
# ---- link directo a un juego: sitio/#id (guiones en vez de guion bajo, ej. #c-eggs) ----
rep('  /* ---------- main loop ---------- */','''  function openFromHash() { var h = (location.hash || "").slice(1).replace(/-/g, "_"); if (h && byId[h]) setTimeout(function () { goTo(h); }, 60); }
  window.addEventListener("hashchange", openFromHash); openFromHash();

  /* ---------- main loop ---------- */''')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok9')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
# ---- enganche: racha x2, rival entre amigos, récord, desafío del día ----
rep('  var UI = { onEnd: null };','''  var UI = { onEnd: null };
  var FB = {}; /* récords de los amigos: { amigo: { juego: puntos } } (lo llena la versión con servidor) */
  function rivalFor(id, sc) { var r = null; for (var n in FB) { var b = (FB[n] || {})[id] || 0; if (b > sc && (!r || b < r.best)) r = { name: n, best: b }; } return r; }
  function friendsPlayed(id) { for (var n in FB) if ((FB[n] || {})[id]) return true; return false; }
  function rankFor(id) { var a = [{ name: "Vos", best: P.best[id] || 0, me: 1 }]; for (var n in FB) if ((FB[n] || {})[id]) a.push({ name: n, best: FB[n][id] }); a.sort(function (x, y) { return y.best - x.best; }); return a; }''')
rep('''    this.score += n; this.combo++; this.acts++;''','''    this.score += n * (this.streak >= 10 ? 2 : 1); this.streak += n; this.combo++; this.acts++;''')
rep('''    this.score += (n || 1); if (performance.now() - lastSfx > 90) S.hit(Math.min(this.score, 12));''','''    var was = this.streak >= 10; this.score += (n || 1) * (was ? 2 : 1); this.streak += (n || 1);
    if (!was && this.streak >= 10) S.perfect(); else if (performance.now() - lastSfx > 90) S.hit(Math.min(this.streak, 12));''')
rep("this.lives--; stOf(this.cfg.id).h++; this.combo = 0;","this.lives--; stOf(this.cfg.id).h++; this.combo = 0; this.streak = 0;")
rep("this.pops = []; this.parts = []; this.rings = [];","this.pops = []; this.parts = []; this.rings = []; this.streak = 0; this._rv = undefined; this._ls = 0;")
rep('''    this.el.score.textContent = this.score; this.el.best.textContent = "Mejor " + this.best;''','''    var id = this.cfg.id, hot = this.streak >= 10, rv = rivalFor(id, this.score), top = Math.max(this.best, this.score), bt;
    if (this._rv && (!rv || rv.name !== this._rv) && this.state === "play") S.perfect();
    this._rv = rv ? rv.name : null;
    if (rv) bt = "Superá a " + rv.name + " · " + rv.best; else if (friendsPlayed(id) && top > 0) bt = "1º entre amigos · " + top; else if (this.newBest && this.score >= 3) bt = "Récord nuevo"; else bt = "Mejor " + this.best;
    se.classList.toggle("hot", hot); this.el.score.textContent = this.score; this.el.best.textContent = (hot ? "×2 · " : "") + bt;''')
rep('.best { font: 700 11px/1 var(--body);','.score.hot { color: var(--gold); }\n.best { white-space: nowrap; font: 700 11px/1 var(--body);')
# ranking en la hoja de ayuda
rep('$("shT").textContent = sl.cfg.name; $("shP").textContent = sl.cfg.how;','''$("shT").textContent = sl.cfg.name; $("shP").textContent = sl.cfg.how;
    var rk = $("shRank"), ra = rankFor(sl.cfg.id); rk.innerHTML = "";
    if (ra.length > 1) ra.slice(0, 6).forEach(function (r, i) { var d = document.createElement("div"); d.className = "rk" + (r.me ? " me" : ""); d.innerHTML = "<span>" + (i + 1) + "º " + esc(r.name) + "</span><b>" + r.best + "</b>"; rk.appendChild(d); });''')
import re
m=re.search(r'<p id="shP"[^>]*></p>',s); assert m
s=s.replace(m.group(0),m.group(0)+'<div id="shRank" class="rank"></div>',1)
rep('/* ---- sheets ---- */','''.rank { display: flex; flex-direction: column; gap: 6px; }
.rk { display: flex; justify-content: space-between; background: var(--panel2); border-radius: 10px; padding: 10px 12px; font: 600 15px/1 var(--body); }
.rk.me { outline: 2px solid var(--brand); }
.daily { display: flex; justify-content: space-between; align-items: center; background: var(--panel); border-radius: 16px; padding: 14px 16px; font: 600 15px/1.2 var(--body); width: 100%; text-align: left; }
.daily em { font-style: normal; color: var(--brand); font-weight: 700; }
/* ---- sheets ---- */''')
# desafío del día: el mismo juego para todos, primer juego del día
rep('  fillFeed(0);\n','''  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function dailyGame() { var t = today(), h = 7, k; for (k = 0; k < t.length; k++) h = (h * 31 + t.charCodeAt(k)) >>> 0; return CATALOG[h % NG]; }
  if (P.dailyDay !== today()) { P.dailyDay = today(); addSlide(dailyGame()); slides[0].querySelector(".gname").textContent = "Desafío de hoy · " + dailyGame().name; }
  fillFeed(0);
''')
rep('<button class="toggle" id="sndBtn" aria-pressed="true">','<button class="daily" id="dailyBtn"><span>Desafío de hoy</span><em id="dailyName"></em></button>\n      <button class="toggle" id="sndBtn" aria-pressed="true">')
rep('  function renderProfile() {\n    var inf = xpInfo(P.xp);','  $("dailyBtn").addEventListener("click", function () { goTo(dailyGame().id); });\n  function renderProfile() {\n    var inf = xpInfo(P.xp); $("dailyName").textContent = dailyGame().name + " · " + (P.best[dailyGame().id] || 0);')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok10')
s=open('swipe-arcade.html',encoding='utf-8').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:80]); s=s.replace(old,new)
# ---- sprites con detalle en todas las familias ----
rep('  var SCENE_BY = {};', open('sprites.js',encoding='utf-8').read()+'\n  var SCENE_BY = {};')
# atrapar
rep('''} else if (it.egg) { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(it.x, it.y, 13, 17, 0, 0, TAU); c.fill(); } else if (it.bomb) { c.fillStyle = TH.p3; c.beginPath(); c.arc(it.x, it.y, 16, 0, TAU); c.fill(); c.strokeStyle = RED; c.lineWidth = 3; c.beginPath(); c.moveTo(it.x - 6, it.y - 6); c.lineTo(it.x + 6, it.y + 6); c.moveTo(it.x + 6, it.y - 6); c.lineTo(it.x - 6, it.y + 6); c.stroke(); } else sh2(c, it.s, it.x, it.y, it.r, it.col); }''',
'''} else if (it.egg) spEgg(c, it.x, it.y); else if (it.bomb) spBomb(c, it.x, it.y, 15); else if (it.s === 0 && it.col === YEL) spCoin(c, it.x, it.y, it.r); else if (it.s === 0 && it.col === GRY) spRock(c, it.x, it.y, it.r, "#8a8a8a", it.x * 7); else if (it.s === 1 && it.col === GRY) spRock(c, it.x, it.y, it.r, "#8a8a8a", it.x * 7); else if (it.s === 0 && it.col !== WHT && it.col !== "#2ec4b6") spFruit(c, it.x, it.y, it.r, it.col); else if (it.col === "#2ec4b6") { poly(c, [it.x - it.r * 0.8, it.y, it.x, it.y - it.r * 1.8, it.x + it.r * 0.8, it.y], it.col); dot(c, it.x, it.y, it.r * 0.8, it.col); } else sh2(c, it.s, it.x, it.y, it.r, it.col); }''')
# esquivar
rep('''          if (o.shape === 0) { c.beginPath(); c.arc(0, 0, z.w / 2, 0, TAU); c.fill(); } else if (o.shape === 2) { c.beginPath(); c.moveTo(0, z.h / 2); c.lineTo(z.w / 2, -z.h / 2); c.lineTo(-z.w / 2, -z.h / 2); c.closePath(); c.fill(); } else { c.fillRect(-z.w / 2, -z.h / 2, z.w, z.h); }''',
'''          var dk = DODGE_SP[o.id];
          if (dk === "rock") spRock(c, 0, 0, z.w / 2, o.col === GRY ? "#8a8a8a" : "#a9a9b3", z.w * 13);
          else if (dk === "fire") { c.restore(); spFire(c, z.x, z.y, z.w / 2); c.save(); }
          else if (dk === "flake") spFlake(c, 0, 0, z.w / 2);
          else if (dk === "saucer") spSaucer(c, 0, 0, z.w * 1.3, o.col);
          else if (dk === "bubble") { c.strokeStyle = "rgba(255,255,255,0.75)"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, z.w / 2, 0, TAU); c.stroke(); dot(c, -z.w * 0.18, -z.w * 0.18, z.w * 0.08, "rgba(255,255,255,0.6)"); }
          else if (dk === "drop") { poly(c, [-z.w / 2, 0, 0, -z.w * 1.1, z.w / 2, 0], o.col); dot(c, 0, 0, z.w / 2, o.col); }
          else if (dk === "brick") spBrick(c, -z.w / 2, -z.h / 2, z.w, z.h, o.col);
          else if (dk === "saw") { c.restore(); spSaw(c, z.x, z.y, z.w / 2, z.t); c.save(); }
          else if (dk === "crate") spCrate(c, -z.w / 2, -z.h / 2, z.w, z.h);
          else if (dk === "column") { c.fillStyle = "#d9d4c7"; c.fillRect(-z.w / 2, -z.h / 2, z.w, z.h); c.fillStyle = "#b5ae9c"; for (var cx3 = -z.w / 2 + 5; cx3 < z.w / 2 - 2; cx3 += 8) c.fillRect(cx3, -z.h / 2 + 8, 2, z.h - 16); c.fillStyle = "#e9e4d7"; c.fillRect(-z.w / 2 - 4, -z.h / 2, z.w + 8, 8); c.fillRect(-z.w / 2 - 4, z.h / 2 - 8, z.w + 8, 8); }
          else if (dk === "arrow") spArrow(c, 0, 0, z.w, z.h);
          else if (dk === "leaf") spLeaf(c, 0, 0, z.w, z.h, o.col, z.t);
          else if (dk === "missile") spMissile(c, 0, 0, z.w, z.h);
          else if (dk === "spike") poly(c, [0, z.h / 2, z.w / 2, -z.h / 2, 0, -z.h / 4, -z.w / 2, -z.h / 2], "#d9dde3");
          else if (dk === "ninja") { c.restore(); spStar4(c, z.x, z.y, z.w / 2 + 2, z.t); c.save(); }
          else if (o.shape === 0) { c.beginPath(); c.arc(0, 0, z.w / 2, 0, TAU); c.fill(); } else if (o.shape === 2) { c.beginPath(); c.moveTo(0, z.h / 2); c.lineTo(z.w / 2, -z.h / 2); c.lineTo(-z.w / 2, -z.h / 2); c.closePath(); c.fill(); } else { c.fillRect(-z.w / 2, -z.h / 2, z.w, z.h); }''')
rep('  function mkDodge(o) {','''  var DODGE_SP = { met: "rock", big: "rock", hail: "rock", aval: "rock", wind: "rock", fire: "fire", cnn: "fire", snow: "flake", ufo: "saucer", bub: "bubble", acid: "drop", brk: "brick", bar: "brick", saw: "saw", cube: "crate", mix: "crate", col: "column", arr: "arrow", need: "arrow", leaf: "leaf", mis: "missile", rkt2: "missile", spk: "spike", ninja: "ninja" };
  function mkDodge(o) {''')
# corredores
rep('''          else if (b.type === "spike") { c.fillStyle = "#fff"; c.beginPath(); c.moveTo(b.x, this.gy); c.lineTo(b.x + b.w / 2, this.gy - b.h); c.lineTo(b.x + b.w, this.gy); c.closePath(); c.fill(); }
          else if (b.type === "fly") fillR(c, b.x, b.y, b.w, b.h, 6, RED);
          else fillR(c, b.x, this.gy - b.h, b.w, b.h, 4, b.type === "tall" ? ORA : "#f2f2f2");''','''          else if (b.type === "spike") spSpike(c, b.x, this.gy, b.w, b.h);
          else if (b.type === "fly") spBar(c, b.x, b.y, b.w, b.h);
          else if (b.type === "tall") spBrick(c, b.x, this.gy - b.h, b.w, b.h, ORA);
          else spCrate(c, b.x, this.gy - b.h, b.w, b.h);''')
# tiradores
rep('''          if (o.sh === 0) { c.beginPath(); c.arc(e.x, e.y, e.w / 2, 0, TAU); c.fill(); } else if (o.sh === 2) { c.beginPath(); c.moveTo(e.x, e.y + e.w / 2); c.lineTo(e.x + e.w / 2, e.y - e.w / 2); c.lineTo(e.x - e.w / 2, e.y - e.w / 2); c.closePath(); c.fill(); } else if (o.sh === 3) { c.beginPath(); c.ellipse(e.x, e.y, e.w / 2, e.w / 3.2, 0, 0, TAU); c.fill(); } else fillR(c, e.x - e.w / 2, e.y - e.w / 2, e.w, e.w, 6, col);''','''          var ec = e.fr ? GRN : (k < 1 ? mix(col.length === 7 ? col : "#ff4d6d", 0.35 * (1 - k)) : col);
          if (o.id === "bal") spBalloon(c, e.x, e.y, e.w / 2, ec); else if (o.id === "bug" || o.id === "swm") spBug(c, e.x, e.y, e.w / 2, ec);
          else if (o.sh === 0) spRock(c, e.x, e.y, e.w / 2, e.fr ? GRN : "#8a8a8a", e.w * 11); else if (o.sh === 2) spFighter(c, e.x, e.y, e.w, ec); else if (o.sh === 3) spSaucer(c, e.x, e.y, e.w, ec); else spTank(c, e.x, e.y, e.w, ec);''')
rep('''{ this.ctx.globalAlpha = this.fadeA(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(this.px, this.py - 16); c.lineTo(this.px + 16, this.py + 10); c.lineTo(this.px - 16, this.py + 10); c.closePath(); c.fill();  this.ctx.globalAlpha = 1; }''','''{ this.ctx.globalAlpha = this.fadeA(); spShip(c, this.px, this.py, 17);  this.ctx.globalAlpha = 1; }''')
rep('''{ this.ctx.globalAlpha = this.fadeA(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(this.px, this.py - 14); c.lineTo(this.px + 18, this.py + 10); c.lineTo(this.px - 18, this.py + 10); c.closePath(); c.fill();  this.ctx.globalAlpha = 1; }''','''{ this.ctx.globalAlpha = this.fadeA(); spShip(c, this.px, this.py, 17);  this.ctx.globalAlpha = 1; }''')
# vuelo
rep('''if (b.t === "pipe") { fillR(c, b.x, -30, b.w, b.gy - this.gap / 2 + 30, 6, GRN); fillR(c, b.x, b.gy + this.gap / 2, b.w, this.H, 6, GRN); }''','''if (b.t === "pipe") { spPipe(c, b.x, -30, b.w, b.gy - this.gap / 2 + 30, false); spPipe(c, b.x, b.gy + this.gap / 2, b.w, this.H, true); }''')
rep('''          else { c.fillStyle = YEL; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fill(); }
        }
        { this.ctx.globalAlpha = this.fadeA(); c.fillStyle = o.col; c.beginPath(); c.arc(this.bx, this.by, this.r, 0, TAU);''','''          else spCoin(c, b.x, b.y, b.r);
        }
        { this.ctx.globalAlpha = this.fadeA(); c.fillStyle = o.col; c.beginPath(); c.arc(this.bx, this.by, this.r, 0, TAU);''')
# pista: mano que toca
rep('''    var c = this.ctx; c.fillStyle = "rgba(255,255,255,0.9)"; c.beginPath(); c.arc(x, y, 16, 0, TAU); c.fill();
    c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.arc(x, y, 6, 0, TAU); c.fill();''','''    var c = this.ctx, k = (now % 900) / 900, pr = k < 0.3 ? k / 0.3 : 1; c.globalAlpha = 0.92; spHand(c, x + 4, y + 22 - 6 * Math.sin(pr * PI)); c.globalAlpha = 1;''')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok11')
import re
s=open('swipe-arcade.html',encoding='utf-8').read()
a=s.index('var Ship = G("Ship"'); b=s.index('\n  });', a)
seg=s[a:b]
seg=seg.replace('this.sy = this.H - this.pb + 10;','this.sy = this.H - this.pb - 46;')
seg=seg.replace('c.fillStyle = e.c; c.beginPath(); c.moveTo(e.x, e.y + 17); c.lineTo(e.x + 17, e.y - 8); c.lineTo(e.x + 8, e.y - 15); c.lineTo(e.x - 8, e.y - 15); c.lineTo(e.x - 17, e.y - 8); c.closePath(); c.fill();','spFighter(c, e.x, e.y, 36, e.c);')
seg,n=re.subn(r'\{ this\.ctx\.globalAlpha = this\.fadeA\(\); c\.fillStyle = vgrad\(c, this\.sy - 22.*?this\.ctx\.globalAlpha = 1; \}','{ this.ctx.globalAlpha = this.fadeA(); spShip(c, this.sx, this.sy, 19); this.ctx.globalAlpha = 1; }',seg,flags=re.S)
assert n==1
s=s[:a]+seg+s[b:]
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok12')
s=open('swipe-arcade.html',encoding='utf-8').read()
miss=[]
def rp(old,new,allow=False):
    global s
    n=s.count(old)
    if n==0 or (n>1 and not allow): miss.append((n,old[:70])); return
    s=s.replace(old,new)
rp('  var SCENE_BY = {};', open('sprites2.js',encoding='utf-8').read()+'\n  var SCENE_BY = {};')
# preguntas: cartel para la pregunta y letras en las opciones
rp('else { var sz = clamp(520 / Math.max(6, q.q.length), 22, 54); txt(c, q.q, this.cx - 38, cy, sz, "#fff", "center", 700); }',
   'else { var sz = clamp(520 / Math.max(6, q.q.length), 22, 54); fillR(c, 16, cy - 58, this.W - 108, 116, 22, TH.p1); c.strokeStyle = TH.p3; c.lineWidth = 3; rr(c, 22, cy - 52, this.W - 120, 104, 18); c.stroke(); txt(c, q.q, this.cx - 38, cy, sz, "#fff", "center", 700); }')
rp('fillR(c, b.x, b.y, this.bw, this.bh, 16, bg);','fillR(c, b.x, b.y, this.bw, this.bh, 16, bg); dot(c, b.x + 17, b.y + 17, 10, "rgba(255,255,255,0.14)"); txt(c, "ABCD"[i], b.x + 17, b.y + 18, 12, "rgba(255,255,255,0.75)", "center", 700);')
# deslizar: carta con borde y flechas a los costados
rp('fillR(c, this.cx - 38 - 115 + ox, y - 90, 230, 180, 22, TH.p1);','fillR(c, this.cx - 38 - 115 + ox, y - 90, 230, 180, 22, "#f2efe6"); c.strokeStyle = TH.p3; c.lineWidth = 4; rr(c, this.cx - 38 - 105 + ox, y - 80, 210, 160, 16); c.stroke(); dot(c, 40, y, 22, "rgba(255,77,109,0.35)"); txt(c, "←", 40, y + 1, 24, "#fff"); dot(c, this.W - 104, y, 22, "rgba(61,220,132,0.35)"); txt(c, "→", this.W - 104, y + 1, 24, "#fff");')
s=s.replace('txt(c, cd.t, x, y, clamp(340 / Math.max(5, cd.t.length), 20, 60), cd.col || "#fff", "center", 700);','txt(c, cd.t, x, y, clamp(340 / Math.max(5, cd.t.length), 20, 60), cd.col || "#17121f", "center", 700);')
s=s.replace('else sh2(c, cd.sh || 0, x, y, cd.r || 34, cd.col || "#fff");','else sh2(c, cd.sh || 0, x, y, cd.r || 34, cd.col === "#fff" || !cd.col ? "#17121f" : cd.col);')
s=s.replace('c.strokeStyle = "#fff"; c.lineWidth = 12; c.lineCap = "round"; c.lineJoin = "round"; var d = cd.arrow;','c.strokeStyle = "#17121f"; c.lineWidth = 12; c.lineCap = "round"; c.lineJoin = "round"; var d = cd.arrow;')
# tocar blancos: números como bolas de pool
rp('else if (t.txt !== undefined) { c.fillStyle = TH.p2; c.beginPath(); c.arc(t.x, t.y, t.r, 0, TAU); c.fill(); txt(c, String(t.txt), t.x, t.y + 1, t.r * 0.9, "#fff"); }','else if (t.txt !== undefined) spPool(c, t.x, t.y, t.r, t.txt);')
# paletas
rp('var c = this.ctx, i; fillR(c, this.px - this.pw / 2, this.py, this.pw, 12, 6, "#fff"); c.fillStyle = o.col;\n        for (i = 0; i < this.balls.length; i++) { c.beginPath(); c.arc(this.balls[i].x, this.balls[i].y, this.balls[i].r, 0, TAU); c.fill(); }',
   'var c = this.ctx, i; spPaddle(c, this.px, this.py, this.pw);\n        for (i = 0; i < this.balls.length; i++) spBallLines(c, this.balls[i].x, this.balls[i].y, this.balls[i].r + 1, o.col);')
# caminos: cerco de pasto y bordes de cordón
rp('c.fillStyle = TH.p2; c.fillRect(0, y, ct - w / 2, 7); c.fillRect(ct + w / 2, y, this.W - (ct + w / 2), 7); c.fillStyle = "#fff"; c.fillRect(ct - w / 2 - 2, y, 2, 7); c.fillRect(ct + w / 2, y, 2, 7); }',
   'c.fillStyle = "hsl(115,35%,20%)"; c.fillRect(0, y, ct - w / 2, 7); c.fillRect(ct + w / 2, y, this.W - (ct + w / 2), 7); var sg = Math.floor((d) / 18) % 2; c.fillStyle = sg ? "#ff4d6d" : "#f2f2f2"; c.fillRect(ct - w / 2 - 5, y, 5, 7); c.fillRect(ct + w / 2, y, 5, 7); if (Math.floor(d / 24) % 2) { c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(ct - 2, y, 4, 7); } }')
# equilibrio: tabla de madera
rp('c.save(); c.translate(px, py); c.rotate(this.tilt); fillR(c, -this.L, 0, this.L * 2, 10, 4, "#fff");','c.save(); c.translate(px, py); c.rotate(this.tilt); fillR(c, -this.L, 0, this.L * 2, 12, 4, "#c98a4a"); c.fillStyle = "#8a5a2b"; for (var pk = -this.L + 30; pk < this.L; pk += 30) c.fillRect(pk, 2, 2, 8);')
# lanzamientos: cañón y blanco
rp('else { c.fillStyle = RED; c.beginPath(); c.arc(this.tx, this.gy - 14, 14, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(this.tx, this.gy - 14, 6, 0, TAU); c.fill(); }\n        if (!o.roll) { c.strokeStyle = "#fff"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(this.lx - 10, this.ly + 10 + (o.a < 0.6 ? 6 : 0)); c.lineTo(this.lx + Math.cos(o.a) * 22, this.ly + 10 - Math.sin(o.a) * 22); c.stroke(); c.lineCap = "butt"; }',
   'else spTarget(c, this.tx, this.gy - 26, 18);\n        if (!o.roll) spCannon(c, this.lx, this.ly + 4, o.a);')
# dardos
rp('var c = this.ctx; c.fillStyle = TH.p1; c.beginPath(); c.arc(this.bx, this.by, 100, 0, TAU); c.fill();\n        c.fillStyle = TH.p3; c.beginPath(); c.arc(this.bx, this.by, 92, 0, TAU); c.fill(); c.fillStyle = TH.p1; c.beginPath(); c.arc(this.bx, this.by, 55, 0, TAU); c.fill(); c.fillStyle = RED; c.beginPath(); c.arc(this.bx, this.by, 22, 0, TAU); c.fill();',
   'var c = this.ctx; spDartBoard(c, this.bx, this.by);')
# platos
rp('for (i = 0; i < this.ds.length; i++) { c.fillStyle = ORA; c.beginPath(); c.ellipse(this.ds[i].x, this.ds[i].y, this.ds[i].r, this.ds[i].r * 0.45, 0, 0, TAU); c.fill(); }',
   'for (i = 0; i < this.ds.length; i++) { c.fillStyle = "#b5651d"; c.beginPath(); c.ellipse(this.ds[i].x, this.ds[i].y + 3, this.ds[i].r, this.ds[i].r * 0.45, 0, 0, TAU); c.fill(); c.fillStyle = ORA; c.beginPath(); c.ellipse(this.ds[i].x, this.ds[i].y, this.ds[i].r, this.ds[i].r * 0.42, 0, 0, TAU); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.ellipse(this.ds[i].x, this.ds[i].y - 1, this.ds[i].r * 0.45, this.ds[i].r * 0.18, 0, 0, TAU); c.fill(); }')
# parejas: dorso de carta y frente blanco
rp('var p = this.p[i], sh = this.open.indexOf(i) >= 0 || this.done[i]; fillR(c, p.x, p.y, p.s, p.s, 12, this.done[i] ? TH.p1 : sh ? TH.p3 : TH.p3);','var p = this.p[i], sh = this.open.indexOf(i) >= 0 || this.done[i]; if (sh) fillR(c, p.x, p.y, p.s, p.s, 12, this.done[i] ? TH.p1 : "#f2efe6"); else spCardBack(c, p.x, p.y, p.s, "#ff4d6d");')
s=s.replace('''txt(c, String(v + 1), p.x + p.s / 2, p.y + p.s / 2 + 1, p.s * 0.5, this.done[i] ? "#666" : "#fff");''','''txt(c, String(v + 1), p.x + p.s / 2, p.y + p.s / 2 + 1, p.s * 0.5, this.done[i] ? "#666" : "#17121f");''')
s=s.replace('''txt(c, "ABCDEFGHIJK"[v], p.x + p.s / 2, p.y + p.s / 2 + 1, p.s * 0.5, this.done[i] ? "#666" : "#fff");''','''txt(c, "ABCDEFGHIJK"[v], p.x + p.s / 2, p.y + p.s / 2 + 1, p.s * 0.5, this.done[i] ? "#666" : "#17121f");''')
# secuencias: cada botón con su figura
rp('fillR(c, p.x, p.y, p.s, p.s, 16, on ? col : mix(col, 0.6, 0));','fillR(c, p.x, p.y, p.s, p.s, 16, on ? col : mix(col, 0.6, 0)); if (!o.nums) sh2(c, [0, 1, 2, 3, 6][i % 5], p.x + p.s / 2, p.y + p.s / 2, p.s * 0.2, on ? "#fff" : "rgba(255,255,255,0.35)");')
# topos, reventalas, semáforo
rp('else { ball(c, p.x, y, r, this.cfg.accent); c.fillStyle = "#000"; c.beginPath(); c.arc(p.x - r * 0.3, y - r * 0.1, r * 0.1, 0, TAU); c.arc(p.x + r * 0.3, y - r * 0.1, r * 0.1, 0, TAU); c.fill(); if (!ghost) ghost = { x: p.x, y: y }; }','else { spMole(c, p.x, y, r, "#8a5a2b"); if (!ghost) ghost = { x: p.x, y: y }; }')
rp('c.fillStyle = "rgba(255,255,255,0.1)"; c.beginPath(); c.ellipse(p.x, p.y + gs * 0.18, gs * 0.36, gs * 0.14, 0, 0, TAU); c.fill();','c.fillStyle = "#6b4423"; c.beginPath(); c.ellipse(p.x, p.y + gs * 0.18, gs * 0.4, gs * 0.16, 0, 0, TAU); c.fill(); c.fillStyle = "#17121f"; c.beginPath(); c.ellipse(p.x, p.y + gs * 0.18, gs * 0.32, gs * 0.11, 0, 0, TAU); c.fill();')
rp('''        ball(c, t.x, t.y, t.r, this.cfg.accent);
        c.fillStyle = "rgba(0,0,0,0.16)"; c.beginPath(); c.arc(t.x, t.y, t.r * 0.45, 0, TAU); c.fill();''','''        spBalloon(c, t.x, t.y, t.r, ["#ff4d6d", "#ffd23f", "#3ddc84", "#c77dff", "#ff9f1c"][Math.floor(t.x + t.y) % 5]);''')
rp('c.fillStyle = "rgba(255,255,255,0.08)"; c.beginPath(); c.arc(this.cx, this.cy, this.R + 18, 0, TAU); c.fill(); ball(c, this.cx, this.cy, this.R, col);',
   'fillR(c, this.cx - this.R - 18, this.cy - this.R * 2.6 - 18, this.R * 2 + 36, this.R * 5.2 + 36, 26, "#2b2b33"); c.fillStyle = "#55555f"; c.fillRect(this.cx - 6, this.cy + this.R * 2.6 + 18, 12, this.H); dot(c, this.cx, this.cy - this.R * 1.75, this.R * 0.75, this.phase === "red" ? "#ff3b3b" : "#4a1f24"); dot(c, this.cx, this.cy, this.R * 0.75, this.phase === "wait" ? "#ffd23f" : "#4a4220"); dot(c, this.cx, this.cy + this.R * 1.75, this.R * 0.75, this.phase === "green" ? "#3ddc84" : "#1f4a2e");')
# sueltos nuevos
rp('fillR(c, b.x, b.y, b.w, b.h, 4, b.c);','spBrick(c, b.x, b.y, b.w, b.h, b.c);')
rp('if (l.road) for (i = 0; i < l.cars.length; i++) fillR(c, this.ox + this.carX(l, i) * cs, y + 6, l.w * cs, cs - 12, 5, l.col);','if (l.road) for (i = 0; i < l.cars.length; i++) spCar(c, this.ox + this.carX(l, i) * cs, y + 6, l.w * cs, cs - 12, l.col, l.dir);')
rp('fillR(c, p.x, p.y, p.w, 10, 5, p.m ? "#ff9f1c" : "#3ddc84");','spPlatform(c, p.x, p.y, p.w, p.m);')
rp('c.fillStyle = f.bomb ? TH.p3 : f.c; c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill();','if (f.bomb) spBomb(c, f.x, f.y, f.r); else spFruit(c, f.x, f.y, f.r, f.c);')
rp('if (f.bomb) { c.strokeStyle = "#ff4d6d"; c.lineWidth = 4; c.beginPath(); c.moveTo(f.x - 8, f.y - 8); c.lineTo(f.x + 8, f.y + 8); c.moveTo(f.x + 8, f.y - 8); c.lineTo(f.x - 8, f.y + 8); c.stroke(); }','')
rp('c.fillStyle = "#ff4d6d"; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();','spBeach(c, x, y, r);')
rp('c.fillStyle = "#8a8a8a"; for (i = 0; i < this.rocks.length; i++) { var r = this.rocks[i]; c.beginPath(); c.arc(r.x, r.y, r.r, 0, TAU); c.fill(); }','for (i = 0; i < this.rocks.length; i++) { var r = this.rocks[i]; spRock(c, r.x, r.y, r.r, "#8a8a8a", r.r * 17); }')
rp('c.save(); c.translate(this.cx, this.cy); c.rotate(this.ang); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(16, 0); c.lineTo(-12, 11); c.lineTo(-8, 0); c.lineTo(-12, -11); c.closePath(); c.fill(); c.restore();','c.save(); c.translate(this.cx, this.cy); c.rotate(this.ang + PI / 2); spShip(c, 0, 0, 15); c.restore();')
print('MISSES', miss)
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok13')
s=open('swipe-arcade.html',encoding='utf-8').read()
miss=[]
# Gracia al llegar: no se pierde vida en los primeros 3 s si todavía no tocaste
rp('this.pops = []; this.parts = []; this.rings = []; this.streak = 0;','this.pops = []; this.parts = []; this.rings = []; this.streak = 0; this.inp = false;')
rp('if (this.state !== "play" || this.invuln > 0) return false;','if (this.state !== "play" || this.invuln > 0) return false; if (!this.inp && this.t < 3) { this.invuln = 0.3; return false; }')
rp('''    var sec = e.target.closest(".slide"); down = { id: e.pointerId, x: e.clientX, y: e.clientY, sec: sec };
    if (view !== "play" || paused) return;
    var g = gameOf(sec);''','''    var sec = e.target.closest(".slide"); down = { id: e.pointerId, x: e.clientX, y: e.clientY, sec: sec };
    if (view !== "play" || paused) return;
    var g = gameOf(sec); if (g) g.inp = true;''')
rp('else if (e.key === " " || e.key === "Enter") { e.preventDefault(); g = activeGame(); if (!g) return;','else if (e.key === " " || e.key === "Enter") { e.preventDefault(); g = activeGame(); if (!g) return; g.inp = true;')
print('MISSES14', miss)
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok14')
s=open('swipe-arcade.html',encoding='utf-8').read()
miss=[]
# Ayuda completa de cada juego (help.js generado por help.py): cómo se mueve, qué hacer, cuándo perdés
rp('  var SCENE_BY = {};', open('help.js',encoding='utf-8').read()+'  var SCENE_BY = {};')
rp('<h2 id="shT"></h2><p id="shP"></p>','<h2 id="shT"></h2><div id="shP" class="howto"></div>')
rp('.sheet p { font: 500 18px/1.4 var(--body); text-wrap: balance; }','''.sheet p { font: 500 18px/1.4 var(--body); text-wrap: balance; }
.howto { display: flex; flex-direction: column; gap: 11px; }
.howto b { display: block; margin-bottom: 4px; font: 700 12px/1.2 var(--body); letter-spacing: 0.08em; text-transform: uppercase; color: rgba(255, 255, 255, 0.55); }
.howto p { font: 500 15.5px/1.38 var(--body); text-wrap: pretty; }
#sheet .card { max-height: 90%; gap: 10px; } #sheet h2 { font-size: 23px; }''')
rp('var sl = slides[activeIdx()]; $("shT").textContent = sl.cfg.name; $("shP").textContent = sl.cfg.how;',
   'var sl = slides[activeIdx()]; $("shT").textContent = sl.cfg.name; var hp = HELP[sl.cfg.id], box = $("shP"); box.innerHTML = ""; if (hp) [["Cómo se mueve", hp[0]], ["Qué tenés que hacer", hp[1]], ["Perdés una vida", hp[2]]].forEach(function (r) { var d = document.createElement("div"), b = document.createElement("b"), p = document.createElement("p"); b.textContent = r[0]; p.textContent = r[1]; d.appendChild(b); d.appendChild(p); box.appendChild(d); }); else { var p0 = document.createElement("p"); p0.textContent = sl.cfg.how; box.appendChild(p0); }')
# Botones de la derecha siempre visibles; los espacios entre botones dejan pasar los toques al juego
rp('.rail.busy button:not(.spd) { opacity: 0; pointer-events: none; }','.rail { pointer-events: none; } .rail button { pointer-events: auto; }')
print('MISSES15', miss)
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok15')
s=open('swipe-arcade.html',encoding='utf-8').read()
miss=[]
# Ayuda corta: tres líneas que se leen en 3 segundos, sin títulos
rp('if (hp) [["Cómo se mueve", hp[0]], ["Qué tenés que hacer", hp[1]], ["Perdés una vida", hp[2]]].forEach(function (r) { var d = document.createElement("div"), b = document.createElement("b"), p = document.createElement("p"); b.textContent = r[0]; p.textContent = r[1]; d.appendChild(b); d.appendChild(p); box.appendChild(d); });',
   'if (hp) hp.forEach(function (t, k) { var p = document.createElement("p"); p.className = "h" + k; p.textContent = t; box.appendChild(p); });')
rp('.howto p { font: 500 15.5px/1.38 var(--body); text-wrap: pretty; }','.howto { gap: 8px; margin: 4px 0 6px; } .howto p { margin: 0; font: 500 19px/1.3 var(--body); text-wrap: balance; } .howto .h0 { font: 800 26px/1.15 var(--display); } .howto .h2 { font-size: 16px; color: #ff8fa3; }')
print('MISSES16', miss)
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok16')
s=open('swipe-arcade.html',encoding='utf-8').read()
miss=[]
# Algoritmo v2: gusto por vez que aparece, parecidos por familia y control, descubrir, variedad, flow, se recalcula al pasar
_a=s.index('  /* Algoritmo del feed.'); _b=s.index('  function addSlide(cfg) {')
s=s[:_a]+open('algo2.js',encoding='utf-8').read()+s[_b:]
rp('''if (lastAct >= 0 && slides[lastAct]) { var pst = stOf(slides[lastAct].cfg.id), pg = cache[lastAct]; if (viewT < 3 && (!pg || pg.acts === 0)) pst.k++; else if (viewT > 10 && pst.k > 0) pst.k--; }
      lastAct = act; viewT = 0; fillFeed(act);''','''var fwd = act > lastAct;
      if (lastAct >= 0 && slides[lastAct]) { var pst = stOf(slides[lastAct].cfg.id), pg = cache[lastAct]; pst.n = (pst.n || 0) + 1; pst.ls = Date.now(); RECENT_FAST.push(viewT); if (RECENT_FAST.length > 8) RECENT_FAST.shift(); if (viewT < 3 && (!pg || pg.acts === 0)) pst.k++; else if (viewT > 10 && pst.k > 0) pst.k--; }
      lastAct = act; viewT = 0; if (fwd && slides.length > act + 2) trimAfter(act + 1); fillFeed(act);''')
rp('var id = this.cfg.id, xp = this.score; stOf(id).l++;','var id = this.cfg.id, xp = this.score; stOf(id).l++; var sst = stOf(id), pb0 = P.best[id] || 0; if (this.t < 6) sst.q = (sst.q || 0) + 1; if (this.newBest && this.score > pb0 && pb0 >= 3) sst.rec = (sst.rec || 0) + 1; else if (pb0 >= 5 && this.score >= pb0 * 0.75) sst.nb = (sst.nb || 0) + 1;')
rp('flip: function () { sfx(420, 0.08, "square", 0.04, 1.5); }','flip: function () { sfx(420, 0.08, "square", 0.04, 1.5); },\n    rec: function () { sfx(660, 0.1, "triangle", 0.08); setTimeout(function () { sfx(880, 0.1, "triangle", 0.08); }, 90); setTimeout(function () { sfx(1320, 0.24, "triangle", 0.09); }, 180); }')
rp('''  Game.prototype.hud = function () {
    var se = this.el.score;''','''  Game.prototype.hud = function () {
    var se = this.el.score;
    if (this.newBest && !this._recS && this.score >= 3 && (P.best[this.cfg.id] || 0) >= 3 && this.state === "play") { this._recS = true; S.rec(); }''')
rp('se.classList.toggle("hot", hot); this.el.score.textContent = this.score;','se.classList.toggle("hot", hot); this.el.best.classList.toggle("rec", !rv && this.newBest && this.score >= 3); this.el.score.textContent = this.score;')
rp('''    P.gp[this.cfg.id] = (P.gp[this.cfg.id] || 0) + 1;
    this.state = "play"; this.hud();''','''    P.gp[this.cfg.id] = (P.gp[this.cfg.id] || 0) + 1;
    this._recS = false; this.state = "play"; this.hud();''')
rp('.score.hot { color: var(--gold); }','.score.hot { color: var(--gold); } .best.rec { color: var(--gold); }')
print('MISSES17', miss)
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok17')
s=open('swipe-arcade.html',encoding='utf-8').read()
miss=[]
# Nombre y logo: Toki
import logo as _logo
rp('<title>Swipe Arcade</title>','<title>Toki</title>')
rp('''    <section class="panel" id="pProfile" hidden aria-label="Perfil">
      <div class="pf">''','''    <section class="panel" id="pProfile" hidden aria-label="Perfil">
      <div class="brand">'''+_logo.svg()+'''</div>
      <div class="pf">''')
rp('.panel { position: absolute;','.brand { display: flex; justify-content: center; margin: 0 0 14px; } .brand .logo { width: 96px; height: auto; } .lgbox .logo { display: block; width: 170px; height: auto; margin: 0 auto 12px; }\n.panel { position: absolute;')
print('MISSES18', miss)
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok18')
s=open('swipe-arcade.html',encoding='utf-8').read()
miss=[]
# Memoria entre visitas: historial de lo mostrado (P.hist), para no repetir al volver a entrar
rp('lastAct = act; viewT = 0; if (fwd && slides.length > act + 2) trimAfter(act + 1); fillFeed(act);','lastAct = act; viewT = 0; if (slides[act]) { var hid = slides[act].cfg.id; stOf(hid).ls = Date.now(); if ((P.hist || []).slice(-1)[0] !== hid) { P.hist = (P.hist || []).concat(hid).slice(-60); save(); } } if (fwd && slides.length > act + 2) trimAfter(act + 1); fillFeed(act);')
print('MISSES19', miss)

# ===== ok20: vibración (Android + iPhone) y sonido propio de cada juego =====
def R20(a, b):
    global s
    assert s.count(a) == 1, ('ok20', a[:70])
    s = s.replace(a, b, 1)
R20('  function vib(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }',
 """  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), HAP = null, hapT = 0;
  function vib(ms) {
    if (P.vib === false) return; var now = performance.now(); if (now - hapT < 45) return; hapT = now;
    try {
      if (navigator.vibrate) { navigator.vibrate(ms); return; }
      if (IOS) { if (!HAP) { HAP = document.createElement("label"); HAP.setAttribute("aria-hidden", "true"); HAP.style.cssText = "position:fixed;left:-200px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none"; var hi = document.createElement("input"); hi.type = "checkbox"; hi.setAttribute("switch", ""); hi.tabIndex = -1; HAP.appendChild(hi); document.body.appendChild(HAP); } HAP.click(); }
    } catch (e) {}
  }
  var PENTA = [1, 1.125, 1.25, 1.5, 1.667, 2, 2.25, 2.5, 3, 3.333, 4], VOICE = { b: 523, ty: "triangle" };
  function voiceFor(id) { var u = id.indexOf("_"), f = u > 0 ? id.slice(0, u) : id, h = 0; for (var i = 0; i < f.length; i++) h = (h * 31 + f.charCodeAt(i)) >>> 0; return { b: [392, 440, 494, 523, 587, 659][h % 6], ty: ["triangle", "triangle", "sine", "square", "triangle", "sine"][(h >> 3) % 6] }; }
  window.TOKI_CAT = function () { return CATALOG.map(function (c) { return [c.id, c.name]; }); };""")
R20('    hit: function (c) { sfx(520 + Math.min(c || 0, 12) * 36, 0.12, "triangle", 0.09); },\n    perfect: function () { sfx(880, 0.16, "triangle", 0.1); sfx(1320, 0.2, "sine", 0.05); },\n    hurt: function () { sfx(200, 0.28, "sawtooth", 0.06, 0.5); vib(40); },\n    end: function () { sfx(300, 0.5, "triangle", 0.08, 0.45); },',
 '    hit: function (c) { var k = Math.min(c || 0, 10); sfx(VOICE.b * PENTA[k], 0.12, VOICE.ty, VOICE.ty === "square" ? 0.045 : 0.09); vib(8); },\n    perfect: function () { sfx(VOICE.b * 2, 0.16, VOICE.ty, VOICE.ty === "square" ? 0.05 : 0.1); sfx(VOICE.b * 3, 0.2, "sine", 0.05); vib(16); },\n    hurt: function () { sfx(200, 0.28, "sawtooth", 0.06, 0.5); vib(45); },\n    end: function () { sfx(300, 0.5, "triangle", 0.08, 0.45); vib(70); },')
R20('    rec: function () { sfx(660, 0.1, "triangle", 0.08);', '    rec: function () { vib([20, 50, 30]); sfx(660, 0.1, "triangle", 0.08);')
R20('  Game.prototype.begin = function () {', '  Game.prototype.begin = function () {\n    VOICE = voiceFor(this.cfg.id);')
R20('      <button class="toggle" id="sndBtn" aria-pressed="true">Sonido <em id="sndState">Sí</em></button>',
 '      <button class="toggle" id="sndBtn" aria-pressed="true">Sonido <em id="sndState">Sí</em></button>\n      <button class="toggle" id="vibBtn" aria-pressed="true">Vibración <em id="vibState">Sí</em></button>')
R20('    $("sndBtn").setAttribute("aria-pressed", String(P.sound)); $("sndState").textContent = P.sound ? "Sí" : "No";',
 '    $("sndBtn").setAttribute("aria-pressed", String(P.sound)); $("sndState").textContent = P.sound ? "Sí" : "No";\n    $("vibBtn").setAttribute("aria-pressed", String(P.vib !== false)); $("vibState").textContent = P.vib !== false ? "Sí" : "No";')
R20('  $("sndBtn").addEventListener("click", toggleSound);',
 '  $("sndBtn").addEventListener("click", toggleSound);\n  $("vibBtn").addEventListener("click", function () { P.vib = P.vib === false; save(); $("vibBtn").setAttribute("aria-pressed", String(P.vib !== false)); $("vibState").textContent = P.vib !== false ? "Sí" : "No"; if (P.vib !== false) { hapT = 0; vib(30); } });')
print('ok20')

# ===== ok21: como TikTok, al perder pasa solo al juego siguiente (tocar = reintentar) =====
def R21(a, b):
    global s
    assert s.count(a) == 1, ('ok21', a[:70])
    s = s.replace(a, b, 1)
R21('if (g.state === "over" && now > g.restartAt) { stOf(g.cfg.id).r++; g.reset(); g.begin(); }',
    'if (g.state === "over" && now > g.restartAt) { if (P.auto !== false && slides[act + 1]) { if (now > g.overAt + AUTO_MS && !g._adv) { g._adv = true; feed.scrollTo({ top: (act + 1) * h, behavior: "smooth" }); } } else { stOf(g.cfg.id).r++; g.reset(); g.begin(); } }')
R21('else if (this.state === "over" && performance.now() - this.overAt > 450) { this.reset(); this.begin(); }',
    'else if (this.state === "over" && performance.now() - this.overAt > 450 && !this._adv) { stOf(this.cfg.id).r++; this.reset(); this.begin(); }')
R21('    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(TMP, 0, Math.round(4 * d)); c.drawImage(LAY, 0, 0); c.restore();\n  };',
    '    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(TMP, 0, Math.round(4 * d)); c.drawImage(LAY, 0, 0); c.restore();\n    if (this.state === "over" && P.auto !== false && !this._adv) { var ak = clamp((performance.now() - this.overAt) / AUTO_MS, 0, 1); c.save(); c.setTransform(d, 0, 0, d, 0, 0); c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(0, this.H - 3, this.W, 3); c.fillStyle = "rgba(255,255,255,0.85)"; c.fillRect(0, this.H - 3, this.W * ak, 3); c.restore(); }\n  };')
R21('  var PENTA = [', '  var AUTO_MS = 800;\n  var PENTA = [')
R21('      <button class="toggle" id="vibBtn" aria-pressed="true">Vibración <em id="vibState">Sí</em></button>',
    '      <button class="toggle" id="vibBtn" aria-pressed="true">Vibración <em id="vibState">Sí</em></button>\n      <button class="toggle" id="autoBtn" aria-pressed="true">Pasar solo al perder <em id="autoState">Sí</em></button>')
s = s.replace('    $("vibBtn").setAttribute("aria-pressed", String(P.vib !== false)); $("vibState").textContent = P.vib !== false ? "Sí" : "No";',
    '    $("vibBtn").setAttribute("aria-pressed", String(P.vib !== false)); $("vibState").textContent = P.vib !== false ? "Sí" : "No";\n    $("autoBtn").setAttribute("aria-pressed", String(P.auto !== false)); $("autoState").textContent = P.auto !== false ? "Sí" : "No";')
R21('  $("vibBtn").addEventListener("click", function () {',
    '  $("autoBtn").addEventListener("click", function () { P.auto = P.auto === false; save(); $("autoBtn").setAttribute("aria-pressed", String(P.auto !== false)); $("autoState").textContent = P.auto !== false ? "Sí" : "No"; });\n  $("vibBtn").addEventListener("click", function () {')
R21('lastAct = act; viewT = 0;', 'lastAct = act; viewT = 0; var ng0 = cache[act]; if (ng0 && ng0.state === "over") { ng0._adv = false; ng0.reset(); }')
print('ok21')
# ===== ok22: más color (15/11 23:30, pidió "mucho más colores, más vibrante") =====
# Todo lo que dibujan los juegos sale más saturado y brillante; botones de la derecha en círculos de color con su base
# sólida corrida (mismo volumen tipo juguete, sin difuminado); pestañas con color; el puntaje cambia de color a cada punto.
def R22(a, b):
    global s
    assert s.count(a) == 1, ('ok22', a[:70])
    s = s.replace(a, b, 1)
R22('</style>', '''/* ok22: más color */
.slide canvas { filter: saturate(1.15); }
.tab { --tc: #ff2e63; }
.tab[aria-current="page"] { color: var(--tc); } .tab[aria-current="page"] svg { fill: var(--tc); stroke: var(--tc); }
.score { color: var(--sc, #fff); text-shadow: 0 3px 0 rgba(0, 0, 0, 0.35); }
</style>''')
R22('if (this.score > (this._ls || 0)) { se.style.transform = "scale(1.18)";',
    'if (this.score > (this._ls || 0)) { se.style.setProperty("--sc", SCOL[this.score % SCOL.length]); se.style.transform = "scale(1.18)";')
R22('  var AUTO_MS = 800;', '  var AUTO_MS = 800;\n  var SCOL = ["#ffffff", "#ffd23f", "#3ddc84", "#ff5c8a", "#ff8a3d", "#b57bff"];')
R22('c.fillStyle = "rgba(255,255,255,0.85)"; c.fillRect(0, this.H - 3, this.W * ak, 3);', 'c.fillStyle = "#ffd23f"; c.fillRect(0, this.H - 3, this.W * ak, 3);')
R22('  function hsl(h, s, l, a) { return', '  function hsl(h, s, l, a) { s = Math.min(90, s * 1.4 + 10); l = Math.min(85, l * 1.08 + 1); return')
print('ok22')
# ===== ok23 (16/11): arranca al toque + cada partida se pone más intensa =====
def R23(a, b):
    global s
    assert s.count(a) == 1, ('ok23', a[:70])
    s = s.replace(a, b, 1)
# 1) Precarga: mientras jugás, arma y dibuja el juego siguiente (y el anterior) para que al deslizar ya esté listo.
R23('    var ag = cache[act], show = !!ag && ag.state === "over";',
    '    if (lo === hi && viewT > 0.35) { var pn = slides[act + 1] && !cache[act + 1] ? act + 1 : (slides[act - 1] && !cache[act - 1] ? act - 1 : -1); if (pn >= 0) { var pg = ensure(pn); if (pg && !pg.drawn) { pg.render(now); pg.drawn = true; } } }\n    var ag = cache[act], show = !!ag && ag.state === "over";')
# 2) Intensidad: todo el juego va acelerando con el tiempo jugado y los puntos, hasta +45 %.
R23('    if (this.state === "play") this.step(dt); else if (this.state === "ready") this.idle(dt); else this.after(dt);',
    '    if (this.state === "play") { this._pt = (this._pt || 0) + dt; this.step(dt * this.ramp()); } else if (this.state === "ready") this.idle(dt); else this.after(dt);')
R23('  Game.prototype.tick = function (dt) {',
    '  Game.prototype.ramp = function () { return 1 + Math.min(0.45, (this._pt || 0) * 0.006 + this.score * 0.01); };\n  Game.prototype.tick = function (dt) {')
R23('this._rv = undefined; this._ls = 0;', 'this._rv = undefined; this._ls = 0; this._pt = 0;')
print('ok23')
# ===== ok24 (16/11): más cronómetros (fclock.js) y los cronómetros no se aceleran =====
def R24(a, b):
    global s
    assert s.count(a) == 1, ('ok24', a[:70])
    s = s.replace(a, b, 1)
R24('function regD(id, name, how, acc, cls, scene) { reg(id, name, how, acc, cls); if (scene && typeof SCENE_BY !== "undefined") SCENE_BY[id] = scene; }',
    'function regD(id, name, how, acc, cls, scene) { reg(id, name, how, acc, cls); if (scene && typeof SCENE_BY !== "undefined") SCENE_BY[id] = scene; }\n' + open('fclock.js', encoding='utf-8').read())
R24('  Game.prototype.ramp = function () { return 1 +', '  Game.prototype.ramp = function () { if (this.noRamp) return 1; return 1 +')
R24('  var Clock = G("Clock", {\n', '  var Clock = G("Clock", {\n    noRamp: true,\n')
print('ok24')
# ===== ok25 (16/11): la vibración "nunca anda" =====
# Android: los pulsos de 8-16 ms son demasiado cortos para el motor; mínimo 30 ms.
# iPhone: el truco del <input switch> solo vibra dentro de un gesto que cuenta como "activación" (levantar el dedo),
# no al apoyarlo ni desde el juego. Si no hay activación en ese momento, queda pendiente y vibra al levantar el dedo.
def R25(a, b):
    global s
    assert s.count(a) == 1, ('ok25', a[:70])
    s = s.replace(a, b, 1)
i = s.index('  function vib(ms) {\n    if (P.vib === false) return;'); j = s.index('  var PENTA = [', i)
keep = [L for L in s[i:j].split('\n') if L.startswith(('  var AUTO_MS', '  var SCOL'))]
print('ok25 conserva', len(keep))
s = s[:i] + '\n'.join(keep) + '\n' + '''  var hapPend = 0, hapN = 0;
  function hapNow(n) {
    for (var k = 0; k < n; k++) setTimeout(function () { try { var l = document.createElement("label"); l.setAttribute("aria-hidden", "true"); l.style.display = "none"; var x = document.createElement("input"); x.type = "checkbox"; x.setAttribute("switch", ""); l.appendChild(x); document.head.appendChild(l); l.click(); document.head.removeChild(l); } catch (e) {} }, k * 110);
  }
  function vib(ms) {
    if (P.vib === false) return; var now = performance.now(); if (now - hapT < 45) return; hapT = now;
    var big = Array.isArray(ms) ? 2 : ms >= 40 ? 2 : 1;
    try {
      if (navigator.vibrate) { navigator.vibrate(Array.isArray(ms) ? ms.map(function (v, i) { return i % 2 ? v : Math.max(35, v); }) : Math.round(Math.max(30, ms * 1.4))); return; }
      if (IOS) { var ua = navigator.userActivation; if (ua && ua.isActive) hapNow(big); else { hapPend = now; hapN = Math.max(hapN, big); } }
    } catch (e) {}
  }
  if (IOS) { var hapUp = function () { if (hapPend && performance.now() - hapPend < 700) hapNow(hapN); hapPend = 0; hapN = 0; }; document.addEventListener("touchend", hapUp, true); document.addEventListener("pointerup", hapUp, true); }
''' + s[j:]
print('ok25')
# ===== ok26 (16/11): pasa al siguiente a los 0,8 s de perder ("uno ya pasa antes de eso") =====
_a = 'if (g.state === "over" && now > g.restartAt) { if (P.auto !== false && slides[act + 1]) {'
assert s.count(_a) == 1
s = s.replace(_a, 'if (g.state === "over" && (now > g.restartAt || (P.auto !== false && slides[act + 1]))) { if (P.auto !== false && slides[act + 1]) {')
print('ok26')
# ===== ok27 (16/11): objetivo = juntar puntos ("¿cuál es el objetivo? podemos poner puntos") =====
# Cada punto de cualquier juego llena la barra de nivel que está debajo de los corazones; al subir de nivel suena y vibra.
# Puntos de la semana (P.wk) para la liga con amigos (build6 pone LEAGUE para mostrar el puesto).
def R27(a, b):
    global s
    assert s.count(a) == 1, ('ok27', a[:70])
    s = s.replace(a, b, 1)
R27('</style>', '''/* ok27: nivel en cada juego */
.lv { display: flex; align-items: center; gap: 6px; font: 800 12px/1 var(--display); color: #fff; pointer-events: none; }
.lv i { display: block; width: 58px; height: 6px; border-radius: 3px; background: rgba(255, 255, 255, 0.22); overflow: hidden; }
.lv i s { display: block; height: 100%; width: 0; background: #ffd23f; transition: width 0.2s; }
.lv em { font-style: normal; color: rgba(255, 255, 255, 0.8); }
.lv.up b { color: #ffd23f; }
</style>''')
R27("""<span class="hearts">' + HEART + HEART + HEART + '</span></div>""", """<span class="hearts">' + HEART + HEART + HEART + '</span><span class="lv"><b>Nv 1</b><i><s></s></i><em></em></span></div>""")
R27('P.xp += xp; P.coins += coins; P.plays++;', 'P.xp += xp; P.coins += coins; P.plays++; var wk0 = weekKey(); if (!P.wk || P.wk.k !== wk0) P.wk = { k: wk0, p: 0 }; P.wk.p += xp;')
R27('  function paintAv() {', '''  function weekKey() { var d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function weekPts() { return P.wk && P.wk.k === weekKey() ? P.wk.p : 0; }
  var LEAGUE, lvShown = 0; // LEAGUE lo pone build6 (más arriba en la página): no inicializar acá o se pisa
  function lvPaint(g) {
    var hd = g && g.el && g.el.score && g.el.score.closest(".hud"), lv = hd && hd.querySelector(".lv"); if (!lv) return;
    var live = g.state === "play" ? g.score : 0, inf = xpInfo((P.xp || 0) + live);
    lv.firstChild.textContent = "Nv " + inf.lvl; lv.querySelector("s").style.width = Math.round(100 * inf.rem / inf.need) + "%";
    var rk = LEAGUE ? LEAGUE(weekPts() + live) : null; lv.querySelector("em").textContent = rk ? rk + "º" : "";
    if (g.state === "play" && lvShown && inf.lvl > lvShown) { S.rec(); vib([30, 60, 40]); lv.classList.add("up"); setTimeout(function () { lv.classList.remove("up"); }, 1500); }
    lvShown = inf.lvl;
  }
  var hud0 = Game.prototype.hud; Game.prototype.hud = function () { hud0.apply(this, arguments); try { lvPaint(this); } catch (e) {} };
  function paintAv() {''')
print('ok27')
# ===== ok28 (16/11 19:38): PRUEBA de "sensación de juego" en 3 juegos (Topos, Rompe pisos, Rueda de flechas) =====
# Dijo "es aburrido, no engancha" y "parece IA porque lo hacés mal". Efectos en el estilo plano de Toki:
# pedazos sólidos del color del objeto que saltan y caen (sin brillo ni degradado), el juego se frena un instante
# en cada golpe, temblor corto (fuerte al perder vida), golpe grave en cada punto y el puntaje salta más.
def R28(a, b):
    global s
    assert s.count(a) == 1, ('ok28', a[:70])
    s = s.replace(a, b, 1)
R28('    rec: function () { vib(', '    thump: function (big) { sfx(big ? 95 : 140, big ? 0.14 : 0.08, "sine", big ? 0.32 : 0.24, 0.4); },\n    rec: function () { vib(')
R28('  function paintAv() {', '''  var JUICE = { moles: 1, sm_base: 1, kn_log: 1 };
  Game.prototype.fxPt = function () {
    if (this.bx != null && this.by != null) return [this.bx, this.by - (this.cam || 0)];
    if (this.px != null && this.py != null) return [this.px, this.py];
    if (this.wx != null && this.wy != null) return [this.wx, this.wy];
    return [this.cx, this.cy];
  };
  Game.prototype.burst = function (x, y, col, n) {
    if (!this.juice || x == null || y == null) return; if (typeof col === "string" && col.indexOf("rgba") === 0) return;
    if (!col || col === "#fff") col = this.cfg.accent || "#ffd23f";
    var J = this._jp || (this._jp = []); n = Math.min(26, Math.round((n || 6) * 1.5));
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 160 + Math.random() * 320; J.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, r: Math.random() * 6.283, vr: (Math.random() - 0.5) * 18, s: 6 + Math.random() * 8, t: 0, l: 0.5 + Math.random() * 0.35, c: i % 4 === 0 ? "#fff" : col, k: i % 3 }); }
    if (J.length > 140) J.splice(0, J.length - 140);
  };
  function jkick(g, hs, sk, amp) { g._hs = Math.max(g._hs || 0, hs); if (sk > (g._sk || 0)) { g._sk = sk; g._sk0 = sk; g._sa = amp; } }
  function jbig(g) { var se = g.el && g.el.score; if (!se) return; se.style.transform = "scale(1.5) rotate(-5deg)"; clearTimeout(g._bt); g._bt = setTimeout(function () { se.style.transform = ""; }, 140); }
  var jgood0 = Game.prototype.good; Game.prototype.good = function (n, x, y, perfect) { jgood0.apply(this, arguments); if (this.juice) { jkick(this, perfect ? 0.09 : 0.055, 0.14, perfect ? 8 : 5); S.thump(perfect); jbig(this); } };
  var jadd0 = Game.prototype.add; Game.prototype.add = function (n) { jadd0.apply(this, arguments); if (this.juice) { var p = this.fxPt(); this.burst(p[0], p[1], this.cfg.accent, 4 + Math.min(8, (n || 1) * 3)); jkick(this, 0.04, 0.1, 4); S.thump((n || 1) >= 3); jbig(this); } };
  var jhurt0 = Game.prototype.hurt; Game.prototype.hurt = function () { var l0 = this.lives, r = jhurt0.apply(this, arguments); if (this.juice && this.lives < l0) { var p = this.fxPt(); this.burst(p[0], p[1], "#ff4d6d", 16); jkick(this, 0.13, 0.4, 13); } return r; };
  var jbegin0 = Game.prototype.begin; Game.prototype.begin = function () { this.juice = !!JUICE[this.cfg.id]; this._jp = []; this._hs = 0; this._sk = 0; return jbegin0.apply(this, arguments); };
  var jtick0 = Game.prototype.tick; Game.prototype.tick = function (dt) {
    if (this.juice) {
      var J = this._jp || [], i; for (i = J.length - 1; i >= 0; i--) { var q = J[i]; q.t += dt; if (q.t >= q.l) { J.splice(i, 1); continue; } q.vy += 1300 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; q.vx *= 0.985; }
      if (this._sk > 0) { this._sk -= dt; var k = Math.max(0, this._sk / this._sk0), a = this._sa * k * k; this.cv.style.transform = this._sk > 0 ? "translate(" + ((Math.random() * 2 - 1) * a).toFixed(1) + "px," + ((Math.random() * 2 - 1) * a).toFixed(1) + "px)" : ""; }
      if (this._hs > 0 && this.state === "play") { this._hs -= dt; return; }
    }
    return jtick0.call(this, dt);
  };
  var jrender0 = Game.prototype.render; Game.prototype.render = function (now) {
    jrender0.call(this, now); var J = this._jp; if (!this.juice || !J || !J.length) return;
    var c = this.ctx, d = this.cv.width / this.W; c.setTransform(d, 0, 0, d, 0, 0);
    for (var i = 0; i < J.length; i++) { var q = J[i], z = q.s * (1 - q.t / q.l); if (z < 0.6) continue; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.fillStyle = q.c; c.beginPath();
      if (q.k === 0) c.rect(-z / 2, -z / 2, z, z); else if (q.k === 1) { c.moveTo(0, -z * 0.7); c.lineTo(z * 0.65, z * 0.5); c.lineTo(-z * 0.65, z * 0.5); c.closePath(); } else c.rect(-z * 0.7, -z / 4, z * 1.4, z / 2);
      c.fill(); c.restore(); }
  };
  function paintAv() {''')
print('ok28')
# ===== ok29 (16/11): Latas (fsmash.js) con física de verdad (matter.js 0.19.0, MIT, src/matter.min.js) =====
def R29(a, b):
    global s
    assert s.count(a) == 1, ('ok29', a[:70])
    s = s.replace(a, b, 1)
_mat = open('matter.min.js', encoding='utf-8').read().replace('</script', '<\\/script')
R29('<script>\n(function () {\n  "use strict";', '<script>\n/* matter.js 0.19.0 (MIT) — física para Latas */\nvar Matter = (function () { var module = { exports: {} }, exports = module.exports; ' + _mat + '\n; return module.exports; })();\n(function () {\n  "use strict";')
R29('].forEach(mkClock);', '].forEach(mkClock);\n' + open('fsmash.js', encoding='utf-8').read())
R29('var JUICE = { moles: 1, sm_base: 1, kn_log: 1 };', 'var JUICE = { moles: 1, sm_base: 1, kn_log: 1, smash: 1 };')
print('ok29')
# ===== ok30 (18/11 00:11): "que haya únicamente 2 juegos iguales no más" = 2 por tipo como máximo =====
# Tipo = lo que está antes del "_" del id (c_, d_, kn_, cl_…); los que no tienen "_" son únicos. Se quedan los 2 primeros de cada tipo.
_i = s.index('CATALOG = CATALOG.concat(EXTRA).filter('); _j = s.index('\n', _i)
# 18/11 00:18: "todo juego difícil de entender en máximo 3 segundos, afuera". Tipos enteros que no se entienden al toque (FUERA3) y juegos sueltos (en MENOS).
s = s[:_j] + '\n  (function () { var n = {}, FUERA3 = ["tr", "b", "fh", "dk", "l", "rp", "hk", "br", "z", "sm"]; CATALOG = CATALOG.filter(function (g) { var u = g.id.indexOf("_"), f = u > 0 ? g.id.slice(0, u) : "1:" + g.id; if (FUERA3.indexOf(f) >= 0) return false; n[f] = (n[f] || 0) + 1; return n[f] <= 2; }); })(); /* 2 por tipo como máximo y solo lo que se entiende en 3 segundos */' + s[_j:]
print('ok30')
# ===== ok31 (18/11 00:29): "sin querer scrolleás y molesta, todo es tosco" =====
# El feed ya no lo desliza el navegador: lo manejamos nosotros. Mientras jugás, tocar/mantener/arrastrar es del juego;
# para pasar de juego: deslizamiento vertical (26 px jugando, 10 px si no; 18/11 00:37 dijo que con 70 era "imposible, muy duro"). La pantalla sigue el dedo
# y encaja suave. Los toques responden al apoyar el dedo (antes al levantarlo). Rueda del mouse y flechas siguen andando.
def R31(a, b):
    global s
    assert s.count(a) == 1, ('ok31', a[:70])
    s = s.replace(a, b, 1)
R31('</style>', '''/* ok31: el deslizamiento del feed lo maneja la app */
.feed { overflow-y: hidden !important; scroll-snap-type: none !important; touch-action: none !important; }
.feed .slide { touch-action: none; }
</style>''')
_i = s.index('  feed.addEventListener("pointerdown", function (e) {\n    var sec = e.target.closest(".slide"); down =')
_j = s.index('  window.addEventListener("keydown", function (e) {', _i)
s = s[:_i] + '''  function navNeed(g) { return g && g.state === "play" ? 26 : 10; }
  var snapA = 0;
  function snapTo(i) {
    var h = feed.clientHeight; i = Math.max(0, Math.min(slides.length - 1, i));
    var from = feed.scrollTop, to = i * h, t0 = performance.now(), dur = Math.min(260, 120 + Math.abs(to - from) * 0.25), id = ++snapA;
    (function st(now) { if (id !== snapA) return; var k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3); feed.scrollTop = from + (to - from) * e; if (k < 1) requestAnimationFrame(st); })(t0);
  }
  feed.addEventListener("pointerdown", function (e) {
    if (e.target.closest("button, a, input, textarea")) return;
    var sec = e.target.closest(".slide"), now = performance.now();
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: now, ly: e.clientY, lt: now, vy: 0, sec: sec, top0: feed.scrollTop, nav: false, sw: false, tapped: false };
    try { feed.setPointerCapture(e.pointerId); } catch (er) {}
    if (view !== "play" || paused) return;
    var g = gameOf(sec); if (!g) return; g.inp = true;
    var p = local(sec, e);
    if (g.state === "ready") { g.tap(p.x, p.y); down.tapped = true; }
    if (g.state === "play") {
      if (g.ctl === "drag" || g.ctl === "hold") g.pdown(p.x, p.y);
      else if (g.ctl !== "swipe" && !down.tapped) { g.tap(p.x, p.y); down.tapped = true; }
    }
  });
  feed.addEventListener("pointermove", function (e) {
    var d = down; if (!d || d.id !== e.pointerId) return;
    var now = performance.now(), dx = e.clientX - d.x, dy = e.clientY - d.y, g = gameOf(d.sec);
    if (now > d.lt) { d.vy = 0.7 * d.vy + 0.3 * (e.clientY - d.ly) / (now - d.lt); d.ly = e.clientY; d.lt = now; }
    if (!d.nav) {
      var need = navNeed(g);
      if (view === "play" && !paused && Math.abs(dy) > need && Math.abs(dy) > 1.3 * Math.abs(dx)) { d.nav = true; d.off = 0; snapA++; if (g && g.holding) g.pup(0, 0, true); }
      else {
        if (g && g.holding) { var p = local(d.sec, e); g.pmove(p.x, p.y); }
        if (g && g.ctl === "swipe" && g.state === "play" && !d.sw && Math.abs(dx) > 36 && Math.abs(dy) < 60) { d.sw = true; g.act(dx < 0 ? 1 : g.W - 1, local(d.sec, e).y); }
        return;
      }
    }
    var h = feed.clientHeight, top = d.top0 - (dy - d.off), i0 = Math.round(d.top0 / h);
    feed.scrollTop = Math.max((i0 - 1) * h, Math.min((i0 + 1) * h, Math.max(0, Math.min((slides.length - 1) * h, top))));
  });
  function navEnd(d) {
    var h = feed.clientHeight, i0 = Math.round(d.top0 / h), moved = d.top0 - feed.scrollTop, t = i0;
    if (moved < -h * 0.12 || (d.vy < -0.3 && moved < -24)) t = i0 + 1; else if (moved > h * 0.12 || (d.vy > 0.3 && moved > 24)) t = i0 - 1;
    snapTo(t);
  }
  window.addEventListener("pointercancel", function (e) {
    var d = down; down = null; if (!d) return;
    if (d.sec) { var g = gameOf(d.sec); if (g && g.holding) g.pup(0, 0, true); }
    if (d.nav) navEnd(d);
  });
  window.addEventListener("pointerup", function (e) {
    var d = down; down = null;
    if (!d || d.id !== e.pointerId) return;
    if (AC && AC.state === "suspended") { try { AC.resume(); } catch (er) {} }
    if (d.nav) { navEnd(d); return; }
    if (view !== "play" || paused || !d.sec) return;
    var g = gameOf(d.sec); if (!g) return;
    var p = local(d.sec, e), dx = e.clientX - d.x, dy = e.clientY - d.y, moved = Math.hypot(dx, dy);
    if (g.state === "over") { if (moved <= 12 && !d.tapped) g.tap(p.x, p.y); return; }
    if (g.ctl === "drag" || g.ctl === "hold") { if (g.holding) g.pup(p.x, p.y, false); return; }
    if (g.ctl === "swipe" && !d.sw && Math.abs(dx) > 30 && Math.abs(dy) < 70) { g.act(dx < 0 ? 1 : g.W - 1, p.y); return; }
  });
  var wheelT = 0, wheelAcc = 0;
  feed.addEventListener("wheel", function (e) {
    e.preventDefault(); if (view !== "play") return; var now = performance.now();
    wheelAcc += e.deltaY; if (now - wheelT < 450 || Math.abs(wheelAcc) < 40) return;
    snapTo(activeIdx() + (wheelAcc > 0 ? 1 : -1)); wheelAcc = 0; wheelT = now;
  }, { passive: false });
  document.addEventListener("touchmove", function (e) { if (view === "play" && e.target.closest && e.target.closest(".feed")) e.preventDefault(); }, { passive: false });
''' + s[_j:]
print('ok31')
open('swipe-arcade.html','w',encoding='utf-8').write(s)
open('chk.js','w').write(s[s.index('<script>')+8:s.rindex('</script>')]); print('ok19')
