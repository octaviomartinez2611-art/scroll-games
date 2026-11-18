  /* ---------- 100 juegos nuevos, tanda 5 (primera mitad) ---------- */

  /* 81. Torre: tocá para soltar el bloque arriba de la torre */
  var Torre = G("Torre", { jz: true, noRamp: true,
    init: function () { this.gy = this.H - this.pb - 50; this.hx = this.cx - 20; this.tt = 0; this.build(); },
    build: function () {
      var M = Matter; if (this.eng) M.Engine.clear(this.eng); var e = this.eng = M.Engine.create(); e.gravity.y = 1;
      this.base = M.Bodies.rectangle(this.cx - 20, this.gy + 10, 120, 20, { isStatic: true, friction: 1 }); M.Composite.add(e.world, [this.base]);
      this.bk = []; this.fall = null; this.wait = 0; this.topY = this.gy;
    },
    hook: function () { var w = 1.8 + Math.min(1.6, this.score * 0.05), a = Math.sin(this.tt * w) * 0.6, L = 120; return { x: this.hx + Math.sin(a) * L, y: this.pt + 30 + Math.cos(a) * L, vx: Math.cos(a) * L * 0.6 * w * Math.cos(this.tt * w) }; },
    act: function () { if (this.fall || this.wait) return; var M = Matter, h = this.hook(); var b = M.Bodies.rectangle(h.x, h.y + 28, 70, 38, { friction: 0.9, density: 0.002, restitution: 0 }); b.col = ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84", "#c77dff"][this.bk.length % 5]; M.Body.setVelocity(b, { x: 0, y: 0 }); M.Composite.add(this.eng.world, b); this.fall = b; this.ft = 0; },
    step: function (dt) {
      var M = Matter, n = Math.max(1, Math.round(dt * 60)), i; for (var k = 0; k < n; k++) M.Engine.update(this.eng, 1000 / 60); this.tt += dt;
      for (i = this.bk.length - 1; i >= 0; i--) if (this.bk[i].position.y > this.gy + 60) { M.Composite.remove(this.eng.world, this.bk[i]); this.bk.splice(i, 1); this.burst(this.cx - 20, this.gy, "#fff", 8); this.hurt(); if (this.state !== "play") return; }
      if (this.fall) { this.ft += dt; var f = this.fall;
        if (f.position.y > this.gy + 60) { M.Composite.remove(this.eng.world, f); this.fall = null; this.hurt(); return; }
        if (this.ft > 0.5 && f.speed < 0.25) { this.bk.push(f); this.fall = null; this.good(1, f.position.x, f.position.y - 40, Math.abs(f.position.x - (this.bk.length > 1 ? this.bk[this.bk.length - 2].position.x : this.cx - 20)) < 8); S.thump(false);
          if (this.bk.length >= 7) { this.good(5, this.cx - 20, this.pt + 120, true); this.wait = 0.8; } } }
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; this.build(); } }
    },
    draw: function (now) {
      var c = this.ctx, i, h = this.hook();
      fillR(c, this.cx - 80, this.gy, 120, 20, 4, "#7d8494"); c.fillStyle = "#5a5f6e"; c.fillRect(0, this.gy + 20, this.W, 60);
      for (i = 0; i < this.bk.length; i++) { var b = this.bk[i]; c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle); fillR(c, -35, -19, 70, 38, 4, b.col); c.fillStyle = "rgba(255,255,255,0.4)"; c.fillRect(-26, -10, 12, 12); c.fillRect(-6, -10, 12, 12); c.fillRect(14, -10, 12, 12); c.restore(); }
      if (this.fall) { var f = this.fall; c.save(); c.translate(f.position.x, f.position.y); c.rotate(f.angle); fillR(c, -35, -19, 70, 38, 4, f.col); c.restore(); }
      c.fillStyle = "#ffd23f"; c.fillRect(0, this.pt + 20, this.W, 10);
      c.strokeStyle = "#c9ccd6"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.hx, this.pt + 30); c.lineTo(h.x, h.y); c.stroke();
      if (!this.fall && !this.wait) { fillR(c, h.x - 35, h.y + 9, 70, 38, 4, ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84", "#c77dff"][this.bk.length % 5]); this.ghost(this.cx - 20, this.gy - 40 - this.bk.length * 38, now); }
    }
  });
  regD("torre", "Torre", "Tocá para soltar el bloque justo arriba de la torre.", "#ffd23f", Torre, "build");

  /* 82. Hombre bala: tocá cuando el camino termina en la red */
  var Bala = G("Bala", { jz: true,
    init: function () { this.cxp = 60; this.cyp = this.H - this.pb - 80; this.tt = 0; this.v0 = 458; this.gg = 700; this.fly = null; this.net(); },
    net: function () { this.nx = rnd(this.W * 0.45, this.W - 120); this.ny = this.H - this.pb - 70; this.lim = 6; },
    ang: function () { return 0.9 + (Math.sin(this.tt * (1.6 + Math.min(1.4, this.score * 0.05))) + 1) * 0.5 * 0.55; },
    land: function (a) { var vx = Math.cos(a) * this.v0, vy = -Math.sin(a) * this.v0, dy = this.ny - this.cyp, t = (-vy + Math.sqrt(vy * vy + 2 * this.gg * dy)) / this.gg; return this.cxp + vx * t; },
    act: function () { if (this.fly) return; var a = this.ang(); this.fly = { x: this.cxp, y: this.cyp, vx: Math.cos(a) * this.v0, vy: -Math.sin(a) * this.v0, r: 0 }; S.thump(true); },
    step: function (dt) {
      if (!this.fly) { this.tt += dt; this.lim -= dt; if (this.lim <= 0) { this.hurt(); this.lim = 6; } return; }
      var f = this.fly; f.vy += this.gg * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt * 8;
      if (f.y >= this.ny && f.vy > 0) { var d = Math.abs(f.x - this.nx); this.fly = null; if (d < 42) { this.good(d < 12 ? 2 : 1, this.nx, this.ny - 50, d < 12); this.net(); } else { this.burst(f.x, this.ny, "#c8873d", 8); this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, a = this.ang(), i;
      c.fillStyle = "#c8873d"; c.fillRect(0, this.ny + 10, this.W, 80);
      c.fillStyle = "#c9ccd6"; c.fillRect(this.nx - 50, this.ny - 20, 4, 30); c.fillRect(this.nx + 46, this.ny - 20, 4, 30); c.strokeStyle = "#ff4d6d"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.nx - 48, this.ny - 18); c.quadraticCurveTo(this.nx, this.ny + 10, this.nx + 48, this.ny - 18); c.stroke(); for (i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(this.nx + i * 18, this.ny - 16 + Math.abs(i) * 2); c.lineTo(this.nx + i * 14, this.ny); c.stroke(); }
      if (!this.fly) { c.fillStyle = "rgba(255,255,255,0.55)"; var vx = Math.cos(a) * this.v0, vy = -Math.sin(a) * this.v0; for (var t = 0.08; t < 3; t += 0.08) { var x = this.cxp + vx * t, y = this.cyp + vy * t + 0.5 * this.gg * t * t; if (y > this.ny) break; dot(c, x, y, 3, "rgba(255,255,255,0.55)"); } }
      c.save(); c.translate(this.cxp, this.cyp); c.rotate(-a); fillR(c, -10, -18, 80, 36, 14, "#ff4d6d"); c.fillStyle = "#ffd23f"; c.fillRect(56, -18, 8, 36); c.restore(); dot(c, this.cxp, this.cyp + 22, 20, "#5a3418"); dot(c, this.cxp, this.cyp + 22, 8, "#c8873d");
      if (this.fly) { c.save(); c.translate(this.fly.x, this.fly.y); c.rotate(this.fly.r); kid(c, 0, 0, "#4dc3ff", 11); c.restore(); }
      else this.ghost(this.cx - 20, this.cyp + 40, now);
    }
  });
  regD("bala", "Hombre bala", "Tocá cuando la línea de puntos termina en la red.", "#ff4d6d", Bala, "circus");

  /* 83. Volcán: tocá las piedras de lava antes de que caigan en las casas */
  var Volcan = G("Volcan", { jz: true,
    init: function () { this.vx = this.cx - 20; this.vy = this.H - this.pb - 160; this.gy = this.H - this.pb - 50; this.rk = []; this.sp = 0.8; },
    act: function (x, y) { for (var i = 0; i < this.rk.length; i++) { var r = this.rk[i]; if (Math.hypot(r.x - x, r.y - y) < 40) { this.rk.splice(i, 1); this.good(1, r.x, r.y, Math.hypot(r.x - x, r.y - y) < 14); this.burst(r.x, r.y, "#ff9f1c", 8); return; } } },
    step: function (dt) {
      var sp = 1 + Math.min(1.3, this.t * 0.013); this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.8, 1.4) / sp; var d = Math.random() < 0.5 ? -1 : 1; this.rk.push({ x: this.vx, y: this.vy - 40, vx: d * rnd(60, 150), vy: -rnd(520, 680), r: rnd(14, 20) }); }
      for (var i = this.rk.length - 1; i >= 0; i--) { var r = this.rk[i]; r.vy += 500 * dt; r.x += r.vx * dt; r.y += r.vy * dt; if (r.x < 20) { r.x = 20; r.vx = Math.abs(r.vx); } if (r.x > this.W - 80) { r.x = this.W - 80; r.vx = -Math.abs(r.vx); }
        if (r.vy > 0 && r.y > this.gy - 40) { this.rk.splice(i, 1); this.burst(r.x, this.gy - 30, "#ff4d6d", 8); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, i, vx = this.vx, vy = this.vy;
      c.fillStyle = "#5a3418"; c.beginPath(); c.moveTo(vx - 140, this.gy); c.lineTo(vx - 40, vy - 40); c.lineTo(vx + 40, vy - 40); c.lineTo(vx + 140, this.gy); c.fill(); c.fillStyle = "#ff4d6d"; c.beginPath(); c.ellipse(vx, vy - 40, 40, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(vx - 30, vy - 40); c.quadraticCurveTo(vx - 34, vy, vx - 20, vy + 20); c.quadraticCurveTo(vx - 14, vy - 10, vx - 6, vy - 40); c.fill(); c.beginPath(); c.moveTo(vx + 10, vy - 40); c.quadraticCurveTo(vx + 20, vy - 10, vx + 30, vy + 40); c.quadraticCurveTo(vx + 34, vy - 6, vx + 30, vy - 40); c.fill();
      for (i = 0; i < 4; i++) { var hx = i < 2 ? 40 + i * 60 : this.W - 150 + (i - 2) * 60; fillR(c, hx - 22, this.gy - 34, 44, 34, 4, ["#ffd23f", "#4dc3ff", "#c77dff", "#3ddc84"][i]); c.fillStyle = "#8a3a2a"; c.beginPath(); c.moveTo(hx - 28, this.gy - 32); c.lineTo(hx, this.gy - 56); c.lineTo(hx + 28, this.gy - 32); c.fill(); }
      c.fillStyle = "#3a3a46"; c.fillRect(0, this.gy, this.W, 60);
      for (i = 0; i < this.rk.length; i++) { var r = this.rk[i]; dot(c, r.x, r.y, r.r, "#ff4d6d"); dot(c, r.x - 3, r.y - 3, r.r * 0.55, "#ff9f1c"); dot(c, r.x - r.vx * 0.04, r.y - r.vy * 0.04, r.r * 0.5, "rgba(255,159,28,0.5)"); }
      var lo = null; for (i = 0; i < this.rk.length; i++) if (this.rk[i].vy > 0 && (!lo || this.rk[i].y > lo.y)) lo = this.rk[i]; if (lo) this.ghost(lo.x, lo.y + 30, now);
    }
  });
  regD("volcan", "Volcán", "Tocá las piedras de lava antes de que caigan en las casas.", "#ff4d6d", Volcan, "volcano");

  /* 84. Delfín: tocá para saltar por el aro */
  var Delfin = G("Delfin", { jz: true,
    init: function () { this.wy = this.cy + 90; this.x = 60; this.d = 1; this.jy = 0; this.jt = 0; this.newRing(); },
    newRing: function () { this.rx = rnd(90, this.W - 150); this.ry = this.wy - 170; this.lim = 7; },
    act: function () { if (this.jt > 0) return; this.jt = 0.9; this.passed = 0; sfx(400, 0.08, "sine", 0.05, 1.6); },
    step: function (dt) {
      var v = 150 * (1 + Math.min(1.2, this.score * 0.04)); this.x += this.d * v * dt; if (this.x > this.W - 90) { this.x = this.W - 90; this.d = -1; } if (this.x < 40) { this.x = 40; this.d = 1; }
      this.lim -= dt; if (this.lim <= 0 && this.jt <= 0) { this.hurt(); if (this.state !== "play") return; this.newRing(); }
      if (this.jt > 0) { var pj = this.jt; this.jt -= dt; var k = 1 - Math.max(0, this.jt) / 0.9; this.jy = Math.sin(k * PI) * (this.wy - this.ry);
        if (pj > 0.45 && this.jt <= 0.45) { var d = Math.abs(this.x - this.rx); if (d < 34) { this.passed = 1; this.good(d < 10 ? 2 : 1, this.rx, this.ry - 40, d < 10); } }
        if (this.jt <= 0) { this.jy = 0; this.burst(this.x, this.wy, "#bfe9f2", 6); if (this.passed) this.newRing(); else this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      c.fillStyle = "rgba(77,195,255,0.35)"; c.fillRect(0, this.wy, this.W, this.H); c.fillStyle = "rgba(255,255,255,0.3)"; for (i = 0; i < this.W; i += 46) c.fillRect(i + Math.sin(now / 400 + i) * 8, this.wy, 24, 3);
      c.fillStyle = "#c9ccd6"; c.fillRect(this.rx - 2, this.ry - 90, 4, 50); c.strokeStyle = "#ff4d6d"; c.lineWidth = 8; c.beginPath(); c.arc(this.rx, this.ry, 38, PI / 2, PI * 1.5); c.stroke();
      var y = this.wy + 20 - this.jy, k = this.jt > 0 ? 1 - this.jt / 0.9 : 0, rot = this.jt > 0 ? (k - 0.5) * 1.6 * this.d : 0; c.save(); c.translate(this.x, y); c.scale(this.d, 1); c.rotate(rot * this.d); c.fillStyle = "#4d8ad0"; c.beginPath(); c.ellipse(0, 0, 40, 15, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-34, 0); c.lineTo(-54, -14); c.lineTo(-54, 14); c.fill(); c.beginPath(); c.moveTo(-4, -12); c.lineTo(8, -28); c.lineTo(14, -12); c.fill(); c.fillStyle = "#bfe0ff"; c.beginPath(); c.ellipse(4, 6, 26, 7, 0, 0, TAU); c.fill(); dot(c, 22, -4, 3, "#222"); c.restore();
      c.strokeStyle = "#ff4d6d"; c.lineWidth = 8; c.beginPath(); c.arc(this.rx, this.ry, 38, -PI / 2, PI / 2); c.stroke();
      fillR(c, 30, this.pt + 30, 120 * Math.max(0, this.lim / 7), 10, 5, this.lim < 2.5 ? "#ff4d6d" : "rgba(255,255,255,0.5)");
      if (this.jt <= 0) this.ghost(this.cx - 20, this.wy + 120, now);
    }
  });
  regD("delfin", "Delfín", "Tocá para que el delfín salte justo por el aro.", "#4d8ad0", Delfin, "sea");

  /* 85. La ola: tocá cuando la ola llega a tu lugar */
  var Estadio = G("Estadio", { jz: true,
    init: function () { this.n = 8; this.wx = -1; this.me = ri(2, 7); this.done = 0; this.up = 0; },
    act: function () { var d = Math.abs(this.wx - this.me); if (d < 0.6 && !this.done) { this.done = 1; this.up = 0.5; this.good(1, this.colX(this.me), this.cy - 150, d < 0.2); } else this.hurt(); },
    colX: function (k) { return 20 + (k + 0.5) * (this.W - 100) / this.n; },
    step: function (dt) {
      if (this.up > 0) this.up -= dt; var pw = this.wx; this.wx += dt * (3.2 + Math.min(4, this.score * 0.12));
      if (pw < this.me + 0.6 && this.wx >= this.me + 0.6 && !this.done) { this.hurt(); if (this.state !== "play") return; }
      if (this.wx > this.n + 1) { this.wx = -1.5; this.done = 0; this.me = ri(1, this.n); }
    },
    draw: function (now) {
      var c = this.ctx, i, r;
      for (r = 0; r < 3; r++) { fillR(c, 10, this.cy - 60 + r * 90, this.W - 80, 20, 4, "#5a5f6e"); }
      for (r = 0; r < 3; r++) for (i = 0; i < this.n; i++) { var x = this.colX(i), lift = Math.max(0, 1 - Math.abs(this.wx - i)) * 34, mine = i === this.me && r === 1; if (mine) lift = this.up > 0 ? 34 : lift * 0.3; var y = this.cy - 80 + r * 90 - lift;
        fillR(c, x - 14, y, 28, 30, 10, mine ? "#ff4d6d" : ["#4dc3ff", "#ffd23f", "#3ddc84", "#c77dff"][(i + r) % 4]); dot(c, x, y - 10, 11, "#ffcc99"); if (lift > 20) { c.strokeStyle = "#ffcc99"; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 12, y + 4); c.lineTo(x - 18, y - 22); c.moveTo(x + 12, y + 4); c.lineTo(x + 18, y - 22); c.stroke(); } if (mine) face(c, x, y - 10, 10, 1); }
      var mx = this.colX(this.me); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(mx - 10, this.cy - 130); c.lineTo(mx + 10, this.cy - 130); c.lineTo(mx, this.cy - 116); c.fill();
      if (!this.done && this.wx < this.me) this.ghost(mx, this.cy + 150, now);
    }
  });
  regD("estadio", "La ola", "Tocá cuando la ola llega a tu lugar.", "#ff4d6d", Estadio, "court");

  /* 86. Pisotón: arrastrá para esquivar los pies gigantes */
  var Pisoton = G("Pisoton", { jz: true, ctl: "drag",
    init: function () { this.px = this.cx - 20; this.tx = this.px; this.gy = this.H - this.pb - 90; this.ft = []; this.sp = 0.5; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
    step: function (dt) {
      var d = this.tx - this.px, m = 520 * dt; this.px += clamp(d, -m, m); var sp = 1 + Math.min(1.3, this.t * 0.013);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.6, 1.1) / sp; var near = Math.random() < 0.5; this.ft.push({ x: near ? clamp(this.px + rnd(-40, 40), 40, this.W - 100) : rnd(40, this.W - 100), t: 0, w: Math.max(0.6, 1 - this.t * 0.004), r: 48 }); }
      for (var i = this.ft.length - 1; i >= 0; i--) { var f = this.ft[i], pt = f.t; f.t += dt;
        if (pt < f.w && f.t >= f.w) { if (Math.abs(this.px - f.x) < f.r + 6) { this.burst(this.px, this.gy, "#ffcc99", 8); this.hurt(); if (this.state !== "play") return; } else { this.add(1); S.thump(false); } }
        if (f.t > f.w + 0.35) this.ft.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, gy = this.gy;
      c.fillStyle = "#2fb36b"; c.fillRect(0, gy + 20, this.W, 80);
      for (i = 0; i < this.ft.length; i++) { var f = this.ft[i], k = Math.min(1, f.t / f.w); c.fillStyle = "rgba(0,0,0," + (0.15 + k * 0.3) + ")"; c.beginPath(); c.ellipse(f.x, gy + 22, f.r * (0.5 + k * 0.5), 12, 0, 0, TAU); c.fill();
        var fy = f.t < f.w ? this.pt - 160 + Math.pow(k, 6) * (gy - this.pt + 120) : gy - 40; fillR(c, f.x - 46, fy - 200, 70, 200, 20, "#8a5a33"); fillR(c, f.x - 54, fy - 10, 108, 46, 22, "#5a3418"); }
      kid(c, this.px, gy, "#4dc3ff", 13);
      var dn = null; for (i = 0; i < this.ft.length; i++) if (Math.abs(this.ft[i].x - this.px) < 60 && this.ft[i].t < this.ft[i].w) dn = this.ft[i]; if (dn) this.ghost(dn.x < this.px ? this.px + 90 : this.px - 90, gy + 60, now);
    }
  });
  regD("pisoton", "Pisotón", "Arrastrá de costado para esquivar los pies gigantes.", "#8a5a33", Pisoton, "forest");

  /* 87. Duelo: tocá apenas se pone rojo el cielo, ni antes ni tarde */
  var Duelo = G("Duelo", { jz: true,
    init: function () { this.round(); },
    round: function () { this.w = rnd(1.2, 3.2); this.go = 0; this.res = 0; this.rt = 0; },
    act: function () { if (this.res) return; if (this.go) { var t = this.rt; this.res = 1; this.wait = 0.9; var p = t < 0.3 ? 3 : t < 0.45 ? 2 : 1; this.good(p, this.cx + 60, this.cy - 120, p === 3); S.thump(true); } else { this.res = -1; this.wait = 0.9; this.hurt(); } },
    step: function (dt) {
      if (this.res) { this.wait -= dt; if (this.wait <= 0 && this.state === "play") this.round(); return; }
      if (!this.go) { this.w -= dt; if (this.w <= 0) { this.go = 1; this.rt = 0; sfx(900, 0.15, "square", 0.08, 0.6); vib(30); } }
      else { this.rt += dt; if (this.rt > Math.max(0.5, 0.75 - this.score * 0.006)) { this.res = -1; this.wait = 0.9; this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.cy + 120, i;
      if (this.go && !this.res) { c.fillStyle = "rgba(255,77,109,0.45)"; c.fillRect(0, 0, this.W, this.H); }
      c.fillStyle = "#c8a46a"; c.fillRect(0, gy, this.W, this.H - gy);
      var tw = (now / 6) % (this.W + 80) - 40; c.strokeStyle = "#8a6a3a"; c.lineWidth = 3; c.beginPath(); c.arc(tw, gy - 14, 14, 0, TAU); c.moveTo(tw - 10, gy - 14); c.lineTo(tw + 10, gy - 14); c.stroke();
      var drawn = this.res === 1, shot = this.res === -1;
      function cow(x, dir, col, up, hurt) { fillR(c, x - 18, gy - 90, 36, 70, 12, col); dot(c, x, gy - 104, 15, "#ffcc99"); c.fillStyle = "#5a3418"; c.fillRect(x - 24, gy - 120, 48, 6); fillR(c, x - 14, gy - 136, 28, 18, 6, "#5a3418"); c.fillStyle = "#3a3a46"; c.fillRect(x - 14, gy - 20, 10, 20); c.fillRect(x + 4, gy - 20, 10, 20); c.strokeStyle = "#ffcc99"; c.lineWidth = 7; c.beginPath(); c.moveTo(x + dir * 14, gy - 76); c.lineTo(x + dir * (up ? 44 : 22), up ? gy - 86 : gy - 44); c.stroke(); if (up) { c.fillStyle = "#2a2a33"; c.fillRect(x + dir * 44 - (dir < 0 ? 18 : 0), gy - 92, 18, 8); } if (hurt) { c.globalAlpha = 0.5; } }
      cow(this.cx - 110, 1, "#4dc3ff", drawn, false); cow(this.cx + 70, -1, "#5a5f6e", shot || (this.go && this.rt > 0.2), false);
      if (this.go && !this.res) this.ghost(this.cx - 20, gy + 60, now);
    }
  });
  regD("duelo", "Duelo", "Esperá. Tocá apenas el cielo se pone rojo.", "#ff4d6d", Duelo, "desert");

  /* 88. Gato travieso: tocá para tirar las cosas de la mesa */
  var Gato = G("Gato", { jz: true,
    init: function () { this.px = this.cx - 40; this.ty = this.cy + 30; this.it = []; this.sp = 0.2; this.sw = 0; this.cd = 0; this.fl = []; },
    act: function () { if (this.cd > 0) return; this.cd = 0.3; this.sw = 0.15; var hit = false;
      for (var i = this.it.length - 1; i >= 0; i--) { var o = this.it[i]; if (Math.abs(o.x - this.px - 40) < 30) { this.it.splice(i, 1); this.fl.push({ x: o.x, y: this.ty - 20, vx: rnd(-60, 60), vy: -200, k: o.k, r: 0 }); this.good(1, o.x, this.ty - 60, Math.abs(o.x - this.px - 40) < 8); hit = true; break; } }
      if (!hit) sfx(200, 0.05, "sine", 0.04, 0.7); },
    step: function (dt) {
      if (this.sw > 0) this.sw -= dt; if (this.cd > 0) this.cd -= dt; var v = 110 * (1 + Math.min(1.4, this.t * 0.014)), i;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.3) * 110 / v; this.it.push({ x: this.W + 20, k: ri(0, 3) }); }
      for (i = this.it.length - 1; i >= 0; i--) { this.it[i].x -= v * dt; if (this.it[i].x < this.px - 10) { this.it.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.fl.length - 1; i >= 0; i--) { var f = this.fl[i]; f.vy += 1200 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt * 6; if (f.y > this.H - this.pb - 30) { this.burst(f.x, this.H - this.pb - 30, ["#4dc3ff", "#ff9f1c", "#f4f4f8"][f.k], 8); S.thump(false); this.fl.splice(i, 1); } }
    },
    draw: function (now) {
      var c = this.ctx, ty = this.ty, i;
      fillR(c, this.px - 10, ty, this.W, 18, 4, "#c8873d"); c.fillStyle = "#8a5a33"; c.fillRect(this.px + 10, ty + 18, 12, this.H); c.fillRect(this.W - 120, ty + 18, 12, this.H);
      function obj(x, y, k, r) { c.save(); c.translate(x, y); c.rotate(r || 0); if (k === 0) { c.fillStyle = "#4dc3ff"; c.beginPath(); c.moveTo(-14, -40); c.lineTo(14, -40); c.lineTo(10, 0); c.lineTo(-10, 0); c.fill(); } else if (k === 1) { dot(c, 0, -20, 20, "#ff9f1c"); c.fillStyle = "#ff9f1c"; c.fillRect(-8, -50, 16, 14); } else { fillR(c, -16, -30, 32, 30, 6, "#f4f4f8"); c.strokeStyle = "#f4f4f8"; c.lineWidth = 4; c.beginPath(); c.arc(18, -16, 8, -1.4, 1.4); c.stroke(); } c.restore(); }
      for (i = 0; i < this.it.length; i++) obj(this.it[i].x, ty, this.it[i].k, 0);
      for (i = 0; i < this.fl.length; i++) obj(this.fl[i].x, this.fl[i].y, this.fl[i].k, this.fl[i].r);
      var cx = this.px - 20, cy = ty - 30; fillR(c, cx - 50, cy - 10, 60, 40, 18, "#ff9f1c"); dot(c, cx + 10, cy - 20, 22, "#ff9f1c"); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(cx - 6, cy - 34); c.lineTo(cx, cy - 54); c.lineTo(cx + 8, cy - 38); c.moveTo(cx + 14, cy - 38); c.lineTo(cx + 24, cy - 54); c.lineTo(cx + 28, cy - 32); c.fill(); dot(c, cx + 4, cy - 22, 3, "#222"); dot(c, cx + 18, cy - 22, 3, "#222");
      var pw = this.sw > 0 ? 60 : 30; c.strokeStyle = "#ff9f1c"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(cx + 10, cy); c.lineTo(cx + pw, ty - 14); c.stroke(); c.lineCap = "butt"; dot(c, cx + pw, ty - 14, 9, "#ffb84d");
      this.ghost(this.px + 40, ty + 100, now);
    }
  });
  regD("gato", "Gato travieso", "Tocá para que el gato tire las cosas de la mesa.", "#ff9f1c", Gato, "kitchen");

  /* 89. Aspiradora: tocá para girar, juntá la mugre sin chocar las paredes */
  var Aspiradora = G("Aspiradora", { jz: true,
    init: function () { this.x0 = 30; this.x1 = this.W - 90; this.y0 = this.pt + 60; this.y1 = this.H - this.pb - 40; this.x = (this.x0 + this.x1) / 2; this.y = (this.y0 + this.y1) / 2; this.dir = 0; this.ds = []; for (var i = 0; i < 9; i++) this.dust(); this.turn = 0; this.bar = 1; },
    dust: function () { this.ds.push({ x: rnd(this.x0 + 30, this.x1 - 30), y: rnd(this.y0 + 30, this.y1 - 30) }); },
    act: function () { this.dir = (this.dir + 1) % 4; this.turn = 0.12; sfx(500, 0.04, "triangle", 0.04, 1.3); },
    step: function (dt) {
      if (this.turn > 0) this.turn -= dt; var v = 110 * (1 + Math.min(1.3, this.t * 0.012)), dx = [1, 0, -1, 0][this.dir], dy = [0, 1, 0, -1][this.dir]; this.x += dx * v * dt; this.y += dy * v * dt;
      for (var i = this.ds.length - 1; i >= 0; i--) if (Math.hypot(this.ds[i].x - this.x, this.ds[i].y - this.y) < 30) { this.ds.splice(i, 1); this.good(1, this.x, this.y - 30, false); this.dust(); this.bar = Math.min(1, this.bar + 0.2); }
      this.bar -= dt * 0.06; if (this.bar <= 0) { this.hurt(); if (this.state !== "play") return; this.bar = 0.7; }
      if (this.x < this.x0 + 20 || this.x > this.x1 - 20 || this.y < this.y0 + 20 || this.y > this.y1 - 20) { this.burst(this.x, this.y, "#fff", 6); this.hurt(); if (this.state === "play") { this.x = (this.x0 + this.x1) / 2; this.y = (this.y0 + this.y1) / 2; } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      fillR(c, this.x0, this.y0, this.x1 - this.x0, this.y1 - this.y0, 8, "#c8a46a"); c.strokeStyle = "#8a6a3a"; c.lineWidth = 8; c.strokeRect(this.x0, this.y0, this.x1 - this.x0, this.y1 - this.y0); c.fillStyle = "rgba(0,0,0,0.06)"; for (i = this.y0 + 30; i < this.y1; i += 30) c.fillRect(this.x0, i, this.x1 - this.x0, 2);
      for (i = 0; i < this.ds.length; i++) { var d = this.ds[i]; dot(c, d.x, d.y, 8, "#7a6a5a"); dot(c, d.x + 8, d.y + 3, 5, "#7a6a5a"); dot(c, d.x - 6, d.y + 5, 4, "#7a6a5a"); }
      c.save(); c.translate(this.x, this.y); c.rotate(this.dir * PI / 2); dot(c, 0, 0, 22, "#3a3a46"); dot(c, 0, 0, 16, "#5a5f6e"); c.fillStyle = "#3ddc84"; c.fillRect(10, -10, 6, 20); dot(c, -4, 0, 4, "#ff4d6d"); c.restore();
      var dx = [1, 0, -1, 0][this.dir], dy = [0, 1, 0, -1][this.dir]; c.fillStyle = "rgba(255,255,255,0.35)"; for (i = 1; i < 4; i++) dot(c, this.x + dx * i * 22, this.y + dy * i * 22, 3, "rgba(255,255,255,0.35)");
      bar1(c, this, this.bar, "#3ddc84");
      var nearW = Math.min(this.x - this.x0, this.x1 - this.x, this.y - this.y0, this.y1 - this.y); if (nearW < 70) this.ghost(this.x, this.y + 40, now);
    }
  });
  regD("aspiradora", "Aspiradora", "Tocá para girar. Juntá la mugre sin chocar las paredes.", "#3ddc84", Aspiradora, "table");

  /* 90. Moto: en el aire mantené para enderezarte o dar una vuelta, caé con las ruedas */
  var Moto = G("Moto", { jz: true, ctl: "hold",
    init: function () { this.bx = this.W * 0.3; this.gy = this.H - this.pb - 90; this.off = 0; this.y = this.gy; this.vy = 0; this.a = 0; this.air = 0; this.rot = 0; this.nr = 400; this.v = 240; },
    press: function () {}, release: function () {},
    step: function (dt) {
      this.v = 240 * (1 + Math.min(0.8, this.t * 0.008)); this.off += this.v * dt; var rx = this.nr - this.off;
      if (!this.air && rx <= this.bx && rx > this.bx - 60) { this.air = 1; this.vy = -rnd(560, 660); this.rot = 0; this.a = -0.35; }
      if (rx < -100) this.nr = this.off + this.W + rnd(100, 300);
      if (this.air) { this.vy += 900 * dt; this.y += this.vy * dt; var w = this.holding ? -4.6 : 1.3; this.a += w * dt; this.rot += w * dt;
        if (this.y >= this.gy) { this.y = this.gy; this.air = 0; var aa = ((this.a % TAU) + TAU) % TAU; if (aa > PI) aa -= TAU; var flips = Math.floor(Math.abs(Math.min(0, this.rot)) / TAU + 0.2);
          if (Math.abs(aa) < 0.55) { this.good(1 + flips * 2, this.bx, this.gy - 70, flips > 0); } else { this.burst(this.bx, this.gy, "#ff9f1c", 10); this.hurt(); } this.a = 0; } }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.gy, i;
      c.fillStyle = "#c8873d"; c.fillRect(0, gy + 20, this.W, 80); c.fillStyle = "rgba(0,0,0,0.1)"; for (i = -((this.off) % 60); i < this.W; i += 60) c.fillRect(i, gy + 30, 30, 6);
      var rx = this.nr - this.off; c.fillStyle = "#8a5a33"; c.beginPath(); c.moveTo(rx - 90, gy + 20); c.lineTo(rx, gy - 30); c.lineTo(rx, gy + 20); c.fill();
      c.save(); c.translate(this.bx, this.y); c.rotate(this.a); dot(c, -24, 6, 13, "#2a2a33"); dot(c, 24, 6, 13, "#2a2a33"); dot(c, -24, 6, 5, "#c9ccd6"); dot(c, 24, 6, 5, "#c9ccd6"); fillR(c, -22, -12, 46, 14, 6, "#ff4d6d"); c.strokeStyle = "#c9ccd6"; c.lineWidth = 4; c.beginPath(); c.moveTo(18, -10); c.lineTo(24, 6); c.stroke(); kid(c, -2, -30, "#4dc3ff", 10); c.restore();
      if (this.air) { var aa = ((this.a % TAU) + TAU) % TAU; if (aa > PI) aa -= TAU; dot(c, this.bx, this.y - 70, 6, Math.abs(aa) < 0.55 ? "#3ddc84" : "#ff4d6d"); this.ghost(this.cx - 20, gy + 60, now); }
    }
  });
  regD("moto", "Moto", "En el aire mantené para echarte atrás o dar una vuelta. Caé con las dos ruedas.", "#ff4d6d", Moto, "desert");
