  /* ---------- 100 juegos nuevos, tanda 2 (primera mitad) ---------- */
  function flag(c, x, y, col, d) { c.fillStyle = "#e6e8ee"; c.fillRect(x - 2, y - 40, 4, 44); c.fillStyle = col; c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x + d * 22, y - 32); c.lineTo(x, y - 24); c.fill(); }
  function tree(c, x, y, s) { c.fillStyle = "#7a4a22"; c.fillRect(x - 4 * s, y, 8 * s, 14 * s); c.fillStyle = "#2fb36b"; c.beginPath(); c.moveTo(x, y - 40 * s); c.lineTo(x + 22 * s, y + 4 * s); c.lineTo(x - 22 * s, y + 4 * s); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x, y - 40 * s); c.lineTo(x + 8 * s, y - 25 * s); c.lineTo(x - 8 * s, y - 25 * s); c.fill(); }
  function kid(c, x, y, col, r) { r = r || 14; fillR(c, x - r, y - r * 0.4, r * 2, r * 2.6, r * 0.7, col); dot(c, x, y - r * 1.4, r, "#ffcc99"); face(c, x, y - r * 1.4, r, 1); }

  /* 21. Esquí: arrastrá para pasar entre las banderas */
  var Esqui = G("Esqui", { jz: true, ctl: "drag",
    init: function () { this.sx = this.cx - 20; this.tx = this.sx; this.sy = this.pt + 150; this.gt = []; this.tr = []; this.sp = 0.6; this.v = 210; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
    step: function (dt) {
      this.v = 210 * (1 + Math.min(1.2, this.t * 0.012)); var dx = this.tx - this.sx; this.sx += dx * Math.min(1, dt * 10); this.lean = clamp(dx / 60, -1, 1);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.3) * 210 / this.v; var gap = Math.max(80, 130 - this.score * 2); this.gt.push({ x: rnd(40 + gap / 2, this.W - 100 - gap / 2), y: this.H + 20, gap: gap }); if (Math.random() < 0.7) this.tr.push({ x: rnd(10, this.W - 70), y: this.H + 60, s: rnd(0.8, 1.2) }); }
      for (var i = this.gt.length - 1; i >= 0; i--) { var g = this.gt[i], py = g.y; g.y -= this.v * dt;
        if (py > this.sy && g.y <= this.sy) { if (Math.abs(this.sx - g.x) < g.gap / 2 - 6) { this.good(1, this.sx, this.sy, Math.abs(this.sx - g.x) < 10); g.ok = true; } else { this.hurt(); if (this.state !== "play") return; } }
        if (g.y < this.pt - 40) this.gt.splice(i, 1); }
      for (i = this.tr.length - 1; i >= 0; i--) { this.tr[i].y -= this.v * dt; if (this.tr[i].y < this.pt - 60) this.tr.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i;
      for (i = 0; i < this.tr.length; i++) tree(c, this.tr[i].x, this.tr[i].y, this.tr[i].s);
      for (i = 0; i < this.gt.length; i++) { var g = this.gt[i]; flag(c, g.x - g.gap / 2, g.y, g.ok ? "#3ddc84" : "#ff4d6d", -1); flag(c, g.x + g.gap / 2, g.y, g.ok ? "#3ddc84" : "#ff4d6d", 1); }
      var x = this.sx, y = this.sy, l = this.lean || 0; c.fillStyle = "#3a3a46"; c.save(); c.translate(x, y + 16); c.rotate(l * 0.4); c.fillRect(-14, -2, 6, 26); c.fillRect(8, -2, 6, 26); c.restore();
      kid(c, x, y, "#ff9f1c", 13); c.strokeStyle = "#ff4d6d"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 10, y - 30); c.lineTo(x + 10, y - 30); c.stroke();
      if (this.gt[0]) this.ghost(this.gt[0].x, Math.max(this.sy + 40, this.gt[0].y - 20), now);
    }
  });
  regD("esqui", "Esquí", "Arrastrá para pasar entre las dos banderas.", "#ff4d6d", Esqui, "snow");

  /* 22. Limpiaparabrisas: arrastrá el limpiador para sacar el barro */
  var Limpia = G("Limpia", { jz: true, ctl: "drag",
    init: function () { this.wx = this.cx - 20; this.tx = this.wx; this.mud = []; this.sp = 0.4; },
    drag: function (x) { this.tx = clamp(x, 20, this.W - 80); },
    wipe: function (dt) { var px = this.wx, d = this.tx - this.wx, mx = 520 * dt; this.wx += clamp(d, -mx, mx); for (var i = this.mud.length - 1; i >= 0; i--) { var m = this.mud[i], a = Math.min(px, this.wx) - 14, b = Math.max(px, this.wx) + 14; if (m.r > 14 && m.x + m.r * 0.5 > a && m.x - m.r * 0.5 < b) { this.mud.splice(i, 1); this.add(1); this.burst(m.x, m.y, "#7a5230", 4); } } },
    step: function (dt) {
      this.wipe(dt); this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.35, 0.7) / (1 + Math.min(5, this.t * 0.05)); this.mud.push({ x: rnd(30, this.W - 90), y: rnd(this.pt + 60, this.H - this.pb - 60), r: 8, g: rnd(26, 40), b: [rnd(0, 6), rnd(0, 6), rnd(0, 6)] }); }
      for (var i = 0; i < this.mud.length; i++) { var m = this.mud[i]; if (m.r < m.g) m.r += 90 * dt; }
      if (this.mud.length > 8) { this.mud.splice(0, 4); this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, i;
      c.fillStyle = "rgba(191,233,242,0.18)"; c.fillRect(10, this.pt + 30, this.W - 80, this.H - this.pt - this.pb - 50);
      for (i = 0; i < this.mud.length; i++) { var m = this.mud[i]; dot(c, m.x, m.y, m.r, "#7a5230"); for (var k = 0; k < 3; k++) dot(c, m.x + Math.cos(m.b[k]) * m.r, m.y + Math.sin(m.b[k]) * m.r, m.r * 0.35, "#7a5230"); }
      fillR(c, this.wx - 6, this.pt + 30, 12, this.H - this.pt - this.pb - 50, 6, "#2a2a33"); fillR(c, this.wx - 10, this.H - this.pb - 40, 20, 24, 6, "#3a3a46");
      for (i = 0; i < 8; i++) dot(c, 24 + i * 16, this.H - this.pb - 6, 5, i < this.mud.length ? "#7a5230" : "rgba(255,255,255,0.25)");
      if (this.mud[0]) this.ghost(this.mud[0].x, this.mud[0].y, now);
    }
  });
  regD("limpia", "Limpiaparabrisas", "Arrastrá el limpiador de costado para sacar el barro.", "#7a5230", Limpia, "road");

  /* 23. Picada: tocá rapidísimo para que tu auto le gane al otro */
  var Carrera = G("Carrera", { jz: true,
    init: function () { this.rv = 100; this.race(); },
    race: function () { this.mx = 30; this.ox = 30; this.mv = 0; this.wait = 0.4; this.fin = this.W - 110; },
    act: function () { if (this.wait > 0) return; this.mv = Math.min(600, this.mv + 65); this.burst(this.mx - 30, this.cy + 40, "#c9ccd6", 1); },
    step: function (dt) {
      if (this.wait > 0) { this.wait -= dt; return; }
      this.mv *= Math.pow(0.5, dt); this.mx += this.mv * dt; this.ox += this.rv * dt;
      if (this.mx >= this.fin) { this.good(2, this.mx, this.cy, this.mx - this.ox > 80); this.rv = Math.min(260, this.rv + 9); this.race(); this.wait = 0.6; }
      else if (this.ox >= this.fin) { this.hurt(); if (this.state === "play") { this.race(); this.wait = 0.6; } }
    },
    draw: function (now) {
      var c = this.ctx, y1 = this.cy - 60, y2 = this.cy + 40, i;
      fillR(c, 0, y1 - 40, this.W, 180, 0, "#3a3a46"); c.fillStyle = "#fff"; for (i = 0; i < this.W; i += 40) c.fillRect(i, this.cy - 12, 22, 4);
      for (i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#fff" : "#222"; c.fillRect(this.fin + 30, y1 - 40 + i * 22, 12, 22); c.fillStyle = i % 2 ? "#222" : "#fff"; c.fillRect(this.fin + 42, y1 - 40 + i * 22, 12, 22); }
      spCar(c, this.ox - 30, y1 - 20, 64, 36, "#c77dff", 1); spCar(c, this.mx - 30, y2 - 20, 64, 36, "#ff4d6d", 1);
      this.ghost(this.cx - 20, this.cy + 150, now);
    }
  });
  regD("carrera", "Picada", "Tocá rapidísimo para que tu auto rojo llegue primero.", "#ff4d6d", Carrera, "road");

  /* 24. Flipper: tocá del lado donde cae la pelota para pegarle con la paleta */
  var Flipper = G("Flipper", { jz: true,
    init: function () { this.fy = this.H - this.pb - 120; this.kl = 0; this.kr = 0; this.bm = [{ x: this.W * 0.25, y: this.pt + 150, r: 26, f: 0 }, { x: this.W * 0.58, y: this.pt + 130, r: 26, f: 0 }, { x: this.W * 0.42, y: this.pt + 240, r: 22, f: 0 }]; this.serve(); },
    serve: function () { this.b = { x: rnd(80, this.W - 140), y: this.pt + 80, vx: rnd(-120, 120), vy: 0, r: 12 }; },
    act: function (x) {
      var left = x < this.cx - 20, b = this.b; if (left) this.kl = 0.15; else this.kr = 0.15;
      var inL = b.x < this.cx - 20, near = b.y > this.fy - 70 && b.y < this.fy + 26;
      if (near && inL === left) { b.vy = -rnd(980, 1160); b.vx = (left ? 1 : -1) * rnd(90, 260); S.thump(false); this.add(1); }
    },
    step: function (dt) {
      var b = this.b, i; if (this.kl > 0) this.kl -= dt; if (this.kr > 0) this.kr -= dt;
      b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < 24) { b.x = 24; b.vx = Math.abs(b.vx); } if (b.x > this.W - 84) { b.x = this.W - 84; b.vx = -Math.abs(b.vx); } if (b.y < this.pt + 40) { b.y = this.pt + 40; b.vy = Math.abs(b.vy); }
      for (i = 0; i < this.bm.length; i++) { var m = this.bm[i], dx = b.x - m.x, dy = b.y - m.y, d = Math.hypot(dx, dy); if (m.f > 0) m.f -= dt;
        if (d < m.r + b.r) { var nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 2.2 * vn * nx; b.vy -= 2.2 * vn * ny; b.x = m.x + nx * (m.r + b.r); b.y = m.y + ny * (m.r + b.r); m.f = 0.15; this.good(1, m.x, m.y, false); } } }
      if (b.y > this.fy + 60) { this.hurt(); if (this.state === "play") this.serve(); }
    },
    draw: function (now) {
      var c = this.ctx, fy = this.fy, cx = this.cx - 20, i;
      for (i = 0; i < this.bm.length; i++) { var m = this.bm[i]; dot(c, m.x, m.y, m.r + 6, m.f > 0 ? "#fff" : "#ff5fd2"); dot(c, m.x, m.y, m.r - 4, "#ffd23f"); }
      c.save(); c.translate(cx - 110, fy); c.rotate(this.kl > 0 ? -0.5 : 0.35); fillR(c, 0, -9, 90, 18, 9, "#ff4d6d"); c.restore();
      c.save(); c.translate(cx + 110, fy); c.rotate(this.kr > 0 ? 0.5 : -0.35); fillR(c, -90, -9, 90, 18, 9, "#ff4d6d"); c.restore();
      dot(c, this.b.x, this.b.y, this.b.r, "#e6e8ee"); dot(c, this.b.x - 3, this.b.y - 3, 4, "#fff");
      this.ghost(this.b.x < cx ? cx - 70 : cx + 70, fy - 10, now);
    }
  });
  regD("flipper", "Flipper", "Tocá del lado donde está la pelota para pegarle con la paleta.", "#ff5fd2", Flipper, "arcade");

  /* 25. Parrilla: tocá cada chorizo cuando está doradito, antes de que se queme */
  var Parrilla = G("Parrilla", { jz: true,
    init: function () { this.sl = []; var y0 = this.cy - 70; for (var r = 0; r < 3; r++) for (var k = 0; k < 2; k++) this.sl.push({ x: this.W * (k ? 0.62 : 0.26), y: y0 + r * 90, c: -rnd(0.2, 1.4), rate: rnd(0.22, 0.32) }); },
    act: function (x, y) {
      for (var i = 0; i < this.sl.length; i++) { var s = this.sl[i]; if (s.c < 0) continue; if (Math.abs(x - s.x) < 70 && Math.abs(y - s.y) < 36) {
        if (s.c >= 0.5 && s.c <= 0.85) { this.good(1, s.x, s.y, s.c > 0.6 && s.c < 0.76); s.c = -rnd(0.3, 1); s.rate = rnd(0.22, 0.32) * (1 + Math.min(1.2, this.score * 0.03)); } return; } }
    },
    step: function (dt) { for (var i = 0; i < this.sl.length; i++) { var s = this.sl[i]; s.c += s.rate * dt; if (s.c >= 1) { this.burst(s.x, s.y, "#3a2418", 8); s.c = -rnd(0.4, 1); this.hurt(); if (this.state !== "play") return; } } },
    draw: function (now) {
      var c = this.ctx, i, best = null;
      fillR(c, 20, this.cy - 130, this.W - 100, 300, 14, "#2a2a33"); c.fillStyle = "#4a4a58"; for (i = 0; i < 9; i++) c.fillRect(30, this.cy - 115 + i * 32, this.W - 120, 5);
      for (i = 0; i < this.sl.length; i++) { var s = this.sl[i]; if (s.c < 0) continue; var k = s.c, col = k < 0.5 ? "#ff8fa3" : (k < 0.85 ? "#d9822b" : "#5a3418");
        fillR(c, s.x - 52, s.y - 14, 104, 28, 14, col); c.fillStyle = "rgba(0,0,0,0.25)"; for (var j = 0; j < 3; j++) c.fillRect(s.x - 30 + j * 24, s.y - 14, 6, 28);
        if (k >= 0.5 && k <= 0.85 && (!best || k > best.c)) best = s; if (k > 0.85) { c.fillStyle = "rgba(200,200,200,0.5)"; dot(c, s.x + rnd(-20, 20), s.y - 30 - rnd(0, 20), 7, "rgba(200,200,200,0.5)"); } }
      if (best) this.ghost(best.x, best.y, now);
    }
  });
  regD("parrilla", "Parrilla", "Tocá cada chorizo cuando está doradito, antes de que se queme.", "#d9822b", Parrilla, "garden");

  /* 26. Luz roja, luz verde: mantené para caminar, soltá cuando se da vuelta */
  var LuzRoja = G("LuzRoja", { jz: true, ctl: "hold",
    init: function () { this.py = this.H - this.pb - 50; this.st = 0; this.tm = rnd(1.5, 3); this.goal = this.pt + 150; this.sp = 110; this.walkT = 0; this.lim = 12; },
    press: function () {}, release: function () {},
    step: function (dt) {
      this.tm -= dt; if (this.tm <= 0) { this.st = (this.st + 1) % 3; this.tm = this.st === 0 ? rnd(1.2, 2.8) : this.st === 1 ? 0.45 : rnd(1, 2); }
      this.lim -= dt; if (this.lim <= 0) { this.hurt(); if (this.state !== "play") return; this.lim = 12; this.py = this.H - this.pb - 50; }
      if (this.holding) { this.py -= this.sp * dt; this.walkT += dt;
        if (this.st === 2) { this.hurt(); if (this.state !== "play") return; this.py = this.H - this.pb - 50; this.holding = false; }
        else if (this.py <= this.goal) { this.good(3, this.cx - 20, this.goal, true); this.py = this.H - this.pb - 50; this.sp = Math.min(170, this.sp + 8); this.lim = 12; } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, dy = this.pt + 80;
      c.fillStyle = "#fff"; c.fillRect(20, this.goal - 4, this.W - 100, 8); fillR(c, 20, this.H - this.pb - 10, (this.W - 100) * Math.max(0, this.lim / 12), 8, 4, this.lim < 3 ? "#ff4d6d" : "rgba(255,255,255,0.5)");
      var red = this.st === 2, turn = this.st === 1;
      fillR(c, x - 26, dy, 52, 60, 18, "#ff9f1c"); dot(c, x, dy - 14, 28, "#ffcc99");
      if (red || turn) { c.fillStyle = "#3a2418"; c.beginPath(); c.arc(x, dy - 22, 28, PI, TAU); c.fill(); if (red) face(c, x, dy - 10, 24, 1); } else { c.fillStyle = "#3a2418"; c.beginPath(); c.arc(x, dy - 14, 29, 0, TAU); c.fill(); }
      dot(c, x + 70, dy - 10, 14, red ? "#ff4d6d" : (turn ? "#ffd23f" : "#3ddc84"));
      var bob = this.holding ? Math.sin(this.walkT * 18) * 3 : 0; kid(c, x, this.py + bob, "#3ddc84", 13);
      this.ghost(x, this.py + 40, now);
    }
  });
  regD("luzroja", "Luz roja, luz verde", "Mantené apretado para caminar. Soltá cuando se da vuelta.", "#3ddc84", LuzRoja, "desert");

  /* 27. Pez globo: tocá para inflarte justo cuando llega un tiburón */
  var PezGlobo = G("PezGlobo", { jz: true,
    init: function () { this.fx = this.cx - 20; this.fy = this.cy; this.puff = 0; this.cool = 0; this.sh = []; this.sp = 0.8; },
    act: function () { if (this.cool > 0) return; this.puff = 0.45; this.cool = 0.75; sfx(300, 0.1, "sine", 0.08, 2); },
    step: function (dt) {
      if (this.puff > 0) this.puff -= dt; if (this.cool > 0) this.cool -= dt;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1, 1.7) / (1 + Math.min(1.2, this.t * 0.012)); var a = rnd(0, TAU), R = 360; this.sh.push({ x: this.fx + Math.cos(a) * R, y: this.fy + Math.sin(a) * R * 0.8, v: rnd(110, 170) * (1 + Math.min(1, this.t * 0.01)), bounce: 0 }); }
      for (var i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i], dx = this.fx - s.x, dy = this.fy - s.y, d = Math.hypot(dx, dy);
        if (s.bounce > 0) { s.bounce -= dt; s.x -= dx / d * 420 * dt; s.y -= dy / d * 420 * dt; if (s.bounce <= 0) this.sh.splice(i, 1); continue; }
        s.x += dx / d * s.v * dt; s.y += dy / d * s.v * dt; s.a = Math.atan2(dy, dx);
        if (d < (this.puff > 0 ? 80 : 46)) { if (this.puff > 0) { s.bounce = 0.8; this.good(1, s.x, s.y, false); } else { this.sh.splice(i, 1); this.hurt(); if (this.state !== "play") return; } } }
    },
    draw: function (now) {
      var c = this.ctx, i, r = this.puff > 0 ? 54 : 30;
      for (i = 0; i < this.sh.length; i++) { var s = this.sh[i]; c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.fillStyle = "#8a96a8"; c.beginPath(); c.ellipse(0, 0, 40, 16, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-34, 0); c.lineTo(-56, -16); c.lineTo(-56, 16); c.fill(); c.beginPath(); c.moveTo(-4, -14); c.lineTo(8, -30); c.lineTo(14, -14); c.fill(); dot(c, 22, -4, 3, "#222"); c.restore(); }
      if (this.puff > 0) { c.fillStyle = "#e8c35a"; for (i = 0; i < 12; i++) { var a = i * TAU / 12; c.beginPath(); c.moveTo(this.fx + Math.cos(a - 0.12) * r, this.fy + Math.sin(a - 0.12) * r); c.lineTo(this.fx + Math.cos(a) * (r + 14), this.fy + Math.sin(a) * (r + 14)); c.lineTo(this.fx + Math.cos(a + 0.12) * r, this.fy + Math.sin(a + 0.12) * r); c.fill(); } }
      dot(c, this.fx, this.fy, r, "#ffd23f"); face(c, this.fx, this.fy - r * 0.1, r * 0.8, this.puff > 0 ? 2 : 1);
      this.ghost(this.fx, this.fy + 70, now);
    }
  });
  regD("pezglobo", "Pez globo", "Tocá para inflarte justo cuando llega un tiburón.", "#ffd23f", PezGlobo, "sea");

  /* 28. Pararrayos: arrastrá el pararrayos debajo de la nube que va a tirar un rayo */
  var Pararrayos = G("Pararrayos", { jz: true, ctl: "drag",
    init: function () { this.rx = this.cx - 20; this.wn = []; this.bolts = []; this.sp = 0.8; this.gy = this.H - this.pb - 50; },
    drag: function (x) { this.rx = clamp(x, 30, this.W - 90); },
    step: function (dt) {
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / (1 + Math.min(1.4, this.t * 0.015)); this.wn.push({ x: rnd(40, this.W - 100), t: Math.max(0.6, 1.1 - this.t * 0.005) }); }
      for (var i = this.wn.length - 1; i >= 0; i--) { var w = this.wn[i]; w.t -= dt; if (w.t <= 0) { this.wn.splice(i, 1); var ok = Math.abs(w.x - this.rx) < 36; this.bolts.push({ x: w.x, t: 0.25, ok: ok }); if (ok) this.good(1, this.rx, this.gy - 60, Math.abs(w.x - this.rx) < 12); else { this.burst(w.x, this.gy, "#ff9f1c", 8); this.hurt(); if (this.state !== "play") return; } } }
      for (i = this.bolts.length - 1; i >= 0; i--) { this.bolts[i].t -= dt; if (this.bolts[i].t <= 0) this.bolts.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, top = this.pt + 70;
      for (i = 0; i < this.wn.length; i++) { var w = this.wn[i], fl = Math.floor(now / 120) % 2; dot(c, w.x - 30, top, 26, "#5a5f6e"); dot(c, w.x + 10, top - 10, 32, "#5a5f6e"); dot(c, w.x + 40, top + 4, 22, "#5a5f6e");
        c.strokeStyle = fl ? "#ffd23f" : "rgba(255,210,63,0.4)"; c.setLineDash([8, 10]); c.lineWidth = 3; c.beginPath(); c.moveTo(w.x, top + 30); c.lineTo(w.x, this.gy - 40); c.stroke(); c.setLineDash([]); }
      for (i = 0; i < this.bolts.length; i++) { var b = this.bolts[i]; c.strokeStyle = "#ffd23f"; c.lineWidth = 8; c.beginPath(); c.moveTo(b.x, top + 30); var yy = top + 30, xx = b.x; while (yy < this.gy - (b.ok ? 80 : 0)) { yy += 40; xx = b.x + rnd(-16, 16); c.lineTo(xx, yy); } c.stroke(); }
      for (i = 0; i < 4; i++) { var hx = 40 + i * (this.W - 140) / 3; fillR(c, hx - 24, this.gy - 30, 48, 40, 4, "#c8673d"); c.fillStyle = "#8a3a2a"; c.beginPath(); c.moveTo(hx - 30, this.gy - 28); c.lineTo(hx, this.gy - 54); c.lineTo(hx + 30, this.gy - 28); c.fill(); }
      c.fillStyle = "#c9ccd6"; c.fillRect(this.rx - 3, this.gy - 120, 6, 110); dot(c, this.rx, this.gy - 124, 8, "#ffd23f"); fillR(c, this.rx - 20, this.gy - 14, 40, 14, 6, "#7d8494");
      if (this.wn[0]) this.ghost(this.wn[0].x, this.gy - 70, now);
    }
  });
  regD("pararrayos", "Pararrayos", "Arrastrá el pararrayos debajo de la nube que titila.", "#ffd23f", Pararrayos, "storm");

  /* 29. Defendé el jardín: tocá un carril para disparar ahí; que no pasen los zombis */
  var Jardin = G("Jardin", { jz: true,
    init: function () { this.zb = []; this.pe = []; this.sp = 0.6; this.cool = [0, 0, 0]; this.by = this.H - this.pb - 70; },
    lx: function (k) { return 40 + (k + 0.5) * (this.W - 120) / 3; },
    act: function (x) { var k = clamp(Math.floor((x - 40) / ((this.W - 120) / 3)), 0, 2); if (this.cool[0] > 0) return; this.cool[0] = 0.32; this.pe.push({ k: k, y: this.by - 40 }); sfx(600, 0.04, "square", 0.04, 0.6); },
    step: function (dt) {
      var i, j; for (i = 0; i < 3; i++) if (this.cool[i] > 0) this.cool[i] -= dt;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.2) / (1 + Math.min(3, this.t * 0.025)); this.zb.push({ k: ri(0, 3), y: this.pt + 40, v: rnd(40, 60) * (1 + Math.min(1.2, this.t * 0.012)), hp: Math.random() < 0.2 ? 2 : 1 }); }
      for (i = this.pe.length - 1; i >= 0; i--) { var p = this.pe[i]; p.y -= 600 * dt; if (p.y < this.pt) { this.pe.splice(i, 1); continue; }
        for (j = 0; j < this.zb.length; j++) { var z = this.zb[j]; if (z.k === p.k && Math.abs(z.y - p.y) < 30) { this.pe.splice(i, 1); z.hp--; this.burst(this.lx(z.k), z.y, "#7ed957", 4); if (z.hp <= 0) { this.zb.splice(j, 1); this.good(1, this.lx(z.k), z.y, false); } break; } } }
      for (i = this.zb.length - 1; i >= 0; i--) { this.zb[i].y += this.zb[i].v * dt; if (this.zb[i].y > this.by - 30) { this.zb.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      for (i = 0; i < 3; i++) { c.fillStyle = i % 2 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.08)"; c.fillRect(40 + i * (this.W - 120) / 3, this.pt + 30, (this.W - 120) / 3, this.by - this.pt); }
      for (i = 0; i < this.zb.length; i++) { var z = this.zb[i], x = this.lx(z.k), wob = Math.sin(now / 150 + i) * 3; fillR(c, x - 16, z.y - 4 + wob, 32, 36, 8, "#5a6e8a"); dot(c, x, z.y - 18 + wob, 18, "#8fd16a"); dot(c, x - 6, z.y - 20 + wob, 5, "#fff"); dot(c, x + 7, z.y - 21 + wob, 4, "#fff"); c.fillStyle = "#3a2418"; c.fillRect(x - 7, z.y - 10 + wob, 14, 3); if (z.hp > 1) fillR(c, x - 18, z.y - 40 + wob, 36, 10, 4, "#c9ccd6"); }
      for (i = 0; i < this.pe.length; i++) dot(c, this.lx(this.pe[i].k), this.pe[i].y, 8, "#7ed957");
      for (i = 0; i < 3; i++) { var px = this.lx(i); c.fillStyle = "#2fb36b"; c.fillRect(px - 3, this.by, 6, 40); dot(c, px, this.by - 8, 20, "#3ddc84"); fillR(c, px - 6, this.by - 34, 12, 20, 5, "#2fb36b"); dot(c, px - 6, this.by - 10, 4, "#222"); dot(c, px + 6, this.by - 10, 4, "#222"); }
      var z0 = this.zb[0]; if (z0) this.ghost(this.lx(z0.k), this.by - 80, now);
    }
  });
  regD("jardin", "Defendé el jardín", "Tocá el carril donde viene un zombi para dispararle.", "#7ed957", Jardin, "garden");

  /* 30. Equilibrista: tocá del lado contrario a donde se cae */
  var Equilibrista = G("Equilibrista", { jz: true,
    init: function () { this.a = 0.05; this.av = 0; this.gust = 0; this.dist = 0; },
    act: function (x) { this.av += (x < this.cx - 20 ? -1 : 1) * 1.1; sfx(380, 0.04, "triangle", 0.04, 1.2); },
    step: function (dt) {
      this.gust -= dt; if (this.gust <= 0) { this.gust = rnd(0.8, 1.8); this.av += rnd(-0.6, 0.6) * (1 + Math.min(1.5, this.t * 0.02)); }
      this.av += this.a * (2.4 + Math.min(2, this.t * 0.02)) * dt; this.av *= Math.pow(0.6, dt); this.a += this.av * dt;
      this.dist += dt; if (this.dist >= 1) { this.dist -= 1; this.add(1); }
      if (Math.abs(this.a) > 1.05) { this.hurt(); if (this.state === "play") { this.a = 0.05 * (Math.random() < 0.5 ? -1 : 1); this.av = 0; } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, ry = this.cy + 80;
      c.strokeStyle = "#e8d3a8"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, ry); c.lineTo(this.W, ry); c.stroke();
      c.save(); c.translate(x, ry); c.rotate(this.a);
      c.fillStyle = "#3a3a46"; c.fillRect(-10, -50, 6, 50); c.fillRect(4, -50, 6, 50); fillR(c, -18, -110, 36, 64, 12, "#c77dff"); dot(c, 0, -128, 18, "#ffcc99"); face(c, 0, -128, 18, Math.abs(this.a) > 0.6 ? 2 : 1);
      c.strokeStyle = "#c8873d"; c.lineWidth = 5; c.beginPath(); c.moveTo(-110, -90); c.lineTo(110, -90); c.stroke(); dot(c, -112, -90, 10, "#ff4d6d"); dot(c, 112, -90, 10, "#ff4d6d");
      c.restore();
      this.ghost(this.a > 0 ? x - 90 : x + 90, ry + 70, now);
    }
  });
  regD("equilibrista", "Equilibrista", "Tocá del lado contrario a donde se está cayendo.", "#c77dff", Equilibrista, "circus");
