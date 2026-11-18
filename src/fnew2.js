  /* ---------- 100 juegos nuevos, tanda 1 (segunda mitad) ---------- */

  /* 11. Vidrios: pasan ventanas; tocalas para romperlas antes de que se vayan */
  var Vidrios = G("Vidrios", { jz: true,
    init: function () { this.pn = []; this.sh = []; this.sp = 0.2; this.rowsY = [this.pt + 120, this.cy, this.H - this.pb - 150]; },
    step: function (dt) {
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.2) / (1 + Math.min(1.3, this.t * 0.015)); var row = ri(0, 3), dir = row % 2 ? -1 : 1, w = rnd(60, 90); this.pn.push({ x: dir > 0 ? -w : this.W + w, y: this.rowsY[row], w: w, h: w * 1.2, v: dir * rnd(120, 190) * (1 + Math.min(1, this.t * 0.012)), r: w * 0.6 }); }
      for (var i = this.pn.length - 1; i >= 0; i--) { var p = this.pn[i]; p.x += p.v * dt; if ((p.v > 0 && p.x > this.W + p.w) || (p.v < 0 && p.x < -p.w)) { this.pn.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i]; s.vy += 1200 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += s.vr * dt; s.t -= dt; if (s.t <= 0) this.sh.splice(i, 1); }
    },
    act: function (x, y) {
      for (var i = 0; i < this.pn.length; i++) { var p = this.pn[i]; if (Math.abs(x - p.x) < p.w / 2 + 10 && Math.abs(y - p.y) < p.h / 2 + 10) {
        this.pn.splice(i, 1); for (var k = 0; k < 9; k++) this.sh.push({ x: p.x + rnd(-p.w / 3, p.w / 3), y: p.y + rnd(-p.h / 3, p.h / 3), vx: rnd(-220, 220), vy: rnd(-300, 0), r: rnd(0, 6), vr: rnd(-10, 10), s: rnd(10, 22), t: 0.9 });
        sfx(1800, 0.08, "square", 0.05, 0.3); this.good(1, p.x, p.y, false); return; } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      for (i = 0; i < this.pn.length; i++) { var p = this.pn[i]; fillR(c, p.x - p.w / 2 - 6, p.y - p.h / 2 - 6, p.w + 12, p.h + 12, 6, "#8a5a2e"); c.fillStyle = "#bfe9f2"; c.fillRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h); c.fillStyle = "#8a5a2e"; c.fillRect(p.x - 3, p.y - p.h / 2, 6, p.h); c.fillRect(p.x - p.w / 2, p.y - 3, p.w, 6); }
      for (i = 0; i < this.sh.length; i++) { var s = this.sh[i]; c.save(); c.translate(s.x, s.y); c.rotate(s.r); c.fillStyle = "#bfe9f2"; c.beginPath(); c.moveTo(0, -s.s / 2); c.lineTo(s.s / 2, s.s / 2); c.lineTo(-s.s / 2, s.s / 3); c.fill(); c.restore(); }
      if (this.pn[0]) this.ghost(this.pn[0].x, this.pn[0].y, now);
    }
  });
  regD("vidrios", "Vidrios", "Tocá las ventanas para romperlas antes de que se vayan.", "#bfe9f2", Vidrios, "city");

  /* 12. Sapo: tocá para saltar al nenúfar de arriba; llegá a la otra orilla */
  var Sapo = G("Sapo", { jz: true,
    init: function () { this.lvl = 0; this.build(); },
    build: function () {
      var top = this.pt + 70, bot = this.H - this.pb - 70, n = 4; this.rowsY = []; this.pads = [];
      for (var r = 0; r < n; r++) { var y = bot - (r + 1) * (bot - top) / (n + 1), dir = r % 2 ? -1 : 1, sp = (50 + r * 12) * (1 + this.lvl * 0.12) * dir; this.rowsY.push(y);
        for (var k = 0; k < 3; k++) this.pads.push({ row: r, x: k * (this.W / 3) + rnd(0, 40), y: y, w: rnd(70, 95), v: sp }); }
      this.top = top; this.bot = bot; this.row = -1; this.fx = this.cx - 20; this.fy = bot; this.on = null; this.jump = 0; this.done = false;
    },
    act: function () {
      if (this.jump > 0 || this.done) return; this.jump = 0.18; this.row++; sfx(420, 0.06, "triangle", 0.05, 1.6);
      if (this.row >= this.rowsY.length) { this.fy = this.top; this.on = null; this.done = true; this.good(3, this.fx, this.top, true); this.lvl++; var self = this; setTimeout(function () { if (self.state === "play") self.build(); }, 250); return; }
      var y = this.rowsY[this.row], hit = null; for (var i = 0; i < this.pads.length; i++) { var p = this.pads[i]; if (p.row === this.row && Math.abs(p.x - this.fx) < p.w / 2) hit = p; }
      this.fy = y; if (hit) { this.on = hit; this.add(1); } else { this.burst(this.fx, y, "#9fd8ff", 10); this.hurt(); if (this.state === "play") this.build(); }
    },
    step: function (dt) {
      if (this.jump > 0) this.jump -= dt;
      for (var i = 0; i < this.pads.length; i++) { var p = this.pads[i]; p.x += p.v * dt; if (p.v > 0 && p.x > this.W + 60) p.x -= this.W + 120; if (p.v < 0 && p.x < -60) p.x += this.W + 120; }
      if (this.on) { this.fx += this.on.v * dt; if (this.fx < 10 || this.fx > this.W - 60) { this.hurt(); if (this.state === "play") this.build(); } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      fillR(c, 0, this.bot - 20, this.W, 70, 0, "#3ddc84"); fillR(c, 0, this.top - 50, this.W, 50, 0, "#3ddc84");
      for (i = 0; i < this.pads.length; i++) { var p = this.pads[i]; c.fillStyle = "#2fb36b"; c.beginPath(); c.ellipse(p.x, p.y, p.w / 2, p.w / 3.2, 0, 0.35, TAU - 0.35); c.lineTo(p.x, p.y); c.fill(); }
      var fy = this.fy - (this.jump > 0 ? 18 : 0); dot(c, this.fx, fy, 22, "#7ed957"); dot(c, this.fx - 10, fy - 16, 8, "#7ed957"); dot(c, this.fx + 10, fy - 16, 8, "#7ed957"); dot(c, this.fx - 10, fy - 17, 4, "#222"); dot(c, this.fx + 10, fy - 17, 4, "#222");
      c.strokeStyle = "#2a5a2a"; c.lineWidth = 2; c.beginPath(); c.arc(this.fx, fy + 2, 9, 0.2, PI - 0.2); c.stroke();
      this.ghost(this.fx, this.fy - 60, now);
    }
  });
  regD("sapo", "Sapo saltarín", "Tocá para saltar al nenúfar de arriba. Si caés al agua, perdés.", "#7ed957", Sapo, "sea");

  /* 13. Bateo: tocá justo cuando la pelota llega al bate */
  var Bateo = G("Bateo", { jz: true,
    init: function () { this.by = this.H - this.pb - 130; this.next(); this.sw = 0; this.fly = null; },
    next: function () { this.bx = this.cx - 20; this.ballY = this.pt + 90; this.v = rnd(380, 520) * (1 + Math.min(1, this.score * 0.03)); if (Math.random() < 0.25) this.v *= 0.6; this.live = true; this.wait = 0; },
    act: function () {
      if (this.sw > 0 || !this.live) return; this.sw = 0.22; var d = Math.abs(this.ballY - this.by);
      if (d < 30) { this.live = false; this.fly = { x: this.bx, y: this.ballY, vx: rnd(-300, 300), vy: -900 }; this.good(1, this.bx, this.by - 30, d < 10); S.thump(d < 10); this.wait = 0.8; }
    },
    step: function (dt) {
      if (this.sw > 0) this.sw -= dt;
      if (this.fly) { this.fly.x += this.fly.vx * dt; this.fly.y += this.fly.vy * dt; this.fly.vy += 400 * dt; if (this.fly.y < -40) this.fly = null; }
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.next(); return; }
      if (this.live) { this.ballY += this.v * dt; if (this.ballY > this.by + 60) { this.live = false; this.hurt(); if (this.state !== "play") return; this.wait = 0.5; } }
    },
    draw: function (now) {
      var c = this.ctx, by = this.by, x = this.cx - 20, i;
      fillR(c, x - 34, this.pt + 70, 68, 22, 11, "#c8a46a"); dot(c, x, this.pt + 60, 16, "#ffcc99"); fillR(c, x - 12, this.pt + 70, 24, 30, 8, "#3a7bd5");
      c.fillStyle = "#fff"; c.beginPath(); c.moveTo(x - 18, by + 40); c.lineTo(x + 18, by + 40); c.lineTo(x + 18, by + 52); c.lineTo(x, by + 62); c.lineTo(x - 18, by + 52); c.fill();
      if (this.live) spBallLines(c, x, this.ballY, 11, "#fff");
      if (this.fly) spBallLines(c, this.fly.x, this.fly.y, 11, "#fff");
      dot(c, x + 48, by + 20, 16, "#ffcc99"); fillR(c, x + 36, by + 34, 26, 40, 8, "#ff4d6d");
      c.save(); c.translate(x + 40, by + 30); c.rotate(this.sw > 0 ? -2.4 + (0.22 - this.sw) * 6 : -0.9); fillR(c, -5, -78, 10, 78, 5, "#c8873d"); c.restore();
      this.ghost(x, by, now);
    }
  });
  regD("bateo", "Bateo", "Tocá justo cuando la pelota llega al bate.", "#c8873d", Bateo, "court");

  /* 14. Penal: tocá donde querés patear; que no la ataje el arquero */
  var Penal = G("Penal", { jz: true,
    init: function () { this.gx = this.cx - 20; this.gv = 120; this.ball = null; this.wait = 0; this.gl = 30; this.gr = this.W - 100; this.gt = this.pt + 70; this.gb = this.pt + 200; },
    act: function (x, y) { if (this.ball || this.wait > 0) return; var tx = clamp(x, this.gl - 40, this.gr + 40), ty = clamp(y, this.gt + 10, this.gb - 10); this.ball = { x: this.cx - 20, y: this.H - this.pb - 90, tx: tx, ty: ty, t: 0 }; sfx(200, 0.06, "sine", 0.1, 0.6); },
    step: function (dt) {
      var lim = 26 + (this.gr - this.gl) * 0.15; this.gx += this.gv * dt; if (this.gx < this.gl + lim || this.gx > this.gr - lim) { this.gv *= -1; this.gx = clamp(this.gx, this.gl + lim, this.gr - lim); }
      if (this.wait > 0) { this.wait -= dt; return; }
      var b = this.ball; if (!b) return; b.t += dt / 0.34;
      if (b.t >= 1) { var x = b.tx; this.ball = null; this.wait = 0.5;
        if (x < this.gl || x > this.gr) { this.hurt(); return; }
        if (Math.abs(x - this.gx) < 44 && b.ty > this.gt) { this.burst(x, b.ty, "#fff", 8); this.hurt(); return; }
        this.good(1, x, b.ty, Math.min(x - this.gl, this.gr - x) < 30); this.gv = Math.sign(this.gv) * Math.min(330, Math.abs(this.gv) + 16); }
    },
    draw: function (now) {
      var c = this.ctx, i;
      c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 1.5; for (i = this.gl; i <= this.gr; i += 18) { c.beginPath(); c.moveTo(i, this.gt); c.lineTo(i, this.gb); c.stroke(); } for (i = this.gt; i <= this.gb; i += 18) { c.beginPath(); c.moveTo(this.gl, i); c.lineTo(this.gr, i); c.stroke(); }
      c.fillStyle = "#fff"; c.fillRect(this.gl - 6, this.gt - 6, this.gr - this.gl + 12, 8); c.fillRect(this.gl - 6, this.gt, 8, this.gb - this.gt); c.fillRect(this.gr - 2, this.gt, 8, this.gb - this.gt);
      var gy = this.gb - 40; fillR(c, this.gx - 22, gy - 30, 44, 50, 10, "#ffd23f"); dot(c, this.gx, gy - 46, 16, "#ffcc99"); face(c, this.gx, gy - 46, 16, 1); dot(c, this.gx - 38, gy - 30, 11, "#3ddc84"); dot(c, this.gx + 38, gy - 30, 11, "#3ddc84");
      var b = this.ball, bx = this.cx - 20, byy = this.H - this.pb - 90, r = 16; if (b) { var k = b.t; bx = bx + (b.tx - bx) * k; byy = byy + (b.ty - byy) * k; r = 16 - 6 * k; }
      if (!this.wait || b) spBallLines(c, bx, byy, r, "#fff");
      this.ghost(this.gl + 30, this.gt + 40, now);
    }
  });
  regD("penal", "Penales", "Tocá dónde querés patear. Que no la ataje el arquero.", "#3ddc84", Penal, "court");

  /* 15. Leñador: tocá a la izquierda o a la derecha para hachar; esquivá las ramas */
  var Lenador = G("Lenador", { jz: true,
    init: function () { this.side = -1; this.segs = []; for (var i = 0; i < 8; i++) this.segs.push(i < 2 ? 0 : this.rb()); this.tm = 1; this.chop = 0; this.drain = 0.22; },
    rb: function () { var l = this.segs.length ? this.segs[this.segs.length - 1] : 0; if (l) return 0; return Math.random() < 0.55 ? (Math.random() < 0.5 ? -1 : 1) : 0; },
    act: function (x) {
      this.side = x < this.cx - 20 ? -1 : 1; this.chop = 0.1; this.segs.shift(); this.segs.push(this.rb());
      if (this.segs[0] === this.side) { this.segs[0] = 0; this.hurt(); return; }
      this.add(1); S.thump(false); this.burst(this.cx - 20 + this.side * 20, this.H - this.pb - 120, "#c8873d", 4); this.tm = Math.min(1, this.tm + 0.12); this.drain = Math.min(0.6, this.drain + 0.004);
    },
    step: function (dt) { if (this.chop > 0) this.chop -= dt; this.tm -= this.drain * dt; if (this.tm <= 0) { this.tm = 1; this.hurt(); } },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, base = this.H - this.pb - 60, sh = 70, i;
      fillR(c, 30, this.pt + 14, (this.W - 120) * Math.max(0, this.tm), 10, 5, "#ff4d6d");
      for (i = 0; i < this.segs.length; i++) { var y = base - (i + 1) * sh; fillR(c, x - 34, y, 68, sh - 2, 4, "#a0662f"); c.fillStyle = "#8a5426"; c.fillRect(x - 6, y + 10, 4, sh - 22);
        if (this.segs[i]) { var sx = this.segs[i] < 0 ? x - 34 - 90 : x + 34; fillR(c, sx, y + 20, 90, 14, 6, "#8a5426"); dot(c, this.segs[i] < 0 ? sx + 10 : sx + 80, y + 18, 18, "#3ddc84"); } }
      var px = x + this.side * 80, py = base - 40; fillR(c, px - 18, py - 10, 36, 50, 10, "#ff4d6d"); dot(c, px, py - 26, 18, "#ffcc99"); face(c, px, py - 26, 18, 1); fillR(c, px - 18, py - 46, 36, 10, 5, "#3a3a46");
      c.save(); c.translate(px - this.side * 18, py); c.rotate(this.side * (this.chop > 0 ? 1.3 : 0.3)); fillR(c, -4, -50, 8, 50, 3, "#c8873d"); fillR(c, -this.side * 4 - 12, -56, 24, 16, 4, "#9aa0ad"); c.restore();
      this.ghost(x + 90, base - 100, now);
    }
  });
  regD("lenador", "Leñador", "Tocá a la izquierda o a la derecha para hachar. Que no te pegue una rama.", "#c8873d", Lenador, "forest");

  /* 16. Muñeco: pegale todo lo que puedas en 15 segundos */
  var Muneco = G("Muneco", { jz: true,
    init: function () { this.ang = 0; this.av = 0; this.tm = 15; this.ouch = 0; this.mx = this.cx - 20; this.mvx = 0; },
    act: function (x, y) {
      var hx = this.mx + Math.sin(this.ang) * 100, hy = this.H - this.pb - 60 - Math.cos(this.ang) * 100;
      if (Math.hypot(x - hx, y - hy) > 80 && Math.hypot(x - this.mx, y - (this.H - this.pb - 120)) > 70) return;
      this.av += (x < hx ? 1 : -1) * 5; this.ouch = 0.25; this.add(1); this.burst(x, y, "#fff", 5); S.thump(Math.abs(this.av) > 8);
      if (this.score > 15) this.mvx = (Math.random() < 0.5 ? -1 : 1) * 60;
    },
    step: function (dt) {
      this.av += -this.ang * 40 * dt; this.av *= Math.pow(0.08, dt); this.ang = clamp(this.ang + this.av * dt, -1.2, 1.2);
      this.mx += this.mvx * dt; if (this.mx < 80 || this.mx > this.W - 150) this.mvx *= -1;
      if (this.ouch > 0) this.ouch -= dt; this.tm -= dt; if (this.tm <= 0) this.end();
    },
    draw: function (now) {
      var c = this.ctx, bx = this.mx, by = this.H - this.pb - 60;
      fillR(c, 30, this.pt + 14, (this.W - 120) * Math.max(0, this.tm / 15), 10, 5, "#ffd23f");
      fillR(c, bx - 50, by - 6, 100, 30, 12, "#3a3a46");
      c.save(); c.translate(bx, by); c.rotate(this.ang); fillR(c, -34, -150, 68, 140, 26, "#ff4d6d"); fillR(c, -34, -110, 68, 14, 0, "#fff");
      dot(c, 0, -170, 34, "#ffcc99"); if (this.ouch > 0) { c.strokeStyle = "#222"; c.lineWidth = 4; [-12, 12].forEach(function (ex) { c.beginPath(); c.moveTo(ex - 6, -182); c.lineTo(ex + 6, -170); c.moveTo(ex + 6, -182); c.lineTo(ex - 6, -170); c.stroke(); }); dot(c, 0, -152, 8, "#222"); } else face(c, 0, -170, 30, 1);
      c.restore();
      this.ghost(bx, by - 120, now);
    }
  });
  regD("muneco", "Muñeco", "Pegale al muñeco todo lo que puedas en 15 segundos.", "#ff4d6d", Muneco, "circus");

  /* 17. Plantas: tocá las que se están secando para regarlas */
  var Plantas = G("Plantas", { jz: true,
    init: function () { this.pl = []; var top = this.pt + 120, bot = this.H - this.pb - 90, xs = [this.W * 0.22, this.W * 0.6]; for (var r = 0; r < 2; r++) for (var k = 0; k < 2; k++) this.pl.push({ x: xs[k], y: r ? bot : top + (bot - top) * 0.45, w: rnd(0.7, 1), rate: rnd(0.08, 0.13), splash: 0 }); },
    act: function (x, y) { for (var i = 0; i < this.pl.length; i++) { var p = this.pl[i]; if (Math.abs(x - p.x) < 60 && y > p.y - 150 && y < p.y + 40) { if (p.w < 0.6) this.good(1, p.x, p.y - 90, p.w < 0.25); p.w = 1; p.splash = 0.3; return; } } },
    step: function (dt) { var sp = 1 + Math.min(1.5, this.t * 0.015); for (var i = 0; i < this.pl.length; i++) { var p = this.pl[i]; p.w -= p.rate * sp * dt; if (p.splash > 0) p.splash -= dt; if (p.w <= 0) { p.w = 1; this.hurt(); if (this.state !== "play") return; } } },
    draw: function (now) {
      var c = this.ctx, low = null;
      for (var i = 0; i < this.pl.length; i++) { var p = this.pl[i], w = p.w, droop = (1 - w) * 1.1, sh = 50 + 40 * w, col = w > 0.4 ? "#3ddc84" : (w > 0.2 ? "#b5c34a" : "#a07a3a");
        c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(p.x, p.y - 10); var tx = p.x + Math.sin(droop) * sh, ty = p.y - 10 - Math.cos(droop) * sh; c.quadraticCurveTo(p.x, p.y - 10 - sh * 0.6, tx, ty); c.stroke();
        c.fillStyle = col; c.beginPath(); c.ellipse(p.x - 16, p.y - 40, 16, 7, -0.5 + droop, 0, TAU); c.fill(); c.beginPath(); c.ellipse(p.x + 16, p.y - 50, 16, 7, 0.5 + droop, 0, TAU); c.fill();
        for (var k = 0; k < 5; k++) dot(c, tx + Math.cos(k * TAU / 5) * 14, ty + Math.sin(k * TAU / 5) * 14, 9, w > 0.3 ? "#ff5fd2" : "#b88aa8"); dot(c, tx, ty, 11, "#ffd23f"); face(c, tx, ty, 10, w > 0.35 ? 1 : 2);
        fillR(c, p.x - 34, p.y - 12, 68, 46, 8, "#c8673d"); fillR(c, p.x - 40, p.y - 16, 80, 12, 5, "#d9784a");
        if (p.splash > 0) for (k = 0; k < 5; k++) dot(c, p.x + rnd(-30, 30), p.y - 120 + rnd(0, 60), 4, "#9fd8ff");
        if (!low || p.w < low.w) low = p; }
      if (low) this.ghost(low.x, low.y - 60, now);
    }
  });
  regD("plantas", "Regá las plantas", "Tocá las plantas que se están secando para regarlas.", "#3ddc84", Plantas, "garden");

  /* 18. Hormigas: aplastalas antes de que lleguen a la torta */
  function ant(c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.strokeStyle = "#2a1a12"; c.lineWidth = 2; for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 6, 0); c.lineTo(i * 8, 12); c.moveTo(i * 6, 0); c.lineTo(i * 8, -12); c.stroke(); } dot(c, -12, 0, 7, "#3a2418"); dot(c, 0, 0, 5, "#3a2418"); dot(c, 11, 0, 6, "#3a2418"); c.restore(); }
  var Hormigas = G("Hormigas", { jz: true,
    init: function () { this.an = []; this.sq = []; this.sp = 0.5; this.ky = this.cy; this.kx = this.cx - 20; },
    step: function (dt) {
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.6, 1.1) / (1 + Math.min(1.6, this.t * 0.02)); var a = rnd(0, TAU), R = Math.max(this.W, this.H) * 0.6; this.an.push({ x: this.kx + Math.cos(a) * R, y: this.ky + Math.sin(a) * R, v: rnd(55, 85) * (1 + Math.min(1, this.t * 0.01)), r: 16, wob: rnd(0, 6) }); }
      for (var i = this.an.length - 1; i >= 0; i--) { var n = this.an[i], dx = this.kx - n.x, dy = this.ky - n.y, d = Math.hypot(dx, dy); n.wob += dt * 10; n.x += dx / d * n.v * dt + Math.cos(n.wob) * 0.6; n.y += dy / d * n.v * dt; n.a = Math.atan2(dy, dx);
        if (d < 56) { this.an.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.sq.length - 1; i >= 0; i--) { this.sq[i].t -= dt; if (this.sq[i].t <= 0) this.sq.splice(i, 1); }
    },
    act: function (x, y) { var n = nearIn(this.an, x, y, 14); if (!n) return; this.an.splice(this.an.indexOf(n), 1); this.sq.push({ x: n.x, y: n.y, t: 1.2 }); this.good(1, n.x, n.y, false); },
    draw: function (now) {
      var c = this.ctx, x = this.kx, y = this.ky, i;
      dot(c, x, y + 20, 60, "#fff"); fillR(c, x - 46, y - 30, 92, 50, 10, "#ff9fc4"); fillR(c, x - 46, y - 36, 92, 14, 7, "#fff"); c.fillStyle = "#ffd23f"; c.fillRect(x - 3, y - 64, 6, 28); dot(c, x, y - 70, 6, "#ff9f1c");
      for (i = 0; i < this.sq.length; i++) { var s = this.sq[i]; c.globalAlpha = Math.min(1, s.t); dot(c, s.x, s.y, 12, "#3a2418"); c.globalAlpha = 1; }
      for (i = 0; i < this.an.length; i++) ant(c, this.an[i].x, this.an[i].y, this.an[i].a);
      if (this.an[0]) this.ghost(this.an[0].x, this.an[0].y, now);
    }
  });
  regD("hormigas", "Hormigas", "Aplastá las hormigas antes de que lleguen a la torta.", "#ff9fc4", Hormigas, "table");

  /* 19. Barcos piratas: el cañón tira para arriba; tocá para disparar y hundí los barcos */
  var Pirata = G("Pirata", { jz: true,
    init: function () { this.sh = []; this.bl = []; this.sp = 0.3; this.cool = 0; this.sea = [this.pt + 120, this.pt + 210, this.pt + 300]; },
    step: function (dt) {
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.1, 1.8) / (1 + Math.min(1, this.t * 0.012)); var row = ri(0, 3), dir = Math.random() < 0.5 ? 1 : -1; this.sh.push({ x: dir > 0 ? -60 : this.W + 60, y: this.sea[row], v: dir * rnd(70, 130) * (1 + Math.min(1, this.t * 0.012)), r: 40, sink: 0 }); }
      if (this.cool > 0) this.cool -= dt;
      var i, j; for (i = this.bl.length - 1; i >= 0; i--) { var b = this.bl[i]; b.y -= 760 * dt; if (b.y < this.pt) { this.bl.splice(i, 1); continue; }
        for (j = 0; j < this.sh.length; j++) { var s = this.sh[j]; if (!s.sink && Math.abs(b.y - s.y) < 26 && Math.abs(b.x - s.x) < 44) { s.sink = 0.6; this.bl.splice(i, 1); this.good(1, s.x, s.y, Math.abs(b.x - s.x) < 12); break; } } }
      for (i = this.sh.length - 1; i >= 0; i--) { var s2 = this.sh[i]; if (s2.sink) { s2.sink -= dt; if (s2.sink <= 0) this.sh.splice(i, 1); continue; } s2.x += s2.v * dt;
        if ((s2.v > 0 && s2.x > this.W + 70) || (s2.v < 0 && s2.x < -70)) { this.sh.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    act: function () { if (this.cool > 0 || this.bl.length) return; this.cool = 0.3; this.bl.push({ x: this.cx - 20, y: this.H - this.pb - 110 }); S.thump(false); },
    draw: function (now) {
      var c = this.ctx, i;
      for (i = 0; i < this.sh.length; i++) { var s = this.sh[i], k = s.sink ? 1 - s.sink / 0.6 : 0, d = s.v > 0 ? 1 : -1; c.save(); c.translate(s.x, s.y + k * 30); c.rotate(k * 0.6 * d); c.globalAlpha = 1 - k * 0.7;
        c.fillStyle = "#7a4a22"; c.beginPath(); c.moveTo(-44, 0); c.lineTo(44, 0); c.lineTo(32, 20); c.lineTo(-32, 20); c.fill(); c.fillStyle = "#5a3416"; c.fillRect(-2, -54, 4, 56);
        c.fillStyle = "#fff"; c.beginPath(); c.moveTo(2, -50); c.lineTo(2 + 30 * d, -14); c.lineTo(2, -14); c.fill(); c.fillStyle = "#222"; c.fillRect(-2, -62, -16 * d, 10); c.restore(); }
      for (i = 0; i < this.bl.length; i++) dot(c, this.bl[i].x, this.bl[i].y, 8, "#222");
      spCannon(c, this.cx - 20, this.H - this.pb - 70, -PI / 2);
      this.ghost(this.cx - 20, this.H - this.pb - 160, now);
    }
  });
  regD("pirata", "Barcos piratas", "Tocá para disparar el cañón y hundir los barcos.", "#7a4a22", Pirata, "sea");

  /* 20. Bolos (física): tocá dónde tirar la bocha y voltealos */
  var Bolos = G("Bolos", { jz: true, noRamp: true,
    init: function () { this.rack(); },
    rack: function () {
      var M = Matter; if (this.eng) M.Engine.clear(this.eng); var e = this.eng = M.Engine.create(); e.gravity.y = 0;
      this.pins = []; var top = this.pt + 110, cx = this.cx - 20, sp = 34;
      for (var r = 0; r < 4; r++) for (var k = 0; k <= r; k++) { var b = M.Bodies.circle(cx + (k - r / 2) * sp, top + r * sp * 0.9, 11, { frictionAir: 0.04, restitution: 0.6, density: 0.002 }); b.x0 = b.position.x; b.y0 = b.position.y; b.down = false; this.pins.push(b); }
      var wl = M.Bodies.rectangle(10, this.cy, 20, this.H, { isStatic: true }), wr = M.Bodies.rectangle(this.W - 70, this.cy, 20, this.H, { isStatic: true });
      M.Composite.add(e.world, this.pins.concat([wl, wr])); this.ball = null; this.throws = 2; this.wait = 0; this.left = this.pins.length;
    },
    act: function (x, y) {
      if (this.ball || this.throws <= 0 || this.wait > 0) return; var M = Matter, sx = this.cx - 20, sy = this.H - this.pb - 70, dx = x - sx, dy = Math.min(-80, y - sy), d = Math.hypot(dx, dy);
      var b = this.ball = M.Bodies.circle(sx, sy, 18, { frictionAir: 0.004, density: 0.02, restitution: 0.2 }); M.Composite.add(this.eng.world, b); M.Body.setVelocity(b, { x: dx / d * 17, y: dy / d * 17 }); this.throws--; sfx(140, 0.2, "sine", 0.12, 0.7);
    },
    step: function (dt) {
      var M = Matter, n = Math.max(1, Math.round(dt * 60)); for (var k = 0; k < n; k++) M.Engine.update(this.eng, 1000 / 60);
      for (var i = 0; i < this.pins.length; i++) { var p = this.pins[i]; if (!p.down && Math.hypot(p.position.x - p.x0, p.position.y - p.y0) > 14) { p.down = true; this.left--; this.add(1); this.burst(p.position.x, p.position.y, "#fff", 4); S.thump(false); } }
      if (this.ball && (this.ball.position.y < this.pt - 20 || this.ball.speed < 0.3)) { M.Composite.remove(this.eng.world, this.ball); this.ball = null; this.wait = 0.8; }
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) {
        if (this.left <= 0) { this.good(this.throws === 1 ? 5 : 2, this.cx - 20, this.pt + 150, this.throws === 1); this.rack(); }
        else if (this.throws <= 0) { if (this.left > 3) this.hurt(); if (this.state === "play") this.rack(); } } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      fillR(c, 20, this.pt + 40, this.W - 100, this.H - this.pt - this.pb - 40, 10, "#d9a066"); c.fillStyle = "#c48a50"; for (i = 0; i < 6; i++) c.fillRect(40 + i * (this.W - 140) / 5, this.pt + 40, 3, this.H);
      for (i = 0; i < this.pins.length; i++) { var p = this.pins[i]; if (p.down && p.position.y < 0) continue; c.globalAlpha = p.down ? 0.55 : 1; dot(c, p.position.x, p.position.y, 11, "#fff"); dot(c, p.position.x, p.position.y, 5, "#ff4d6d"); c.globalAlpha = 1; }
      var bx = this.ball ? this.ball.position.x : this.cx - 20, by = this.ball ? this.ball.position.y : this.H - this.pb - 70;
      if (this.ball || (this.throws > 0 && this.wait <= 0)) { dot(c, bx, by, 18, "#3a3a46"); dot(c, bx - 5, by - 5, 3, "#111"); dot(c, bx + 4, by - 6, 3, "#111"); dot(c, bx, by + 2, 3, "#111"); }
      for (i = 0; i < this.throws; i++) dot(c, 34 + i * 22, this.H - this.pb - 30, 7, "#3a3a46");
      this.ghost(this.cx - 20, this.pt + 140, now);
    }
  });
  regD("bolos", "Bolos", "Tocá dónde tirar la bocha. Voltealos todos con dos tiros.", "#d9a066", Bolos, "lane");
