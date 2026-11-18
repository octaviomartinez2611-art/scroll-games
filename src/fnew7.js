  /* ---------- 100 juegos nuevos, tanda 4 (primera mitad) ---------- */
  function bar1(c, g, v, col) { fillR(c, 30, g.H - g.pb - 40, (g.W - 120) * Math.max(0, Math.min(1, v)), 12, 6, v < 0.3 ? "#ff4d6d" : col); }

  /* 61. Bola demoledora: tocá para soltar la bola y tirar el edificio */
  var Demoledora = G("Demoledora", { jz: true, noRamp: true,
    init: function () { this.px = 60; this.py = this.pt + 40; this.gy = this.H - this.pb - 60; this.L = this.gy - 90 - this.py; this.tt = 0; this.lv = 0; this.build(); },
    build: function () {
      var M = Matter; if (this.eng) M.Engine.clear(this.eng); var e = this.eng = M.Engine.create(); e.gravity.y = 1;
      var bw = 34, rows = Math.min(7, 4 + this.lv), cols = 3, x0 = this.W - 92 - cols * bw; this.x0 = x0; this.bl = [];
      for (var r = 0; r < rows; r++) for (var k = 0; k < cols; k++) { var b = M.Bodies.rectangle(x0 + k * bw + bw / 2, this.gy - r * bw - bw / 2, bw - 2, bw - 2, { friction: 0.6, density: 0.0012, restitution: 0.05 }); b.y0 = b.position.y; b.x0 = b.position.x; b.down = 0; b.col = ["#ff9f1c", "#c8673d", "#ffd23f"][(r + k) % 3]; this.bl.push(b); }
      var gnd = M.Bodies.rectangle(this.W / 2, this.gy + 20, this.W * 2, 40, { isStatic: true }); M.Composite.add(e.world, this.bl.concat([gnd]));
      this.A = Math.asin(Math.min(0.9, (x0 - 50 - this.px) / this.L)); this.ball = null; this.wait = 0; this.got = 0;
    },
    swing: function () { var w = 2.1, a = this.A * Math.sin(this.tt * w), ad = this.A * w * Math.cos(this.tt * w); return { x: this.px + Math.sin(a) * this.L, y: this.py + Math.cos(a) * this.L, vx: Math.cos(a) * this.L * ad, vy: -Math.sin(a) * this.L * ad }; },
    act: function () { if (this.ball || this.wait) return; var M = Matter, s = this.swing(); var b = this.ball = M.Bodies.circle(s.x, s.y, 26, { density: 0.06, frictionAir: 0, restitution: 0.1 }); M.Composite.add(this.eng.world, b); var k = 2.4; M.Body.setVelocity(b, { x: s.vx / 60 * k, y: s.vy / 60 * k }); this.rel = 0; sfx(120, 0.2, "sine", 0.1, 0.6); },
    step: function (dt) {
      var M = Matter, n = Math.max(1, Math.round(dt * 60)); for (var k = 0; k < n; k++) M.Engine.update(this.eng, 1000 / 60);
      if (!this.ball) this.tt += dt;
      for (var i = 0; i < this.bl.length; i++) { var b = this.bl[i]; if (!b.down && (Math.abs(b.position.x - b.x0) > 22 || b.position.y - b.y0 > 22 || Math.abs(b.angle) > 0.6)) { b.down = 1; this.got++; this.add(1); this.burst(b.position.x, b.position.y, b.col, 3); S.thump(false); } }
      if (this.ball) { this.rel += dt; if (this.rel > 2.6 || this.ball.position.x > this.W + 60) { M.Composite.remove(this.eng.world, this.ball); this.ball = null; this.wait = 0.4;
        var need = Math.ceil(this.bl.length * 0.4); if (this.got >= this.bl.length) { this.good(3, this.x0 + 50, this.gy - 200, true); this.lv++; } else if (this.got < need) this.hurt(); } }
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; if (this.state === "play") this.build(); } }
    },
    draw: function (now) {
      var c = this.ctx, i, px = this.px, py = this.py;
      c.fillStyle = "#c8873d"; c.fillRect(0, this.gy, this.W, 60);
      c.fillStyle = "#ffd23f"; c.fillRect(px - 6, py - 30, 12, this.gy - py + 30); c.fillRect(px - 40, py - 30, 120, 12); c.fillStyle = "#3a3a46"; for (i = 0; i < 6; i++) c.fillRect(px - 6, py + i * 60, 12, 6);
      for (i = 0; i < this.bl.length; i++) { var b = this.bl[i]; c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle); fillR(c, -16, -16, 32, 32, 3, b.col); c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(-8, -8, 7, 7); c.fillRect(2, -8, 7, 7); c.restore(); }
      var s = this.ball ? { x: this.ball.position.x, y: this.ball.position.y } : this.swing();
      if (!this.ball) { c.strokeStyle = "#7d8494"; c.lineWidth = 4; c.beginPath(); c.moveTo(px, py); c.lineTo(s.x, s.y); c.stroke(); }
      dot(c, s.x, s.y, 26, "#3a3a46"); dot(c, s.x - 8, s.y - 8, 6, "#5a5f6e");
      if (!this.ball && !this.wait) this.ghost(this.cx - 20, this.gy + 30, now);
    }
  });
  regD("demoledora", "Bola demoledora", "Tocá para soltar la bola y tirar el edificio.", "#ffd23f", Demoledora, "build");

  /* 62. Colibrí: mantené para volar, quedate frente a la flor */
  var Colibri = G("Colibri", { jz: true, ctl: "hold",
    init: function () { this.bx = this.cx - 70; this.by = this.cy; this.v = 0; this.drink = 0; this.ft = 0; },
    press: function () {}, release: function () {},
    step: function (dt) {
      this.v += (this.holding ? -720 : 520) * dt; this.v = clamp(this.v, -260, 280); this.by += this.v * dt;
      this.ft += dt * (0.7 + Math.min(0.9, this.t * 0.01)); var fy = this.fy = this.cy + Math.sin(this.ft) * 150 + Math.sin(this.ft * 2.3) * 40;
      if (Math.abs(this.by - fy) < 32) { this.drink += dt; if (this.drink >= 0.7) { this.drink = 0; this.good(1, this.bx + 60, fy - 30, Math.abs(this.by - fy) < 10); } } else this.drink = Math.max(0, this.drink - dt * 0.5);
      if (this.by < this.pt + 30 || this.by > this.H - this.pb - 30) { this.hurt(); if (this.state === "play") { this.by = this.cy; this.v = 0; } }
    },
    draw: function (now) {
      var c = this.ctx, fx = this.bx + 80, fy = this.fy || this.cy, i;
      c.strokeStyle = "#2fb36b"; c.lineWidth = 6; c.beginPath(); c.moveTo(fx + 30, this.H); c.quadraticCurveTo(fx + 60, fy + 120, fx + 20, fy + 10); c.stroke();
      for (i = 0; i < 5; i++) { var a = i * TAU / 5 + 0.3; dot(c, fx + 14 + Math.cos(a) * 16, fy + Math.sin(a) * 16, 12, "#ff5fa2"); } dot(c, fx + 14, fy, 9, "#ffd23f");
      var x = this.bx, y = this.by, wf = Math.sin(now / 25) * 14; c.fillStyle = "rgba(220,240,255,0.75)"; c.beginPath(); c.ellipse(x - 4, y - 12, 8, 18 + wf * 0.4, -0.4, 0, TAU); c.fill();
      fillR(c, x - 18, y - 9, 36, 18, 9, "#3ddc84"); dot(c, x + 16, y - 4, 10, "#3ddc84"); dot(c, x + 19, y - 6, 3, "#222"); c.strokeStyle = "#2a2a33"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + 24, y - 3); c.lineTo(x + 48, y - 2); c.stroke(); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(x + 6, y + 2); c.lineTo(x + 14, y + 8); c.lineTo(x + 4, y + 8); c.fill();
      if (this.drink > 0) { c.strokeStyle = "#ffd23f"; c.lineWidth = 4; c.beginPath(); c.arc(fx + 14, fy, 30, -PI / 2, -PI / 2 + TAU * this.drink / 0.7); c.stroke(); }
      this.ghost(x, y + 70, now);
    }
  });
  regD("colibri", "Colibrí", "Mantené para volar. Quedate frente a la flor para tomar el néctar.", "#ff5fa2", Colibri, "garden");

  /* 63. Ovni: mantené para el rayo sobre las vacas, soltá si pasa un avión */
  var Ovni = G("Ovni", { jz: true, ctl: "hold",
    init: function () { this.ux = this.cx - 20; this.ud = 1; this.uy = this.pt + 80; this.gy = this.H - this.pb - 70; this.cw = []; this.pl = []; this.sp = 0.3; this.ps = 3; this.bar = 1; },
    press: function () {}, release: function () {},
    step: function (dt) {
      var sp = 1 + Math.min(1.3, this.t * 0.013), i; this.ux += this.ud * 90 * sp * dt; if (this.ux > this.W - 110) this.ud = -1; if (this.ux < 50) this.ud = 1;
      this.bar -= dt * 0.09 * Math.sqrt(sp); if (this.bar <= 0) { this.hurt(); if (this.state !== "play") return; this.bar = 0.7; }
      this.sp -= dt; if (this.sp <= 0 && this.cw.length < 3) { this.sp = rnd(1, 2); var L = Math.random() < 0.5; this.cw.push({ x: L ? -30 : this.W - 40, d: L ? 1 : -1, v: rnd(40, 70), up: 0, h: 0 }); }
      this.ps -= dt; if (this.ps <= 0) { this.ps = rnd(2.2, 4) / sp; var L2 = Math.random() < 0.5; this.pl.push({ x: L2 ? -80 : this.W + 20, d: L2 ? 1 : -1, y: rnd(this.uy + 90, this.gy - 140), v: rnd(170, 240) * sp }); }
      for (i = this.pl.length - 1; i >= 0; i--) { var p = this.pl[i]; p.x += p.d * p.v * dt; if (this.holding && Math.abs(p.x - this.ux) < 70 && !p.hit) { p.hit = 1; this.burst(p.x, p.y, "#e6e8ee", 8); this.hurt(); if (this.state !== "play") return; } if (p.x < -120 || p.x > this.W + 120) this.pl.splice(i, 1); }
      for (i = this.cw.length - 1; i >= 0; i--) { var w = this.cw[i]; var inB = this.holding && Math.abs(w.x - this.ux) < 40;
        if (inB || (this.holding && w.h > 0)) { w.x += (this.ux - w.x) * Math.min(1, dt * 8); w.h = Math.min(this.gy - this.uy - 30, w.h + 620 * dt); if (w.h >= this.gy - this.uy - 40) { this.cw.splice(i, 1); this.bar = Math.min(1, this.bar + 0.3); this.good(1, this.ux, this.uy + 30, false); continue; } }
        else { w.up = 0; w.h = Math.max(0, w.h - 400 * dt); if (!w.h) w.x += w.d * w.v * dt; }
        if (w.x < -50 || w.x > this.W + 20) this.cw.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, ux = this.ux, uy = this.uy;
      c.fillStyle = "#2fb36b"; c.fillRect(0, this.gy + 20, this.W, 80);
      if (this.holding) { c.fillStyle = "rgba(160,255,190,0.25)"; c.beginPath(); c.moveTo(ux - 14, uy + 10); c.lineTo(ux + 14, uy + 10); c.lineTo(ux + 44, this.gy + 24); c.lineTo(ux - 44, this.gy + 24); c.fill(); }
      for (i = 0; i < this.cw.length; i++) { var w = this.cw[i], y = this.gy - w.h; fillR(c, w.x - 22, y - 12, 44, 26, 10, "#f4f4f8"); dot(c, w.x - 6, y - 2, 6, "#2a2a33"); dot(c, w.x + 10, y + 4, 5, "#2a2a33"); dot(c, w.x + w.d * 24, y - 10, 10, "#f4f4f8"); dot(c, w.x + w.d * 30, y - 6, 5, "#ff8fa3"); c.fillStyle = "#2a2a33"; c.fillRect(w.x - 16, y + 12, 5, 10); c.fillRect(w.x + 12, y + 12, 5, 10); }
      for (i = 0; i < this.pl.length; i++) { var p = this.pl[i]; c.save(); c.translate(p.x, p.y); c.scale(p.d, 1); fillR(c, -36, -8, 72, 16, 8, "#e6e8ee"); c.fillStyle = "#c9ccd6"; c.beginPath(); c.moveTo(-6, 0); c.lineTo(10, -26); c.lineTo(18, 0); c.fill(); c.beginPath(); c.moveTo(-34, -6); c.lineTo(-40, -20); c.lineTo(-26, -6); c.fill(); dot(c, 28, -2, 4, "#4dc3ff"); c.restore(); }
      c.fillStyle = "#c9ccd6"; c.beginPath(); c.ellipse(ux, uy, 54, 16, 0, 0, TAU); c.fill(); c.fillStyle = "#4dc3ff"; c.beginPath(); c.arc(ux, uy - 6, 22, PI, TAU); c.fill(); for (i = 0; i < 4; i++) dot(c, ux - 36 + i * 24, uy + 2, 4, Math.floor(now / 150 + i) % 2 ? "#ffd23f" : "#ff4d6d");
      bar1(c, this, this.bar, "#3ddc84");
      var cw0 = this.cw[0]; if (cw0) this.ghost(this.cx - 20, this.H - this.pb - 80, now);
    }
  });
  regD("ovni", "Ovni", "Mantené para prender el rayo sobre una vaca. Soltá si pasa un avión.", "#3ddc84", Ovni, "farm");

  /* 64. Bebés: tocá al bebé para darlo vuelta antes de que llegue al borde */
  var Bebes = G("Bebes", { jz: true,
    init: function () { this.x0 = 30; this.x1 = this.W - 90; this.y0 = this.pt + 70; this.y1 = this.H - this.pb - 50; this.bb = []; this.add1(); this.nx = 6; },
    add1: function () { var a = rnd(0, TAU); this.bb.push({ x: (this.x0 + this.x1) / 2 + rnd(-40, 40), y: (this.y0 + this.y1) / 2 + rnd(-60, 60), a: a, v: 34, cool: 0 }); },
    act: function (x, y) {
      for (var i = 0; i < this.bb.length; i++) { var b = this.bb[i]; if (Math.hypot(x - b.x, y - b.y) < 44) { if (b.cool > 0) return; var near = Math.min(b.x - this.x0, this.x1 - b.x, b.y - this.y0, this.y1 - b.y); b.a += PI + rnd(-0.5, 0.5); b.cool = 0.4; sfx(700, 0.05, "triangle", 0.05, 1.3); if (near < 90 && !b.saved) { b.saved = 1; this.good(1, b.x, b.y - 40, near < 40); } return; } }
    },
    step: function (dt) {
      if (this.score >= this.nx && this.bb.length < 5) { this.add1(); this.nx += 8; }
      for (var i = 0; i < this.bb.length; i++) { var b = this.bb[i], v = b.v * (1 + Math.min(1.2, this.t * 0.012)); if (b.cool > 0) b.cool -= dt; if (b.saved && Math.min(b.x - this.x0, this.x1 - b.x, b.y - this.y0, this.y1 - b.y) > 110) b.saved = 0; b.a += rnd(-0.6, 0.6) * dt; b.x += Math.cos(b.a) * v * dt; b.y += Math.sin(b.a) * v * dt;
        if (b.x < this.x0 || b.x > this.x1 || b.y < this.y0 || b.y > this.y1) { this.burst(b.x, b.y, "#ffcc99", 6); this.hurt(); if (this.state !== "play") return; b.x = (this.x0 + this.x1) / 2; b.y = (this.y0 + this.y1) / 2; b.a = rnd(0, TAU); } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      c.strokeStyle = "#ff4d6d"; c.setLineDash([12, 10]); c.lineWidth = 4; c.strokeRect(this.x0, this.y0, this.x1 - this.x0, this.y1 - this.y0); c.setLineDash([]);
      fillR(c, this.x0 + 10, this.y0 + 10, this.x1 - this.x0 - 20, this.y1 - this.y0 - 20, 20, "rgba(255,255,255,0.06)");
      for (i = 0; i < this.bb.length; i++) { var b = this.bb[i], k = Math.sin(now / 120 + i) * 3; c.save(); c.translate(b.x, b.y); c.rotate(b.a + PI / 2); fillR(c, -14, -6, 28, 30, 12, "#4dc3ff"); dot(c, -14, 18 + k, 6, "#ffcc99"); dot(c, 14, 18 - k, 6, "#ffcc99"); dot(c, -14, -2 - k, 6, "#ffcc99"); dot(c, 14, -2 + k, 6, "#ffcc99"); dot(c, 0, -14, 15, "#ffcc99"); c.restore(); dot(c, b.x + Math.cos(b.a) * 14 - 4, b.y + Math.sin(b.a) * 14 - 2, 2.5, "#222"); dot(c, b.x + Math.cos(b.a) * 14 + 4, b.y + Math.sin(b.a) * 14 - 2, 2.5, "#222"); }
      var w = null, wn = 1e9; for (i = 0; i < this.bb.length; i++) { var q = this.bb[i], n = Math.min(q.x - this.x0, this.x1 - q.x, q.y - this.y0, this.y1 - q.y); if (n < wn) { wn = n; w = q; } } if (w && wn < 100) this.ghost(w.x, w.y + 30, now);
    }
  });
  regD("bebes", "Bebés", "Tocá al bebé para darlo vuelta antes de que llegue a la raya.", "#4dc3ff", Bebes, "city");

  /* 65. Buscador de oro: tocá para tirar el gancho cuando apunta al oro */
  var Oro = G("Oro", { jz: true,
    init: function () { this.hx = this.cx - 20; this.hy = this.pt + 70; this.a = 0; this.tt = 0; this.st = 0; this.len = 40; this.got = null; this.bar = 1; this.it = []; for (var i = 0; i < 6; i++) this.spawn(); },
    spawn: function () { var r = Math.random(), k = r < 0.25 ? 2 : r < 0.75 ? 1 : 0; this.it.push({ x: rnd(40, this.W - 100), y: rnd(this.cy - 40, this.H - this.pb - 60), k: k, r: k === 2 ? 28 : k === 1 ? 16 : 24 }); },
    act: function () { if (this.st) return; this.st = 1; sfx(300, 0.08, "square", 0.04, 1.6); },
    tip: function () { return { x: this.hx + Math.sin(this.a) * this.len, y: this.hy + Math.cos(this.a) * this.len }; },
    step: function (dt) {
      this.bar -= dt * (0.07 + Math.min(0.06, this.t * 0.001)); if (this.bar <= 0) { this.hurt(); if (this.state !== "play") return; this.bar = 0.7; }
      if (this.st === 0) { this.tt += dt * (1.6 + Math.min(1, this.t * 0.01)); this.a = Math.sin(this.tt) * 1.15; return; }
      if (this.st === 1) { this.len += 520 * dt; var p = this.tip();
        for (var i = 0; i < this.it.length; i++) { var o = this.it[i]; if (Math.hypot(p.x - o.x, p.y - o.y) < o.r + 6) { this.got = o; this.it.splice(i, 1); this.st = 2; S.thump(false); return; } }
        if (p.x < 10 || p.x > this.W - 70 || p.y > this.H - this.pb - 20) { this.st = 2; this.hurt(); } return; }
      var sp = this.got ? (this.got.k === 0 ? 160 : this.got.k === 2 ? 260 : 480) : 700; this.len -= sp * dt;
      if (this.got) { var q = this.tip(); this.got.x = q.x; this.got.y = q.y + this.got.r * 0.7; }
      if (this.len <= 40) { this.len = 40; this.st = 0; if (this.got) { var g = this.got; if (g.k) { this.good(g.k === 2 ? 3 : 1, this.hx, this.hy + 40, g.k === 2); this.bar = Math.min(1, this.bar + (g.k === 2 ? 0.45 : 0.25)); } this.got = null; this.spawn(); } }
    },
    draw: function (now) {
      var c = this.ctx, i, p = this.tip();
      c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(0, this.hy + 20, this.W, this.H);
      for (i = 0; i < this.it.length; i++) { var o = this.it[i]; if (o.k) { dot(c, o.x, o.y, o.r, "#ffd23f"); dot(c, o.x - o.r * 0.3, o.y - o.r * 0.3, o.r * 0.3, "#fff1a8"); dot(c, o.x + o.r * 0.4, o.y + o.r * 0.2, o.r * 0.35, "#e8b82f"); } else rockN(c, o.x, o.y, o.r); }
      if (this.got) { var g = this.got; if (g.k) dot(c, g.x, g.y, g.r, "#ffd23f"); else rockN(c, g.x, g.y, g.r); }
      c.strokeStyle = "#c9ccd6"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.hx, this.hy); c.lineTo(p.x, p.y); c.stroke();
      c.save(); c.translate(p.x, p.y); c.rotate(-this.a); c.strokeStyle = "#7d8494"; c.lineWidth = 6; c.beginPath(); c.arc(0, 8, 14, 0.2, PI - 0.2); c.stroke(); c.restore();
      fillR(c, this.hx - 40, this.hy - 40, 80, 40, 10, "#8a5a33"); kid(c, this.hx + 54, this.hy - 30, "#ff4d6d", 12);
      bar1(c, this, this.bar, "#ffd23f");
      if (!this.st) this.ghost(this.hx, this.hy + 200, now);
    }
  });
  regD("oro", "Buscador de oro", "Tocá para tirar el gancho cuando apunta al oro.", "#ffd23f", Oro, "cave");

  /* 66. Espadas: tocá arriba o abajo para poner la espada donde ataca */
  var Espadas = G("Espadas", { jz: true,
    init: function () { this.st = 1; this.at = 0; this.ah = 0; this.wait = 0.9; this.res = 0; this.clang = 0; },
    act: function (x, y) { this.st = y < this.cy ? 0 : 1; sfx(500, 0.03, "triangle", 0.04, 1.2); },
    step: function (dt) {
      if (this.clang > 0) this.clang -= dt; if (this.res > 0) this.res -= dt;
      if (this.at > 0) { this.at -= dt; if (this.at <= 0) { if (this.st === this.ah) { this.clang = 0.25; this.good(1, this.cx + 20, this.ah ? this.cy + 60 : this.cy - 100, false); sfx(1400, 0.08, "square", 0.06, 0.6); } else { this.res = 0.3; this.hurt(); } this.wait = rnd(0.35, 0.8) / (1 + Math.min(1, this.score * 0.02)); } return; }
      this.wait -= dt; if (this.wait <= 0) { this.ah = ri(0, 2); this.at = Math.max(0.42, 0.85 - this.score * 0.012); }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, i;
      c.fillStyle = "rgba(255,255,255,0.05)"; c.fillRect(0, this.st ? this.cy : this.pt, this.W, this.st ? this.H - this.cy : this.cy - this.pt);
      var ex = x + 90; fillR(c, ex - 30, this.cy - 60, 60, 140, 20, "#5a5f6e"); dot(c, ex, this.cy - 90, 30, "#7d8494"); c.fillStyle = "#2a2a33"; c.fillRect(ex - 22, this.cy - 96, 30, 8);
      var wind = this.at > 0, ey = wind ? (this.ah ? this.cy + 70 : this.cy - 120) : this.cy;
      c.strokeStyle = "#e6e8ee"; c.lineWidth = 8; c.beginPath(); c.moveTo(ex - 20, this.cy); c.lineTo(ex - 60, ey); c.stroke(); if (wind) dot(c, ex - 60, ey, 10, Math.floor(now / 80) % 2 ? "#ffd23f" : "#fff");
      var px = x - 80; fillR(c, px - 30, this.cy - 60, 60, 140, 20, "#ff4d6d"); dot(c, px, this.cy - 90, 30, "#ffcc99"); face(c, px, this.cy - 90, 26, this.res > 0 ? 2 : 1);
      var sy = this.st ? this.cy + 60 : this.cy - 110; c.strokeStyle = "#c9ccd6"; c.lineWidth = 10; c.beginPath(); c.moveTo(px + 20, this.cy); c.lineTo(px + 70, sy); c.stroke(); fillR(c, px + 10, this.cy - 8, 20, 16, 6, "#ffd23f");
      if (this.clang > 0) { c.strokeStyle = "#ffd23f"; c.lineWidth = 4; for (i = 0; i < 6; i++) { var a = i * TAU / 6; c.beginPath(); c.moveTo(px + 70 + Math.cos(a) * 14, sy + Math.sin(a) * 14); c.lineTo(px + 70 + Math.cos(a) * 30, sy + Math.sin(a) * 30); c.stroke(); } }
      if (wind) this.ghost(x, this.ah ? this.cy + 150 : this.cy - 160, now);
    }
  });
  regD("espadas", "Espadas", "Tocá arriba o abajo para poner la espada donde te va a atacar.", "#c9ccd6", Espadas, "cave");

  /* 67. Bungee: tocá cuando estás abajo de todo para agarrar la estrella */
  var Bungee = G("Bungee", { jz: true,
    init: function () { this.by0 = this.pt + 90; this.wy = this.H - this.pb - 80; this.A0 = (this.wy - 30 - this.by0) / 2; this.rest = this.by0 + this.A0; this.jump(); },
    jump: function () { this.A = this.A0; this.ph = 0; this.done = 0; this.cd = 0; },
    yOf: function () { return this.rest - this.A * Math.cos(this.ph); },
    act: function () {
      if (this.cd > 0) return; this.cd = 0.25; var y = this.yOf();
      if (y > this.wy - 75 && !this.done) { this.done = 1; this.A = this.A0; this.good(1, this.cx - 20, this.wy - 50, y > this.wy - 45); }
      else this.hurt();
    },
    step: function (dt) {
      if (this.cd > 0) this.cd -= dt; var pp = this.ph % TAU; this.ph += (3 + Math.min(2.2, this.score * 0.05)) * dt; var np = this.ph % TAU;
      if (pp < PI + 0.5 && np >= PI + 0.5) { if (!this.done) this.A *= 0.72; this.done = 0; if (this.rest + this.A < this.wy - 75) { this.hurt(); if (this.state === "play") this.jump(); } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, y = this.yOf(), i;
      fillR(c, 0, this.by0 - 40, this.W, 20, 0, "#c8673d"); c.fillStyle = "#8a3a2a"; for (i = 0; i < this.W; i += 40) c.fillRect(i, this.by0 - 20, 8, 40);
      c.fillStyle = "rgba(77,195,255,0.35)"; c.fillRect(0, this.wy, this.W, 120);
      c.fillStyle = "rgba(255,210,63,0.12)"; c.fillRect(0, this.wy - 75, this.W, 75);
      c.strokeStyle = "#ffd23f"; c.lineWidth = 4; c.beginPath(); for (i = 0; i <= 12; i++) { var yy = this.by0 - 20 + (y - 30 - this.by0 + 20) * i / 12; c.lineTo(x + (i % 2 ? 6 : -6), yy); } c.stroke();
      c.save(); c.translate(x, y - 8); c.rotate(PI); kid(c, 0, -6, "#c77dff", 12); c.restore();
      if (!this.done) { var sx = x, sy = this.wy - 24; c.fillStyle = "#ffd23f"; c.beginPath(); for (i = 0; i < 10; i++) { var r = i % 2 ? 9 : 20, a = i * PI / 5 - PI / 2; c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); } c.fill(); }
      this.ghost(x + 60, this.wy - 20, now);
    }
  });
  regD("bungee", "Bungee", "Tocá cuando llegás abajo de todo para agarrar la estrella.", "#c77dff", Bungee, "sea");

  /* 68. Puente levadizo: mantené para levantarlo cuando viene un barco, soltá para los autos */
  var Levadizo = G("Levadizo", { jz: true, ctl: "hold",
    init: function () { this.ry = this.cy + 20; this.rx = this.cx - 20; this.up = 0; this.cars = []; this.boats = []; this.cs = 0.8; this.bs = 2; },
    press: function () {}, release: function () {},
    step: function (dt) {
      var sp = 1 + Math.min(1.2, this.t * 0.012), i; this.up = clamp(this.up + (this.holding ? 4 : -4) * dt, 0, 1);
      this.cs -= dt; if (this.cs <= 0) { this.cs = rnd(1, 1.9) / sp; this.cars.push({ x: -40, v: rnd(110, 150) * sp, col: ["#ff4d6d", "#ffd23f", "#4dc3ff", "#c77dff"][ri(0, 4)] }); }
      this.bs -= dt; if (this.bs <= 0) { this.bs = rnd(2.4, 4) / sp; this.boats.push({ y: this.pt - 40, v: rnd(110, 150) * sp }); }
      var stopX = this.rx - 64;
      for (i = this.cars.length - 1; i >= 0; i--) { var a = this.cars[i];
        var lim = 1e9; for (var j = 0; j < this.cars.length; j++) { var o = this.cars[j]; if (o !== a && o.x > a.x && o.x - 62 < lim) lim = o.x - 62; }
        if (this.up > 0.05 && a.x <= stopX) lim = Math.min(lim, stopX);
        var nx = Math.min(a.x + a.v * dt, Math.max(a.x, lim)); if (nx - a.x < a.v * dt * 0.5 && a.x > -30) { a.wt = (a.wt || 0) + dt; if (a.wt > 3.6) { a.wt = 0; this.hurt(); if (this.state !== "play") return; } } else a.wt = 0; a.x = nx;
        if (a.x > this.rx + 60 && !a.ok) { a.ok = 1; this.add(1); }
        if (a.x > this.W + 40) this.cars.splice(i, 1); }
      for (i = this.boats.length - 1; i >= 0; i--) { var b = this.boats[i], py = b.y; if (!b.sunk) b.y += b.v * dt; else { b.sunk += dt; if (b.sunk > 0.6) { this.boats.splice(i, 1); continue; } }
        if (!b.sunk && py < this.ry - 70 && b.y >= this.ry - 70) { if (this.up < 0.8) { b.sunk = 0.01; this.burst(this.rx, this.ry - 60, "#fff", 8); this.hurt(); if (this.state !== "play") return; } }
        if (!b.sunk && b.y > this.ry + 70 && !b.ok) { b.ok = 1; this.good(1, this.rx, this.ry + 80, false); }
        if (b.y > this.H + 60) this.boats.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, rx = this.rx, ry = this.ry, i;
      c.fillStyle = "#3a8fd0"; c.fillRect(rx - 60, 0, 120, this.H); c.fillStyle = "rgba(255,255,255,0.18)"; for (i = 0; i < 10; i++) c.fillRect(rx - 40 + (i * 37) % 80, ((i * 90 + now / 10) % (this.H + 40)) - 20, 20, 3);
      fillR(c, 0, ry - 24, rx - 60, 48, 0, "#5a5f6e"); fillR(c, rx + 60, ry - 24, this.W, 48, 0, "#5a5f6e"); c.fillStyle = "#fff"; for (i = 0; i < this.W; i += 40) if (i < rx - 60 || i > rx + 60) c.fillRect(i, ry - 2, 20, 4);
      for (i = 0; i < this.boats.length; i++) { var b = this.boats[i]; c.globalAlpha = b.sunk ? 1 - b.sunk / 0.6 : 1; fillR(c, rx - 18, b.y - 40, 36, 80, 18, "#f4f4f8"); fillR(c, rx - 10, b.y - 14, 20, 26, 4, "#ff4d6d"); c.globalAlpha = 1; }
      var w = 60 * (1 - this.up); c.fillStyle = "#ffd23f"; c.fillRect(rx - 60, ry - 24, w, 48); c.fillRect(rx + 60 - w, ry - 24, w, 48); c.fillStyle = "#c8873d"; c.fillRect(rx - 66, ry - 30, 8, 60); c.fillRect(rx + 58, ry - 30, 8, 60);
      for (i = 0; i < this.cars.length; i++) { var a = this.cars[i]; spCar(c, a.x - 28, ry - 16, 56, 32, a.col, 1); if (a.wt > 1.2) dot(c, a.x, ry - 30, 6, Math.floor(now / 120) % 2 ? "#ff4d6d" : "#ffd23f"); }
      var nb = this.boats[0]; if (nb && nb.y < ry - 60) this.ghost(rx + 100, ry + 70, now);
    }
  });
  regD("levadizo", "Puente levadizo", "Mantené para levantar el puente cuando viene un barco. Soltá para que pasen los autos.", "#ffd23f", Levadizo, "city");

  /* 69. Luciérnagas: tocá cada luciérnaga mientras brilla */
  var Luciernagas = G("Luciernagas", { jz: true,
    init: function () { this.ff = []; this.sp = 0.5; this.jar = 0; },
    act: function (x, y) { for (var i = 0; i < this.ff.length; i++) { var f = this.ff[i]; if (f.on > 0.15 && Math.hypot(x - f.x, y - f.y) < 40) { this.ff.splice(i, 1); this.jar++; this.good(1, f.x, f.y, f.on > 0.5); sfx(1200, 0.06, "sine", 0.05, 1.5); return; } } },
    step: function (dt) {
      var sp = 1 + Math.min(1.5, this.t * 0.015); this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.6, 1.1) / sp; this.ff.push({ x: rnd(40, this.W - 100), y: rnd(this.pt + 60, this.H - this.pb - 120), t: 0, life: Math.max(0.7, 1.3 - this.t * 0.006), on: 0, ph: rnd(0, TAU) }); }
      for (var i = this.ff.length - 1; i >= 0; i--) { var f = this.ff[i]; f.t += dt; f.on = Math.sin(Math.min(1, f.t / f.life) * PI); f.x += Math.cos(f.ph + f.t * 3) * 20 * dt; f.y += Math.sin(f.ph + f.t * 2) * 20 * dt;
        if (f.t >= f.life) { this.ff.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      for (i = 0; i < this.ff.length; i++) { var f = this.ff[i]; dot(c, f.x, f.y, 26 * f.on, "rgba(220,255,120," + 0.25 * f.on + ")"); dot(c, f.x, f.y, 8, "rgba(230,255,140," + (0.3 + 0.7 * f.on) + ")"); dot(c, f.x - 6, f.y - 4, 4, "rgba(40,40,50," + (0.4 + 0.6 * f.on) + ")"); }
      var jx = this.cx - 20, jy = this.H - this.pb - 70; fillR(c, jx - 26, jy - 40, 52, 66, 12, "rgba(220,240,255,0.25)"); fillR(c, jx - 22, jy - 50, 44, 12, 4, "#c8873d");
      for (i = 0; i < Math.min(12, this.jar); i++) dot(c, jx - 14 + (i % 4) * 9, jy + 14 - Math.floor(i / 4) * 12, 4, "#e6ff8c");
      var b = null; for (i = 0; i < this.ff.length; i++) if (!b || this.ff[i].t > b.t) b = this.ff[i]; if (b) this.ghost(b.x, b.y + 30, now);
    }
  });
  regD("luciernagas", "Luciérnagas", "Tocá cada luciérnaga mientras brilla.", "#e6ff8c", Luciernagas, "forest");

  /* 70. Lanzador: tocá cuando la bola apunta a la zona verde */
  var Lanzador = G("Lanzador", { jz: true,
    init: function () { this.ax = this.cx - 20; this.ay = this.cy + 120; this.a = 0; this.w = 3.2; this.fly = null; this.sec0 = -PI / 2; this.wd = 0.5; },
    act: function () {
      if (this.fly) return; var d = Math.atan2(Math.sin(this.a - this.sec0), Math.cos(this.a - this.sec0));
      this.fly = { x: this.ax + Math.cos(this.a) * 70, y: this.ay + Math.sin(this.a) * 70, vx: Math.cos(this.a) * 520, vy: Math.sin(this.a) * 520, t: 0, ok: Math.abs(d) < this.wd / 2, p: Math.abs(d) < this.wd / 6 };
      if (this.fly.ok) this.good(this.fly.p ? 3 : 1, this.ax, this.ay - 120, this.fly.p); else this.hurt();
      sfx(260, 0.1, "triangle", 0.06, 1.6);
    },
    step: function (dt) {
      this.a += this.w * dt;
      if (this.fly) { var f = this.fly; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t > 0.7) { this.fly = null; this.w = Math.min(7, this.w + 0.15); this.sec0 = -PI / 2 + rnd(-0.6, 0.6); this.wd = Math.max(0.32, 0.5 - this.score * 0.004); } }
    },
    draw: function (now) {
      var c = this.ctx, ax = this.ax, ay = this.ay;
      c.fillStyle = "rgba(61,220,132,0.35)"; c.beginPath(); c.moveTo(ax, ay); c.arc(ax, ay, 400, this.sec0 - this.wd / 2, this.sec0 + this.wd / 2); c.closePath(); c.fill();
      c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 3; c.beginPath(); c.arc(ax, ay, 80, 0, TAU); c.stroke();
      if (!this.fly) { var hx = ax + Math.cos(this.a) * 70, hy = ay + Math.sin(this.a) * 70; c.strokeStyle = "#c9ccd6"; c.lineWidth = 3; c.beginPath(); c.moveTo(ax, ay); c.lineTo(hx, hy); c.stroke(); dot(c, hx, hy, 14, "#3a3a46"); }
      else { dot(c, this.fly.x, this.fly.y, 14, "#3a3a46"); }
      c.save(); c.translate(ax, ay); c.rotate(this.a + PI / 2); fillR(c, -16, -12, 32, 24, 10, "#ff4d6d"); c.restore(); dot(c, ax, ay, 14, "#ffcc99");
      if (!this.fly) this.ghost(ax, ay + 110, now);
    }
  });
  regD("lanzador", "Lanzamiento", "Tocá cuando la bola apunta a la zona verde.", "#3ddc84", Lanzador, "court");
