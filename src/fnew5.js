  /* ---------- 100 juegos nuevos, tanda 3 (primera mitad) ---------- */
  function rockN(c, x, y, r) { dot(c, x, y, r, "#8a8f9c"); dot(c, x - r * 0.3, y - r * 0.2, r * 0.25, "#6c7180"); dot(c, x + r * 0.35, y + r * 0.25, r * 0.18, "#6c7180"); }

  /* 41. Cortapasto: arrastrá la cortadora por el pasto alto, esquivá las piedras */
  var Cortapasto = G("Cortapasto", { jz: true, ctl: "drag",
    init: function () { this.mx = this.cx - 20; this.tx = this.mx; this.my = this.H - this.pb - 120; this.ob = []; this.sp = 0.2; this.off = 0; },
    drag: function (x) { this.tx = clamp(x, 40, this.W - 100); },
    step: function (dt) {
      var v = 170 * (1 + Math.min(1.3, this.t * 0.013)), d = this.tx - this.mx, m = 700 * dt; this.mx += clamp(d, -m, m); this.off += v * dt;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.25, 0.5) * 170 / v; this.ob.push({ x: rnd(40, this.W - 100), y: this.pt - 20, rock: Math.random() < 0.28 }); }
      for (var i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i]; o.y += v * dt;
        if (!o.done && Math.abs(o.y - this.my) < 20 && Math.abs(o.x - this.mx) < (o.rock ? 34 : 42)) { o.done = 1; if (o.rock) { this.burst(o.x, o.y, "#8a8f9c", 8); this.hurt(); if (this.state !== "play") return; } else { this.good(1, o.x, o.y, Math.abs(o.x - this.mx) < 10); this.burst(o.x, o.y, "#5fd36b", 5); } }
        if (o.y > this.H + 30) this.ob.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, k;
      for (i = -1; i < this.H / 60 + 1; i++) { c.fillStyle = i % 2 ? "rgba(0,0,0,0.08)" : "rgba(255,255,255,0.05)"; c.fillRect(0, i * 60 + (this.off % 120) - 60, this.W, 60); }
      c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(this.mx - 34, this.my, 68, this.H);
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i]; if (o.done && !o.rock) continue; if (o.rock) rockN(c, o.x, o.y, 20); else { c.fillStyle = "#2fb36b"; for (k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(o.x + k * 8 - 5, o.y + 10); c.lineTo(o.x + k * 9, o.y - 24 - (k % 2 ? 0 : 8)); c.lineTo(o.x + k * 8 + 5, o.y + 10); c.fill(); } } }
      var x = this.mx, y = this.my; c.fillStyle = "#3a3a46"; c.fillRect(x - 3, y + 20, 6, 60); fillR(c, x - 26, y + 74, 52, 10, 5, "#3a3a46");
      fillR(c, x - 34, y - 22, 68, 46, 12, "#ff4d6d"); fillR(c, x - 20, y - 14, 40, 18, 6, "#c9ccd6"); dot(c, x - 30, y + 22, 10, "#2a2a33"); dot(c, x + 30, y + 22, 10, "#2a2a33"); dot(c, x - 30, y - 20, 9, "#2a2a33"); dot(c, x + 30, y - 20, 9, "#2a2a33");
      var g = null; for (i = 0; i < this.ob.length; i++) { var q = this.ob[i]; if (!q.rock && !q.done && q.y < this.my && (!g || q.y > g.y)) g = q; } if (g) this.ghost(g.x, this.my + 50, now);
    }
  });
  regD("cortapasto", "Cortapasto", "Arrastrá la cortadora por el pasto alto. Esquivá las piedras.", "#5fd36b", Cortapasto, "garden");

  /* 42. Plástico de burbujas: reventá todas las burbujas antes de que se acabe el tiempo */
  var Plastico = G("Plastico", { jz: true,
    init: function () { this.lv = 0; this.sheet(); },
    sheet: function () { this.bb = []; var cols = 4, rows = 5, w = this.W - 100, r = Math.min(30, w / cols / 2 - 6), top = this.cy - rows * (r * 2 + 10) / 2 + 20; for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) this.bb.push({ x: 50 + (i + 0.5 + (j % 2 ? 0.25 : -0.25)) * w / cols, y: top + j * (r * 2 + 10), r: r, p: 0 }); this.T = Math.max(4, 7 - this.lv * 0.3); this.tl = this.T; },
    act: function (x, y) {
      for (var i = 0; i < this.bb.length; i++) { var b = this.bb[i]; if (!b.p && Math.hypot(x - b.x, y - b.y) < b.r + 8) { b.p = 1; this.add(1); sfx(900 + rnd(-200, 300), 0.03, "square", 0.06, 0.4); this.burst(b.x, b.y, "#e8f6ff", 3); vib(10);
        if (this.bb.every(function (q) { return q.p; })) { this.good(3, this.cx - 20, this.cy, this.tl > this.T * 0.4); this.lv++; this.sheet(); } return; } }
    },
    step: function (dt) { this.tl -= dt; if (this.tl <= 0) { this.hurt(); if (this.state === "play") this.sheet(); } },
    draw: function (now) {
      var c = this.ctx, i, x0 = 30, y0 = this.bb[0].y - this.bb[0].r - 20, y1 = this.bb[this.bb.length - 1].y + this.bb[0].r + 20;
      fillR(c, x0, y0, this.W - 120, y1 - y0, 16, "rgba(232,246,255,0.18)");
      for (i = 0; i < this.bb.length; i++) { var b = this.bb[i]; if (b.p) { c.strokeStyle = "rgba(232,246,255,0.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x - b.r * 0.6, b.y); c.lineTo(b.x - b.r * 0.2, b.y - 5); c.lineTo(b.x + b.r * 0.2, b.y + 4); c.lineTo(b.x + b.r * 0.6, b.y - 2); c.stroke(); } else { dot(c, b.x, b.y, b.r, "rgba(232,246,255,0.55)"); dot(c, b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.25, "rgba(255,255,255,0.85)"); } }
      var k = Math.max(0, this.tl / this.T); fillR(c, x0, y1 + 16, (this.W - 120) * k, 12, 6, k < 0.3 ? "#ff4d6d" : "#ffd23f");
      for (i = 0; i < this.bb.length; i++) if (!this.bb[i].p) { this.ghost(this.bb[i].x, this.bb[i].y + 20, now); break; }
    }
  });
  regD("plastico", "Plástico de burbujas", "Reventá todas las burbujas antes de que se acabe la barra.", "#e8f6ff", Plastico, "table");

  /* 43. Minigolf: tocá para pegarle cuando las aspas del molino dejan pasar */
  var Minigolf = G("Minigolf", { jz: true,
    init: function () { this.hy = this.pt + 110; this.wy = this.cy - 20; this.ang = 0; this.w = 1.4; this.newBall(); },
    newBall: function () { this.by = this.H - this.pb - 90; this.bv = 0; this.back = 0; this.inH = 0; },
    blocked: function () { for (var k = 0; k < 4; k++) { var a = (this.ang + k * PI / 2) % TAU; if (a < 0) a += TAU; if (Math.abs(a - PI / 2) < 0.42) return true; } return false; },
    act: function () { if (this.bv || this.back || this.inH) return; this.bv = -560; S.thump(false); },
    step: function (dt) {
      this.ang += this.w * dt;
      if (this.inH > 0) { this.inH -= dt; if (this.inH <= 0) { this.w = Math.min(4, this.w + 0.15) * (Math.random() < 0.3 ? -1 : 1); if (Math.abs(this.w) < 1.4) this.w = 1.4; this.newBall(); } return; }
      if (this.back > 0) { this.back -= dt; this.by += 400 * dt; if (this.back <= 0) this.newBall(); return; }
      if (!this.bv) return; var py = this.by; this.by += this.bv * dt;
      if (py > this.wy + 30 && this.by <= this.wy + 30 && this.blocked()) { this.bv = 0; this.back = 0.5; this.burst(this.cx - 20, this.wy + 30, "#fff", 5); this.hurt(); return; }
      if (this.by <= this.hy) { this.bv = 0; this.by = this.hy; this.inH = 0.5; this.good(1, this.cx - 20, this.hy, false); }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, wy = this.wy, i;
      fillR(c, x - 80, this.pt + 50, 160, this.H - this.pt - this.pb - 80, 30, "#3ddc84"); c.strokeStyle = "#2fb36b"; c.lineWidth = 8; c.strokeRect(x - 84, this.pt + 46, 168, this.H - this.pt - this.pb - 72);
      dot(c, x, this.hy, 16, "#17121f"); c.fillStyle = "#fff"; c.fillRect(x + 10, this.hy - 60, 4, 60); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(x + 14, this.hy - 60); c.lineTo(x + 40, this.hy - 50); c.lineTo(x + 14, this.hy - 40); c.fill();
      fillR(c, x - 50, wy - 30, 100, 64, 6, "#c8673d"); c.fillStyle = "#8a3a2a"; c.beginPath(); c.moveTo(x - 60, wy - 28); c.lineTo(x, wy - 80); c.lineTo(x + 60, wy - 28); c.fill(); fillR(c, x - 20, wy + 4, 40, 30, 4, "#2a2a33");
      var hx = x, hy = wy - 36; for (i = 0; i < 4; i++) { var a = this.ang + i * PI / 2; c.save(); c.translate(hx, hy); c.rotate(a); fillR(c, 6, -9, 70, 18, 4, "#f4f4f8"); c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(20, -9, 4, 18); c.fillRect(44, -9, 4, 18); c.restore(); } dot(c, hx, hy, 8, "#ffd23f");
      if (!this.inH) dot(c, x, this.by, 11, "#fff");
      if (!this.bv && !this.back && !this.inH) this.ghost(x, this.by + 40, now);
    }
  });
  regD("minigolf", "Minigolf", "Tocá para pegarle cuando las aspas del molino dejan pasar.", "#3ddc84", Minigolf, "golf");

  /* 44. Aro: tocá para tirar la pelota cuando el aro va a pasar arriba */
  var Aro = G("Aro", { jz: true,
    init: function () { this.ay = this.pt + 140; this.ax = this.cx - 20; this.av = 120; this.dir = 1; this.newBall(); },
    newBall: function () { this.bx = rnd(70, this.W - 130); this.by = this.H - this.pb - 90; this.bv = 0; this.res = 0; },
    act: function () { if (this.bv || this.res) return; this.bv = -950; sfx(300, 0.06, "triangle", 0.05, 1.8); },
    step: function (dt) {
      var sp = this.av * (1 + Math.min(1.4, this.score * 0.04)); this.ax += sp * this.dir * dt;
      if (this.ax > this.W - 120) { this.ax = this.W - 120; this.dir = -1; } if (this.ax < 60) { this.ax = 60; this.dir = 1; }
      if (this.res) { this.res -= dt; this.by += this.bv * dt; this.bv += 1200 * dt; if (this.res <= 0) this.newBall(); return; }
      if (!this.bv) return; var py = this.by; this.by += this.bv * dt;
      if (py > this.ay && this.by <= this.ay) { var d = Math.abs(this.bx - this.ax); if (d < 30) { this.good(d < 10 ? 2 : 1, this.ax, this.ay, d < 10); this.bv = 120; this.res = 0.5; } else { this.bv = -300; this.res = 0.6; this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, ax = this.ax, ay = this.ay;
      fillR(c, ax - 50, ay - 90, 100, 70, 6, "#f4f4f8"); c.strokeStyle = "#ff4d6d"; c.lineWidth = 3; c.strokeRect(ax - 22, ay - 60, 44, 32);
      var behind = this.by < ay - 2 && this.res; if (behind) dot(c, this.bx, this.by, 18, "#ff9f1c");
      c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2; for (var i = 0; i < 5; i++) { c.beginPath(); c.moveTo(ax - 30 + i * 15, ay); c.lineTo(ax - 22 + i * 11, ay + 34); c.stroke(); }
      c.strokeStyle = "#ff4d6d"; c.lineWidth = 6; c.beginPath(); c.ellipse(ax, ay, 32, 8, 0, 0, TAU); c.stroke();
      if (!behind) { dot(c, this.bx, this.by, 18, "#ff9f1c"); c.strokeStyle = "#7a3a12"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.bx - 18, this.by); c.lineTo(this.bx + 18, this.by); c.moveTo(this.bx, this.by - 18); c.lineTo(this.bx, this.by + 18); c.stroke(); }
      if (!this.bv && !this.res) { c.setLineDash([6, 10]); c.strokeStyle = "rgba(255,255,255,0.3)"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.bx, this.by - 24); c.lineTo(this.bx, ay + 10); c.stroke(); c.setLineDash([]); this.ghost(this.bx, this.by + 40, now); }
    }
  });
  regD("aro", "Aro", "Tocá para tirar cuando el aro va a pasar justo arriba.", "#ff9f1c", Aro, "court");

  /* 45. Faro: mantené para girar la luz y alumbrar los barcos */
  var Faro = G("Faro", { jz: true, ctl: "hold",
    init: function () { this.fx = this.cx - 20; this.fy = this.cy + 10; this.a = -PI / 2; this.sh = []; this.sp = 0.5; },
    press: function () {}, release: function () {},
    step: function (dt) {
      if (this.holding) this.a += 2.8 * dt;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.4, 2.2) / (1 + Math.min(1.5, this.t * 0.015)); var b = rnd(0, TAU); this.sh.push({ b: b, r: 300, v: rnd(30, 45) * (1 + Math.min(1, this.t * 0.01)), lit: 0, out: 0 }); }
      for (var i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i];
        if (s.out) { s.r += 160 * dt; if (s.r > 420) this.sh.splice(i, 1); continue; }
        s.r -= s.v * dt; var d = Math.atan2(Math.sin(s.b - this.a), Math.cos(s.b - this.a));
        if (Math.abs(d) < 0.32) { s.lit += dt; if (s.lit > 0.45) { s.out = 1; this.good(1, this.fx + Math.cos(s.b) * s.r, this.fy + Math.sin(s.b) * s.r * 0.8, false); } } else s.lit = Math.max(0, s.lit - dt);
        if (s.r < 80) { this.burst(this.fx + Math.cos(s.b) * 80, this.fy + Math.sin(s.b) * 64, "#c8873d", 8); this.sh.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, fx = this.fx, fy = this.fy, i;
      c.fillStyle = "rgba(255,226,120,0.22)"; c.beginPath(); c.moveTo(fx, fy - 70); c.arc(fx, fy - 70, 420, this.a - 0.3, this.a + 0.3); c.closePath(); c.fill();
      c.fillStyle = "#c8a46a"; c.beginPath(); c.ellipse(fx, fy + 10, 80, 50, 0, 0, TAU); c.fill(); for (i = 0; i < 7; i++) rockN(c, fx + Math.cos(i) * 78, fy + 10 + Math.sin(i) * 48, 12);
      fillR(c, fx - 18, fy - 70, 36, 80, 4, "#f4f4f8"); c.fillStyle = "#ff4d6d"; c.fillRect(fx - 18, fy - 50, 36, 14); c.fillRect(fx - 18, fy - 20, 36, 14); fillR(c, fx - 14, fy - 92, 28, 24, 4, "#ffd23f"); c.fillStyle = "#3a3a46"; c.beginPath(); c.moveTo(fx - 18, fy - 92); c.lineTo(fx, fy - 108); c.lineTo(fx + 18, fy - 92); c.fill();
      for (i = 0; i < this.sh.length; i++) { var s = this.sh[i], x = fx + Math.cos(s.b) * s.r, y = fy + Math.sin(s.b) * s.r * 0.8, dir = s.out ? 1 : -1; c.save(); c.translate(x, y); c.rotate(s.b + (s.out ? 0 : PI)); fillR(c, -22, -10, 44, 20, 8, s.lit > 0 ? "#ffd23f" : "#e6e8ee"); c.fillStyle = "#c8673d"; c.fillRect(-8, -16, 6, 12); c.restore(); }
      this.ghost(fx + 60, fy + 120, now);
    }
  });
  regD("faro", "Faro", "Mantené apretado para girar la luz. Alumbrá los barcos antes de que choquen.", "#ffd23f", Faro, "sea");

  /* 46. Sapito en el agua: tocá cada vez que la piedra toca el agua */
  var Patito = G("Patito", { jz: true,
    init: function () { this.wy = this.cy + 60; this.stone(); },
    stone: function () { this.x = 30; this.y = this.wy - 120; this.vx = 150 * (1 + Math.min(0.8, this.score * 0.02)); this.vy = -100; this.touch = 0; this.sink = 0; this.sk = 0; this.rip = []; },
    act: function () {
      if (this.sink) return;
      if (this.touch > 0) { this.touch = 0; this.sk++; this.vy = -Math.max(220, 420 - this.sk * 25); this.good(1, this.x, this.wy - 20, false); }
      else { this.sink = 0.8; this.hurt(); }
    },
    step: function (dt) {
      var i; for (i = this.rip.length - 1; i >= 0; i--) { this.rip[i].t += dt; if (this.rip[i].t > 0.8) this.rip.splice(i, 1); }
      if (this.sink) { this.sink -= dt; this.y += 60 * dt; if (this.sink <= 0 && this.state === "play") this.stone(); return; }
      if (this.touch > 0) { this.touch -= dt; this.x += this.vx * 0.3 * dt; if (this.touch <= 0) { this.sink = 0.8; this.hurt(); } return; }
      this.vy += 900 * dt; this.x += this.vx * dt; this.y += this.vy * dt;
      if (this.y >= this.wy) { this.y = this.wy; this.touch = Math.max(0.16, 0.26 - this.score * 0.003); this.rip.push({ x: this.x, t: 0 }); sfx(500, 0.03, "sine", 0.05, 0.7); }
      if (this.x > this.W - 80) { this.good(3, this.x, this.wy - 40, true); this.stone(); }
    },
    draw: function (now) {
      var c = this.ctx, i;
      c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(0, this.wy + 6, this.W, 3);
      for (i = 0; i < this.rip.length; i++) { var r = this.rip[i]; c.strokeStyle = "rgba(255,255,255," + (0.7 - r.t) + ")"; c.lineWidth = 3; c.beginPath(); c.ellipse(r.x, this.wy + 8, 10 + r.t * 60, 3 + r.t * 14, 0, 0, TAU); c.stroke(); }
      c.globalAlpha = this.sink ? Math.max(0, this.sink) : 1; c.fillStyle = "#8a8f9c"; c.beginPath(); c.ellipse(this.x, this.y, 16, 7, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
      if (this.touch > 0) { c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.beginPath(); c.arc(this.x, this.y, 26, 0, TAU); c.stroke(); }
      for (i = 0; i < 3; i++) dot(c, 30 + i * 40, this.wy - 160, 4, "rgba(255,255,255,0.1)");
      if (!this.sink) this.ghost(this.cx - 20, this.wy + 100, now);
    }
  });
  regD("patito", "Sapito en el agua", "Tocá justo cada vez que la piedra toca el agua.", "#8a8f9c", Patito, "sea");

  /* 47. Paracaídas: tocá para abrirlo lo más abajo que te animes */
  var Paracaidas = G("Paracaidas", { jz: true,
    init: function () { this.gy = this.H - this.pb - 60; this.jump(); },
    jump: function () { this.x = rnd(80, this.W - 140); this.y = this.pt + 30; this.v = 60; this.open = 0; this.land = 0; this.oy = null; this.g = 520 * (1 + Math.min(0.8, this.score * 0.015)); },
    act: function () { if (this.open || this.land) return; this.open = 1; this.oy = this.y; sfx(220, 0.15, "triangle", 0.06, 1.6); },
    step: function (dt) {
      if (this.land > 0) { this.land -= dt; if (this.land <= 0 && this.state === "play") this.jump(); return; }
      if (this.open) this.v = Math.max(70, this.v - 2600 * dt); else this.v += this.g * dt;
      this.y += this.v * dt;
      if (this.y >= this.gy - 30) { this.y = this.gy - 30; this.land = 0.7;
        if (this.v > 160) { this.burst(this.x, this.gy - 10, "#c8873d", 10); this.hurt(); }
        else { var h = this.oy != null ? this.gy - this.oy : 0, z = this.zoneOf(this.oy); if (z) this.good(z, this.x, this.gy - 80, z >= 3); else sfx(200, 0.1, "sine", 0.04, 0.8); } this.oy = null; }
    },
    zoneOf: function (y) { if (y == null) return 0; var d = this.gy - 30 - y; return d < 70 ? 3 : d < 150 ? 2 : d < 250 ? 1 : 0; },
    draw: function (now) {
      var c = this.ctx, gy = this.gy, x = this.x, y = this.y;
      c.fillStyle = "rgba(255,77,109,0.22)"; c.fillRect(0, gy - 100, this.W, 70); c.fillStyle = "rgba(255,210,63,0.16)"; c.fillRect(0, gy - 180, this.W, 80); c.fillStyle = "rgba(61,220,132,0.12)"; c.fillRect(0, gy - 280, this.W, 100);
      c.fillStyle = "#2fb36b"; c.fillRect(0, gy, this.W, 60); fillR(c, x - 30, gy - 4, 60, 8, 4, "#ffd23f");
      if (this.open || (this.land && this.v <= 160)) { c.fillStyle = "#ff4d6d"; c.beginPath(); c.arc(x, y - 70, 50, PI, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(x, y - 70, 50, PI + 1.2, TAU - 1.2); c.lineTo(x, y - 70); c.fill(); c.strokeStyle = "#e6e8ee"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 48, y - 70); c.lineTo(x, y - 14); c.lineTo(x + 48, y - 70); c.stroke(); }
      kid(c, x, y, "#4dc3ff", 12);
      if (!this.open && !this.land) this.ghost(x + 50, y + 40, now);
    }
  });
  regD("paracaidas", "Paracaídas", "Tocá para abrir el paracaídas lo más abajo que te animes.", "#ff4d6d", Paracaidas, "sky");

  /* 48. Candado: tocá cuando la aguja pasa por el punto */
  var Candado = G("Candado", { jz: true,
    init: function () { this.R = 100; this.na = -PI / 2; this.dir = 1; this.w = 2.2; this.left = 8; this.newDot(); },
    newDot: function () { this.da = this.na + this.dir * rnd(0.9, 2.6); this.passed = 0; },
    act: function () {
      var d = Math.atan2(Math.sin(this.da - this.na), Math.cos(this.da - this.na));
      if (Math.abs(d) < 0.24) { this.left--; this.good(1, this.cx - 20 + Math.cos(this.da) * this.R, this.cy + Math.sin(this.da) * this.R, Math.abs(d) < 0.08); this.dir *= -1;
        if (this.left <= 0) { this.good(3, this.cx - 20, this.cy - 150, true); this.w = Math.min(4.5, this.w + 0.3); this.left = 8 + Math.floor(this.score / 30); this.open = 0.6; } this.newDot(); }
      else { this.hurt(); this.newDot(); }
    },
    step: function (dt) {
      if (this.open > 0) { this.open -= dt; return; }
      this.na += this.dir * this.w * dt; var d = Math.atan2(Math.sin(this.da - this.na), Math.cos(this.da - this.na));
      if (d * this.dir < -0.28) { this.hurt(); if (this.state === "play") this.newDot(); }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, y = this.cy, R = this.R, i, up = this.open > 0 ? 30 : 0;
      c.strokeStyle = "#c9ccd6"; c.lineWidth = 22; c.beginPath(); c.arc(x, y - R - 10 - up, 70, PI, TAU); c.moveTo(x - 70, y - R - 10 - up); c.lineTo(x - 70, y - R + 30 - up); c.moveTo(x + 70, y - R - 10); c.lineTo(x + 70, y - R + 30); c.stroke();
      dot(c, x, y, R + 34, "#ff9f1c"); dot(c, x, y, R + 12, "#3a2418"); dot(c, x, y, R - 12, "#ff9f1c");
      var dx = x + Math.cos(this.da) * R, dy = y + Math.sin(this.da) * R; dot(c, dx, dy, 13, "#ffd23f");
      c.save(); c.translate(x, y); c.rotate(this.na); fillR(c, R - 18, -5, 36, 10, 5, "#ff4d6d"); c.restore();
      for (i = 0; i < this.left; i++) dot(c, x - (this.left - 1) * 9 + i * 18, y, 5, "#3a2418");
      this.ghost(x, y + R + 80, now);
    }
  });
  regD("candado", "Candado", "Tocá justo cuando la aguja pasa por el punto amarillo.", "#ff9f1c", Candado, "workshop");

  /* 49. Cuchillo: tocá para cortar la verdura, nunca la mano */
  var Cuchillo = G("Cuchillo", { jz: true,
    init: function () { this.kx = this.cx - 20; this.by = this.cy + 40; this.it = []; this.sp = 0.2; this.ch = 0; },
    act: function () { if (this.ch > 0) return; this.ch = 0.14; var hit = false;
      for (var i = 0; i < this.it.length; i++) { var o = this.it[i]; if (this.kx > o.x - o.w / 2 && this.kx < o.x + o.w / 2) { hit = true; if (o.hand) { o.hit = 1; this.hurt(); return; } o.cuts.push(this.kx - o.x); o.cut = 1; this.good(1, this.kx, this.by - 30, false); this.burst(this.kx, this.by, o.col, 3); } }
      if (!hit) sfx(1200, 0.02, "square", 0.03, 0.8); },
    step: function (dt) {
      if (this.ch > 0) this.ch -= dt; var v = 140 * (1 + Math.min(1.4, this.t * 0.014));
      this.sp -= dt; if (this.sp <= 0) { var hand = Math.random() < 0.22 && this.t > 3; var w = hand ? 90 : rnd(110, 170); this.sp = (w + rnd(40, 90)) / v; this.it.push({ x: this.W + w / 2, w: w, hand: hand, cuts: [], cut: 0, col: ["#ff9f1c", "#3ddc84", "#ff4d6d"][ri(0, 3)] }); }
      for (var i = this.it.length - 1; i >= 0; i--) { var o = this.it[i]; o.x -= v * dt; if (o.x < -o.w / 2 - 10) { this.it.splice(i, 1); if (!o.hand && !o.cut) { this.hurt(); if (this.state !== "play") return; } } }
    },
    draw: function (now) {
      var c = this.ctx, by = this.by, i, k;
      fillR(c, 10, by - 70, this.W - 80, 140, 18, "#c8873d"); c.fillStyle = "rgba(0,0,0,0.08)"; for (i = 0; i < 6; i++) c.fillRect(10, by - 60 + i * 22, this.W - 80, 3);
      for (i = 0; i < this.it.length; i++) { var o = this.it[i];
        if (o.hand) { fillR(c, o.x - o.w / 2, by - 22, o.w, 44, 20, o.hit ? "#ff8fa3" : "#ffcc99"); for (k = 0; k < 4; k++) fillR(c, o.x - o.w / 2 - 30, by - 22 + k * 11, 40, 10, 5, "#ffcc99"); fillR(c, o.x + o.w / 2 - 10, by - 30, 40, 60, 10, "#4dc3ff"); }
        else { fillR(c, o.x - o.w / 2, by - 18, o.w, 36, 18, o.col); c.fillStyle = "#2fb36b"; c.beginPath(); c.moveTo(o.x + o.w / 2 - 6, by); c.lineTo(o.x + o.w / 2 + 26, by - 16); c.lineTo(o.x + o.w / 2 + 26, by + 16); c.fill(); c.fillStyle = "#c8873d"; for (k = 0; k < o.cuts.length; k++) c.fillRect(o.x + o.cuts[k] - 2, by - 20, 4, 40); } }
      var ky = this.ch > 0 ? by - 30 : by - 110; c.fillStyle = "#c9ccd6"; c.beginPath(); c.moveTo(this.kx - 4, ky - 20); c.lineTo(this.kx + 4, ky - 20); c.lineTo(this.kx + 4, ky + 50); c.lineTo(this.kx - 14, ky + 30); c.fill(); fillR(c, this.kx - 6, ky - 70, 12, 52, 5, "#2a2a33");
      this.ghost(this.kx + 50, by + 110, now);
    }
  });
  regD("cuchillo", "Cuchillo", "Tocá para cortar la verdura cuando pasa. Nunca la mano.", "#ff9f1c", Cuchillo, "kitchen");

  /* 50. Oso pescador: tocá para que el oso muerda cuando salta el salmón */
  var Oso = G("Oso", { jz: true,
    init: function () { this.bx = this.W * 0.3; this.by = this.cy - 10; this.wy = this.cy + 60; this.fs = []; this.sp = 0.8; this.bite = 0; this.cd = 0; },
    act: function () { if (this.cd > 0) return; this.bite = 0.13; this.cd = 0.42; sfx(180, 0.06, "square", 0.04, 0.7); },
    step: function (dt) {
      if (this.bite > 0) this.bite -= dt; if (this.cd > 0) this.cd -= dt; var sp = 1 + Math.min(1.2, this.t * 0.012);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1, 1.8) / sp; var T = rnd(0.9, 1.2) / Math.sqrt(sp), x0 = this.W - 60, xm = this.bx + 34, ym = this.by + 6, gg = 900; var tm = T * 0.5, vx = (xm - x0) / tm, vy = (ym - this.wy - 0.5 * gg * tm * tm) / tm; this.fs.push({ x: x0, y: this.wy, vx: vx, vy: vy, a: 0 }); }
      for (var i = this.fs.length - 1; i >= 0; i--) { var f = this.fs[i]; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a = Math.atan2(f.vy, f.vx);
        if (this.bite > 0 && Math.hypot(f.x - this.bx - 34, f.y - this.by - 6) < 42) { this.fs.splice(i, 1); this.good(1, this.bx + 30, this.by - 30, false); this.bite = 0; continue; }
        if (f.y > this.wy + 10 && f.vy > 0) { this.fs.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, bx = this.bx, by = this.by, i;
      c.fillStyle = "rgba(255,255,255,0.15)"; for (i = 0; i < 8; i++) { var M = this.W + 60; c.fillRect((((i * 70 - now / 8) % M) + M) % M - 30, this.wy + 14 + (i % 3) * 18, 30, 3); }
      rockN(c, bx - 10, this.wy + 10, 50);
      fillR(c, bx - 40, by + 10, 70, 70, 26, "#8a5a33"); dot(c, bx + 10, by, 32, "#8a5a33"); dot(c, bx - 10, by - 28, 10, "#8a5a33"); dot(c, bx + 26, by - 28, 10, "#8a5a33");
      var open = this.bite > 0; fillR(c, bx + 20, by - 4 - (open ? 8 : 0), 36, 16, 8, "#c89a6a"); if (open) fillR(c, bx + 20, by + 10, 36, 14, 7, "#c89a6a"); dot(c, bx + 52, by - 2 - (open ? 8 : 0), 5, "#222"); dot(c, bx + 18, by - 12, 4, "#222");
      for (i = 0; i < this.fs.length; i++) { var f = this.fs[i]; c.save(); c.translate(f.x, f.y); c.rotate(f.a + PI); c.fillStyle = "#ff8fa3"; c.beginPath(); c.ellipse(0, 0, 24, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(20, 0); c.lineTo(36, -10); c.lineTo(36, 10); c.fill(); dot(c, -14, -3, 2.5, "#222"); c.restore(); }
      this.ghost(bx + 40, by + 110, now);
    }
  });
  regD("oso", "Oso pescador", "Tocá para que el oso muerda cuando el salmón le pasa por la boca.", "#ff8fa3", Oso, "forest");
