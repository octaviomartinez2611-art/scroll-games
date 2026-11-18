  /* ---------- 100 juegos nuevos, tanda 5 (segunda mitad) ---------- */

  /* 91. Papilla: tocá para mandar la cuchara, que llegue con la boca abierta */
  var Papilla = G("Papilla", { jz: true,
    init: function () { this.bx = this.W - 150; this.by = this.cy - 20; this.per = 1.5; this.ph = 0.4; this.sp = null; this.hungry = 0; this.splat = 0; },
    open: function () { var k = this.ph % this.per; return k < 0.55; },
    act: function () { if (this.sp) return; this.sp = { t: 0 }; sfx(600, 0.2, "sine", 0.04, 0.6); },
    step: function (dt) {
      this.ph += dt; if (this.splat > 0) this.splat -= dt; this.hungry += dt;
      if (this.sp) { this.sp.t += dt; if (this.sp.t >= 0.45) { var k = this.ph % this.per; if (k < 0.55) { this.good(1, this.bx, this.by - 70, k > 0.12 && k < 0.42); this.hungry = 0; if (this.score % 5 === 0) this.per = Math.max(0.9, this.per - 0.06); } else { this.splat = 0.6; this.hurt(); } this.sp = null; } }
      if (this.hungry > 4.5) { this.hungry = 0; this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, bx = this.bx, by = this.by, open = this.open();
      fillR(c, bx - 60, by + 40, 120, 140, 16, "#ff9f1c"); fillR(c, bx - 80, by + 60, 160, 16, 6, "#c8673d"); c.fillStyle = "#c8673d"; c.fillRect(bx - 50, by + 180, 10, 120); c.fillRect(bx + 40, by + 180, 10, 120);
      dot(c, bx, by, 50, "#ffcc99"); dot(c, bx - 18, by - 12, 7, "#222"); dot(c, bx + 18, by - 12, 7, "#222"); dot(c, bx - 30, by + 6, 8, "rgba(255,120,140,0.5)"); dot(c, bx + 30, by + 6, 8, "rgba(255,120,140,0.5)");
      if (open) { c.fillStyle = "#7a2030"; c.beginPath(); c.ellipse(bx, by + 22, 16, 13, 0, 0, TAU); c.fill(); } else { c.strokeStyle = "#7a2030"; c.lineWidth = 5; c.beginPath(); c.moveTo(bx - 12, by + 22); c.lineTo(bx + 12, by + 22); c.stroke(); }
      if (this.splat > 0) { dot(c, bx - 20, by + 14, 12, "#c8e86a"); dot(c, bx + 14, by + 26, 9, "#c8e86a"); }
      var sx0 = 60, sy0 = this.cy + 140, k = this.sp ? this.sp.t / 0.45 : 0, sx = sx0 + (bx - 20 - sx0) * k, sy = sy0 + (by + 22 - sy0) * k - Math.sin(k * PI) * 80;
      c.save(); c.translate(sx, sy); c.rotate(-0.4 + k * 0.4); c.fillStyle = "#c9ccd6"; c.fillRect(-60, -3, 50, 6); c.beginPath(); c.ellipse(0, 0, 16, 10, 0, 0, TAU); c.fill(); dot(c, 0, -2, 7, "#c8e86a"); c.fillStyle = "#4dc3ff"; c.beginPath(); c.moveTo(-40, 0); c.lineTo(-30, -18); c.lineTo(-24, 0); c.fill(); c.restore();
      fillR(c, 30, this.pt + 30, 120 * Math.max(0, 1 - this.hungry / 4.5), 10, 5, this.hungry > 3 ? "#ff4d6d" : "rgba(255,255,255,0.5)");
      if (!this.sp) this.ghost(this.cx - 20, this.cy + 200, now);
    }
  });
  regD("papilla", "Papilla", "Tocá para mandar la cuchara. Que llegue cuando abre la boca.", "#c8e86a", Papilla, "kitchen");

  /* 92. Tirolesa: tocá para soltarte y caer en la pileta */
  var Tirolesa = G("Tirolesa", { jz: true,
    init: function () { this.ax = 20; this.ay = this.pt + 60; this.bx = this.W - 90; this.byy = this.cy + 20; this.gy = this.H - this.pb - 60; this.run(); },
    run: function () { this.k = 0; this.fly = null; this.wait = 0; this.v = 0.32 * (1 + Math.min(0.9, this.score * 0.03)); this.px = rnd(60, this.W - 160); },
    act: function () { if (this.fly || this.wait) return; var L = Math.hypot(this.bx - this.ax, this.byy - this.ay), sp = this.v * L * (0.6 + this.k * 0.8), ux = (this.bx - this.ax) / L, uy = (this.byy - this.ay) / L; this.fly = { x: this.ax + (this.bx - this.ax) * this.k, y: this.ay + (this.byy - this.ay) * this.k + 30, vx: ux * sp, vy: uy * sp }; sfx(500, 0.06, "triangle", 0.05, 0.7); },
    step: function (dt) {
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0 && this.state === "play") this.run(); return; }
      if (this.fly) { var f = this.fly; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y >= this.gy) { var d = Math.abs(f.x - this.px); this.fly = null; this.wait = 0.7; if (d < 55) { this.burst(this.px, this.gy, "#bfe9f2", 10); this.good(d < 16 ? 2 : 1, this.px, this.gy - 60, d < 16); } else { this.burst(f.x, this.gy, "#c8873d", 8); this.hurt(); } } return; }
      this.k += this.v * dt * (0.6 + this.k * 0.8); if (this.k >= 1) { this.k = 1; this.wait = 0.6; this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.gy;
      c.fillStyle = "#2fb36b"; c.fillRect(0, gy, this.W, 80); fillR(c, this.px - 60, gy - 6, 120, 30, 12, "#4dc3ff"); c.fillStyle = "rgba(255,255,255,0.4)"; c.fillRect(this.px - 40, gy + 2, 30, 4); c.fillRect(this.px + 10, gy + 8, 30, 4);
      c.fillStyle = "#7a4a22"; c.fillRect(this.ax - 6, this.ay - 20, 12, gy - this.ay + 20); c.fillRect(this.bx - 6, this.byy - 10, 12, gy - this.byy + 10);
      c.strokeStyle = "#e6e8ee"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.ax, this.ay); c.lineTo(this.bx, this.byy); c.stroke();
      var x, y; if (this.fly) { x = this.fly.x; y = this.fly.y; } else { x = this.ax + (this.bx - this.ax) * this.k; y = this.ay + (this.byy - this.ay) * this.k + 30; c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y - 14); c.stroke(); }
      if (!this.wait || this.fly) kid(c, x, y, "#ff4d6d", 12);
      if (!this.fly && !this.wait) this.ghost(this.cx - 20, gy + 50, now);
    }
  });
  regD("tirolesa", "Tirolesa", "Tocá para soltarte y caer en la pileta.", "#4dc3ff", Tirolesa, "forest");

  /* 93. Papa caliente: tocá para pasar la papa de mano antes de quemarte */
  var Papa = G("Papa", { jz: true,
    init: function () { this.side = 0; this.heat = 0; this.fly = 0; this.ft = 0.45; this.drop = 0; },
    hx: function (s) { return s ? this.cx + 70 : this.cx - 110; },
    act: function () { if (this.drop > 0) return; if (this.fly > 0) { this.drop = 0.6; this.fly = 0; this.hurt(); return; } this.fly = this.ft; this.heat = 0; sfx(400, 0.05, "triangle", 0.05, 1.5); },
    step: function (dt) {
      if (this.drop > 0) { this.drop -= dt; return; }
      if (this.fly > 0) { this.fly -= dt; if (this.fly <= 0) { this.fly = 0; this.side = 1 - this.side; this.add(1); this.ft = Math.max(0.28, 0.45 - this.score * 0.004); S.thump(false); } return; }
      this.heat += dt / Math.max(0.6, 1.3 - this.score * 0.01); if (this.heat >= 1) { this.burst(this.hx(this.side), this.cy + 60, "#ff9f1c", 8); this.heat = 0; this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, y = this.cy + 80, i;
      for (i = 0; i < 2; i++) { var hx = this.hx(i), hot = i === this.side && !this.fly ? this.heat : 0; fillR(c, hx - 34, y, 68, 34, 16, hot > 0.6 ? "#ff8a7a" : "#ffcc99"); for (var f = 0; f < 4; f++) fillR(c, hx - 30 + f * 16, y - 18, 12, 26, 6, hot > 0.6 ? "#ff8a7a" : "#ffcc99"); fillR(c, hx - 20, y + 30, 40, 80, 10, "#4dc3ff"); }
      var px, py; if (this.fly > 0) { var k = 1 - this.fly / this.ft, a = this.hx(this.side), b = this.hx(1 - this.side); px = a + (b - a) * k; py = y - 20 - Math.sin(k * PI) * 140; } else if (this.drop > 0) { px = this.cx - 20; py = y + 120; } else { px = this.hx(this.side); py = y - 20; }
      c.fillStyle = "#c8873d"; c.beginPath(); c.ellipse(px, py, 26, 18, 0.3, 0, TAU); c.fill(); dot(c, px - 8, py - 4, 3, "#8a5a33"); dot(c, px + 10, py + 4, 3, "#8a5a33");
      if (!this.fly && !this.drop) { for (i = 0; i < 3; i++) { var sy = py - 30 - ((now / 8 + i * 20) % 40); c.strokeStyle = "rgba(255,255,255," + (0.2 + this.heat * 0.5) + ")"; c.lineWidth = 3; c.beginPath(); c.moveTo(px - 10 + i * 10, sy); c.quadraticCurveTo(px - 4 + i * 10, sy - 8, px - 10 + i * 10, sy - 16); c.stroke(); }
        fillR(c, this.hx(this.side) - 34, y + 120, 68 * this.heat, 8, 4, this.heat > 0.7 ? "#ff4d6d" : "#ffd23f"); this.ghost(this.cx - 20, y + 160, now); }
    }
  });
  regD("papa", "Papa caliente", "Tocá para pasar la papa a la otra mano antes de quemarte. No toques con la papa en el aire.", "#c8873d", Papa, "kitchen");

  /* 94. Rieles: arrastrá para abrir o cerrar las piernas */
  var Rieles = G("Rieles", { jz: true, ctl: "drag",
    init: function () { this.sw = 60; this.tw = 60; this.py = this.H - this.pb - 130; this.ob = []; this.sp = 0.8; },
    drag: function (x) { this.tw = clamp(Math.abs(x - (this.cx - 20)) * 2, 30, 240); },
    step: function (dt) {
      this.sw += (this.tw - this.sw) * Math.min(1, dt * 14); var v = 190 * (1 + Math.min(1.1, this.t * 0.011));
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.4) * 190 / v; var wide = Math.random() < 0.5; this.ob.push({ y: this.pt - 40, wide: wide, w: wide ? rnd(140, 220) : rnd(50, 80), len: wide ? 120 : 20 }); }
      for (var i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i]; o.y += v * dt;
        if (!o.done && o.y + o.len / 2 > this.py - 10) { var ok = o.wide ? this.sw >= o.w - 20 : this.sw <= o.w - 6; if (o.wide && o.y - o.len / 2 > this.py + 10) { o.done = 1; if (!o.bad) this.good(1, this.cx - 20, this.py - 60, Math.abs(this.sw - o.w) < 14); } else if (!o.wide && o.y > this.py) { o.done = 1; if (ok) this.good(1, this.cx - 20, this.py - 60, false); else { this.burst(this.cx - 20, this.py, "#fff", 8); this.hurt(); if (this.state !== "play") return; } }
          if (o.wide && !ok && !o.bad) { o.bad = 1; this.burst(this.cx - 20, this.py, "#fff", 8); this.hurt(); if (this.state !== "play") return; } }
        if (o.y > this.H + 140) this.ob.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, i;
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i];
        if (o.wide) { c.fillStyle = "rgba(0,0,0,0.45)"; c.fillRect(x - o.w / 2 + 10, o.y - o.len / 2, o.w - 20, o.len); fillR(c, x - o.w / 2 - 6, o.y - o.len / 2 - 20, 16, o.len + 40, 8, "#c9ccd6"); fillR(c, x + o.w / 2 - 10, o.y - o.len / 2 - 20, 16, o.len + 40, 8, "#c9ccd6"); }
        else { fillR(c, 10, o.y - 14, x - o.w / 2 - 10, 28, 8, "#ff4d6d"); fillR(c, x + o.w / 2, o.y - 14, this.W - 80 - x - o.w / 2, 28, 8, "#ff4d6d"); } }
      var w = this.sw, py = this.py; c.strokeStyle = "#3a3a46"; c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 6, py - 30); c.lineTo(x - w / 2, py + 10); c.moveTo(x + 6, py - 30); c.lineTo(x + w / 2, py + 10); c.stroke(); c.lineCap = "butt";
      fillR(c, x - w / 2 - 16, py + 6, 30, 12, 6, "#ffd23f"); fillR(c, x + w / 2 - 14, py + 6, 30, 12, 6, "#ffd23f");
      fillR(c, x - 16, py - 80, 32, 54, 14, "#c77dff"); dot(c, x, py - 94, 14, "#ffcc99"); face(c, x, py - 94, 12, 1);
      var n = null; for (i = 0; i < this.ob.length; i++) if (!this.ob[i].done) { n = this.ob[i]; break; } if (n) this.ghost(n.wide ? x + n.w / 2 : x + 30, py + 70, now);
    }
  });
  regD("rieles", "Rieles", "Arrastrá de costado para abrir o cerrar las piernas. Abiertas en los rieles, cerradas en las puertas.", "#c77dff", Rieles, "city");

  /* 95. Gelatina: mantené para ponerte alta y flaca, soltá para baja y ancha */
  var Gelatina = G("Gelatina", { jz: true, ctl: "hold",
    init: function () { this.gx = this.W * 0.28; this.gy = this.H - this.pb - 80; this.k = 0; this.wl = []; this.sp = 0.8; },
    press: function () {}, release: function () {},
    step: function (dt) {
      this.k += ((this.holding ? 1 : 0) - this.k) * Math.min(1, dt * 12); var v = 170 * (1 + Math.min(1.2, this.t * 0.012));
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.1, 1.7) * 170 / v; this.wl.push({ x: this.W + 20, tall: Math.random() < 0.5 }); }
      for (var i = this.wl.length - 1; i >= 0; i--) { var w = this.wl[i], px = w.x; w.x -= v * dt;
        if (px > this.gx && w.x <= this.gx) { var ok = w.tall ? this.k > 0.6 : this.k < 0.4; if (ok) this.good(1, this.gx, this.gy - 160, Math.abs(this.k - (w.tall ? 1 : 0)) < 0.1); else { w.hit = 1; this.burst(this.gx, this.gy - 40, "#7ee8a8", 10); this.hurt(); if (this.state !== "play") return; } }
        if (w.x < -60) this.wl.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.gy, i;
      c.fillStyle = "#5a5f6e"; c.fillRect(0, gy, this.W, 80);
      var w = 90 - this.k * 50, h = 50 + this.k * 70, wob = Math.sin(now / 90) * 3;
      for (i = 0; i < this.wl.length; i++) { var o = this.wl[i], hw = o.tall ? 40 : 100, hh = o.tall ? 130 : 60, top = this.pt + 40;
        c.fillStyle = o.hit ? "#ff8fa3" : "#ff4d6d"; c.fillRect(o.x - 70, top, 140, gy - hh - top); c.fillRect(o.x - 70, gy - hh, 70 - hw / 2, hh); c.fillRect(o.x + hw / 2, gy - hh, 70 - hw / 2, hh);
        c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(o.x - hw / 2, gy - hh, hw, hh); c.strokeStyle = "#fff"; c.lineWidth = 3; c.setLineDash([8, 6]); c.strokeRect(o.x - hw / 2, gy - hh, hw, hh); c.setLineDash([]); }
      fillR(c, this.gx - w / 2 + wob, gy - h, w - wob * 2, h, 14, "#7ee8a8"); dot(c, this.gx - 10, gy - h + 18, 5, "#222"); dot(c, this.gx + 10, gy - h + 18, 5, "#222"); c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(this.gx - w / 2 + 8, gy - h + 8, 6, h * 0.4);
      var n = null; for (i = 0; i < this.wl.length; i++) if (this.wl[i].x > this.gx) { n = this.wl[i]; break; } if (n && n.x < this.gx + 260) this.ghost(this.cx - 20, gy + 50, now);
    }
  });
  regD("gelatina", "Gelatina", "Mantené para ponerte alta y flaca. Soltá para ponerte baja y ancha. Pasá por el hueco.", "#7ee8a8", Gelatina, "kitchen");

  /* 96. Jabón: deslizá de costado para cortar el jabón en fetas */
  var Jabon = G("Jabon", { jz: true, ctl: "drag",
    init: function () { this.lv = 0; this.bar(); this.cur = []; },
    bar: function () { this.left = 6; this.T = Math.max(3, 6 - this.lv * 0.3); this.tl = this.T; this.sx = null; this.col = ["#ff9fd0", "#9fe8ff", "#c8ffa0", "#ffe08a"][this.lv % 4]; },
    drag: function (x) { var a = this.cx - 90, b = this.cx + 50; if (this.sx == null) this.sx = x; if (((this.sx < a + 20 && x > b - 20) || (this.sx > b - 20 && x < a + 20)) && !(this.ccd > 0)) { this.sx = x; this.ccd = 0.12; this.left--; this.add(1); this.cur.push({ x: this.cx - 20, y: this.cy - 30, vx: rnd(-120, 120), vy: -rnd(200, 300), r: 0, col: this.col }); sfx(300 + rnd(0, 200), 0.08, "triangle", 0.04, 1.6); if (this.left <= 0) { this.good(3, this.cx - 20, this.cy - 140, this.tl > this.T * 0.4); this.lv++; this.bar(); } } },
    release: function () { this.sx = null; },
    step: function (dt) {
      if (this.ccd > 0) this.ccd -= dt; if (!this.holding) this.sx = null; this.tl -= dt; if (this.tl <= 0) { this.hurt(); if (this.state === "play") this.bar(); }
      for (var i = this.cur.length - 1; i >= 0; i--) { var q = this.cur[i]; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += dt * 8; if (q.y > this.H) this.cur.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, y = this.cy, i, h = 24 + this.left * 14;
      fillR(c, x - 110, y + 30, 220, 20, 8, "#c8873d");
      fillR(c, x - 70, y + 30 - h, 140, h, 14, this.col); c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(x - 60, y + 30 - h + 8, 40, 6);
      for (i = 0; i < this.cur.length; i++) { var q = this.cur[i]; c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.strokeStyle = q.col; c.lineWidth = 8; c.beginPath(); c.arc(0, 0, 14, 0, PI * 1.5); c.stroke(); c.restore(); }
      var k = Math.max(0, this.tl / this.T); fillR(c, x - 110, y + 70, 220 * k, 12, 6, k < 0.3 ? "#ff4d6d" : "#ffd23f");
      var g = (now / 700) % 1; this.ghost(x - 80 + Math.abs(g * 2 - 1) * 140, y + 130, now);
    }
  });
  regD("jabon", "Jabón", "Deslizá de un lado al otro para cortar el jabón antes de que se acabe la barra.", "#ff9fd0", Jabon, "table");

  /* 97. Subte: tocá cuando la puerta abierta pasa frente a vos */
  var Subte = G("Subte", { jz: true,
    init: function () { this.px = this.cx - 20; this.ty = this.cy; this.train(); },
    train: function () { this.tx = this.W + 40; this.v = rnd(110, 150) * (1 + Math.min(1, this.score * 0.03)); this.doors = []; var n = 3, len = 560; for (var i = 0; i < n; i++) this.doors.push(60 + i * (len - 120) / (n - 1) + rnd(-20, 20)); this.len = len; this.boarded = 0; this.wait = 0; },
    act: function () { if (this.boarded || this.wait) return; for (var i = 0; i < this.doors.length; i++) { var dx = this.tx + this.doors[i]; if (Math.abs(dx - this.px) < 22) { this.boarded = 1; this.good(1, this.px, this.ty - 110, Math.abs(dx - this.px) < 7); return; } } this.wait = 0.5; this.hurt(); },
    step: function (dt) {
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.wait = 0; }
      this.tx -= this.v * dt; if (this.tx + this.len < -40) { if (!this.boarded) { this.hurt(); if (this.state !== "play") return; } this.train(); }
    },
    draw: function (now) {
      var c = this.ctx, ty = this.ty, i;
      c.fillStyle = "#5a5f6e"; c.fillRect(0, ty + 70, this.W, 140); c.fillStyle = "#ffd23f"; c.fillRect(0, ty + 70, this.W, 8);
      fillR(c, this.tx, ty - 90, this.len, 150, 18, "#c9ccd6"); c.fillStyle = "#4dc3ff"; c.fillRect(this.tx, ty - 50, this.len, 10);
      for (i = 0; i < this.doors.length; i++) { var dx = this.tx + this.doors[i]; fillR(c, dx - 22, ty - 70, 44, 128, 4, "#2a2a33"); fillR(c, dx - 40, ty - 70, 14, 60, 4, "#bfe9f2"); fillR(c, dx + 26, ty - 70, 14, 60, 4, "#bfe9f2"); }
      for (i = 0; i < 5; i++) { var wx = this.tx + 30 + i * 110; if (this.doors.some(function (d) { return Math.abs(this.tx + d - wx) < 60; }, this)) continue; fillR(c, wx, ty - 70, 50, 40, 6, "#bfe9f2"); }
      if (!this.boarded) { kid(c, this.px, ty + 110, "#ff4d6d", 14); } else { kid(c, this.tx + this.doors[0] + 0, ty + 10, "#ff4d6d", 12); }
      if (!this.boarded) this.ghost(this.px, ty + 170, now);
    }
  });
  regD("subte", "Subte", "Tocá cuando una puerta abierta pasa justo frente a vos.", "#4dc3ff", Subte, "city");

  /* 98. Fantasma: mantené para atravesar las paredes, soltá para comer caramelos */
  var Fantasma = G("Fantasma", { jz: true, ctl: "hold",
    init: function () { this.fx = this.W * 0.28; this.fy = this.cy; this.en = 1; this.ob = []; this.sp = 0.6; },
    press: function () {}, release: function () {},
    ghosty: function () { return this.holding && this.en > 0; },
    step: function (dt) {
      var gh = this.ghosty(); this.en = clamp(this.en + (gh ? -0.6 : 0.35) * dt, 0, 1); var v = 170 * (1 + Math.min(1.2, this.t * 0.012));
      this.fy = this.cy + Math.sin(this.t * 2) * 20;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.2) * 170 / v; this.ob.push({ x: this.W + 20, wall: Math.random() < 0.5, y: this.cy + rnd(-30, 30) }); }
      for (var i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], px = o.x; o.x -= v * dt;
        if (px > this.fx && o.x <= this.fx) { if (o.wall) { if (gh) this.add(1); else { o.hit = 1; this.burst(this.fx, this.fy, "#fff", 8); this.hurt(); if (this.state !== "play") return; } } else if (!gh) { o.eat = 1; this.good(1, this.fx, this.fy - 60, false); } }
        if (o.x < -60) this.ob.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, gh = this.ghosty();
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i]; if (o.wall) { fillR(c, o.x - 22, this.pt + 40, 44, this.H - this.pt - this.pb - 60, 4, o.hit ? "#ff8fa3" : "#c8673d"); c.fillStyle = "rgba(0,0,0,0.15)"; for (var r = 0; r < 14; r++) c.fillRect(o.x - 22 + (r % 2) * 22, this.pt + 40 + r * 40, 22, 3); } else if (!o.eat) { dot(c, o.x, o.y, 13, "#ff5fa2"); c.fillStyle = "#ff5fa2"; c.beginPath(); c.moveTo(o.x - 12, o.y); c.lineTo(o.x - 26, o.y - 9); c.lineTo(o.x - 26, o.y + 9); c.fill(); c.beginPath(); c.moveTo(o.x + 12, o.y); c.lineTo(o.x + 26, o.y - 9); c.lineTo(o.x + 26, o.y + 9); c.fill(); } }
      c.globalAlpha = gh ? 0.4 : 1; var x = this.fx, y = this.fy; c.fillStyle = "#f4f4f8"; c.beginPath(); c.arc(x, y - 10, 30, PI, TAU); c.lineTo(x + 30, y + 26); for (i = 0; i < 4; i++) { c.lineTo(x + 22 - i * 15, y + 16 + (i % 2) * 10); } c.lineTo(x - 30, y + 26); c.fill(); dot(c, x - 10, y - 12, 5, "#222"); dot(c, x + 10, y - 12, 5, "#222"); c.globalAlpha = 1;
      fillR(c, 30, this.H - this.pb - 40, (this.W - 120) * this.en, 12, 6, this.en < 0.3 ? "#ff4d6d" : "#c77dff");
      var n = null; for (i = 0; i < this.ob.length; i++) if (this.ob[i].x > this.fx) { n = this.ob[i]; break; } if (n && n.wall && n.x < this.fx + 200) this.ghost(this.cx - 20, this.H - this.pb - 80, now);
    }
  });
  regD("fantasma", "Fantasma", "Mantené para atravesar las paredes. Soltá para comer los caramelos.", "#c77dff", Fantasma, "cave");

  /* 99. Jirafa: mantené para estirar el cuello hasta la hoja, soltá antes de las espinas */
  var Jirafa = G("Jirafa", { jz: true, ctl: "hold",
    init: function () { this.jx = this.cx - 50; this.base = this.H - this.pb - 170; this.n = 0; this.leaf(); },
    leaf: function () { this.ly = rnd(this.pt + 180, this.base - 80); this.lt = Math.max(2.2, 4 - this.score * 0.04); this.ate = 0; },
    press: function () {}, release: function () {},
    step: function (dt) {
      var top = this.base - this.n; this.n = this.holding ? this.n + 230 * dt : Math.max(0, this.n - 500 * dt); var hy = this.base - this.n;
      if (!this.ate && Math.abs(hy - this.ly) < 16) { this.ate = 1; this.good(1, this.jx + 40, this.ly - 30, Math.abs(hy - this.ly) < 6); this.lt = 99; }
      if (hy < this.ly - 70) { this.n = 0; this.holding = false; this.burst(this.jx, this.ly - 80, "#7a4a22", 6); this.hurt(); if (this.state !== "play") return; this.leaf(); return; }
      if (this.ate && this.n <= 0) this.leaf();
      this.lt -= dt; if (this.lt <= 0) { this.hurt(); if (this.state === "play") this.leaf(); }
    },
    draw: function (now) {
      var c = this.ctx, jx = this.jx, hy = this.base - this.n, i;
      c.fillStyle = "#7a4a22"; c.fillRect(jx + 30, this.ly - 70, this.W, 10); c.fillStyle = "#c9ccd6"; for (i = 0; i < 10; i++) { c.beginPath(); c.moveTo(jx + 30 + i * 22, this.ly - 60); c.lineTo(jx + 40 + i * 22, this.ly - 44); c.lineTo(jx + 50 + i * 22, this.ly - 60); c.fill(); }
      c.fillStyle = "#7a4a22"; c.fillRect(jx + 50, this.ly + 4, this.W, 6); if (!this.ate) { c.fillStyle = "#3ddc84"; c.beginPath(); c.ellipse(jx + 44, this.ly, 18, 10, -0.3, 0, TAU); c.fill(); }
      fillR(c, jx - 50, this.base + 20, 110, 70, 30, "#ffd23f"); c.fillStyle = "#c8873d"; c.fillRect(jx - 40, this.base + 80, 12, 70); c.fillRect(jx + 34, this.base + 80, 12, 70);
      fillR(c, jx - 12, hy, 26, this.base + 40 - hy, 12, "#ffd23f"); c.fillStyle = "#c8873d"; for (i = 0; hy + 20 + i * 40 < this.base + 30; i++) dot(c, jx + (i % 2 ? 4 : -4), hy + 30 + i * 40, 6, "#c8873d");
      fillR(c, jx - 14, hy - 22, 50, 28, 14, "#ffd23f"); dot(c, jx + 2, hy - 14, 4, "#222"); c.fillStyle = "#c8873d"; c.fillRect(jx - 8, hy - 36, 4, 14); c.fillRect(jx + 4, hy - 36, 4, 14);
      fillR(c, 30, this.pt + 30, 120 * Math.max(0, Math.min(1, this.lt / 4)), 10, 5, this.lt < 1.2 ? "#ff4d6d" : "rgba(255,255,255,0.5)");
      if (!this.ate && !this.holding) this.ghost(this.cx - 20, this.H - this.pb - 60, now);
    }
  });
  regD("jirafa", "Jirafa", "Mantené para estirar el cuello hasta la hoja. Soltá antes de las espinas.", "#ffd23f", Jirafa, "desert");

  /* 100. Helado: tocá las gotas antes de que se caigan */
  var Helado = G("Helado", { jz: true,
    init: function () { this.hx = this.cx - 20; this.hy = this.cy - 40; this.dr = []; this.sp = 0.5; },
    act: function (x, y) { for (var i = 0; i < this.dr.length; i++) { var d = this.dr[i], tx = this.hx + Math.cos(d.a) * 70, ty = this.hy + Math.sin(d.a) * 50 + d.len; if (Math.hypot(x - tx, y - ty) < 36) { this.dr.splice(i, 1); this.good(1, tx, ty, d.len < 20); sfx(900, 0.05, "sine", 0.04, 1.4); return; } } },
    step: function (dt) {
      var sp = 1 + Math.min(1.5, this.t * 0.015); this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.6, 1.1) / sp; this.dr.push({ a: rnd(0.2, PI - 0.2), len: 0, v: rnd(30, 45) * sp }); }
      for (var i = this.dr.length - 1; i >= 0; i--) { var d = this.dr[i]; d.len += d.v * dt; if (d.len > 60) { this.dr.splice(i, 1); this.burst(this.hx + Math.cos(d.a) * 70, this.H - this.pb - 40, "#ff9fd0", 5); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.hx, y = this.hy, i;
      c.fillStyle = "#e0a95a"; c.beginPath(); c.moveTo(x - 60, y + 30); c.lineTo(x + 60, y + 30); c.lineTo(x, y + 230); c.fill(); c.strokeStyle = "#c8873d"; c.lineWidth = 3; for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 24, y + 30); c.lineTo(x + i * 6, y + 200); c.stroke(); }
      dot(c, x, y - 30, 64, "#ff9fd0"); dot(c, x - 40, y + 6, 40, "#ff9fd0"); dot(c, x + 40, y + 6, 40, "#ff9fd0"); dot(c, x, y + 14, 40, "#ff9fd0"); dot(c, x, y - 100, 14, "#ff4d6d");
      for (i = 0; i < this.dr.length; i++) { var d = this.dr[i], tx = x + Math.cos(d.a) * 70, ty = y + Math.sin(d.a) * 50; fillR(c, tx - 9, ty - 4, 18, d.len + 8, 9, "#ff9fd0"); dot(c, tx, ty + d.len, 11, "#ff9fd0"); }
      var b = null; for (i = 0; i < this.dr.length; i++) if (!b || this.dr[i].len > b.len) b = this.dr[i]; if (b) this.ghost(x + Math.cos(b.a) * 70, y + Math.sin(b.a) * 50 + b.len + 30, now);
    }
  });
  regD("helado", "Helado", "Tocá las gotas de helado antes de que se caigan.", "#ff9fd0", Helado, "beach");
