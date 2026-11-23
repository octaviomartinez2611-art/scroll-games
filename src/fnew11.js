  /* ---------- 100 juegos más (23/11), tanda 6 (primera mitad). Un solo gesto, se entiende en 3 s. ---------- */
  /* Fábrica para los de "tocá lo que aparece antes de que se escape": cada uno cambia cómo se mueve y cómo se ve. */
  function n2Tap(name, o) {
    return G(name, { jz: true,
      init: function () { this.ob = []; this.sp = o.first || 0.4; if (o.init) o.init.call(this); },
      act: function (x, y) {
        var best = null, bd = 1e9; for (var i = 0; i < this.ob.length; i++) { var b = this.ob[i], d = Math.hypot(x - b.x, y - b.y); if (d < (b.r || 22) + 22 && d < bd) { bd = d; best = i; } }
        if (best == null) return; var b2 = this.ob.splice(best, 1)[0]; this.good(1, b2.x, b2.y - 20, bd < 12); this.burst(b2.x, b2.y, o.col, 6); if (o.hit) o.hit.call(this, b2);
      },
      step: function (dt) {
        var k = 1 + Math.min(1.3, this.t * 0.013); this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(o.every[0], o.every[1]) / k; this.ob.push(o.spawn.call(this, k)); }
        if (o.tick) o.tick.call(this, dt);
        for (var i = this.ob.length - 1; i >= 0; i--) { var b = this.ob[i]; b.t = (b.t || 0) + dt; if (o.move.call(this, b, dt, k) === false) { this.ob.splice(i, 1); if (o.lost) o.lost.call(this, b); this.hurt(); if (this.state !== "play") return; } }
      },
      draw: function (now) {
        var c = this.ctx, i; if (o.bg) o.bg.call(this, c, now);
        for (i = 0; i < this.ob.length; i++) o.draw.call(this, c, this.ob[i], now);
        if (o.fg) o.fg.call(this, c, now);
        var w = null; for (i = 0; i < this.ob.length; i++) if (!w || this.ob[i].t > w.t) w = this.ob[i]; if (w) this.ghost(w.x, w.y + (w.r || 22) + 14, now);
      }
    });
  }

  /* 101. Pompas: reventá las pompas de jabón antes de que se vayan arriba */
  regD("pompas", "Pompas", "Tocá las pompas de jabón antes de que se vayan arriba.", "#bfe9f2", n2Tap("Pompas", { col: "#bfe9f2", every: [0.55, 1],
    spawn: function () { return { x: rnd(50, this.W - 110), y: this.H - this.pb - 20, r: rnd(18, 30), ph: rnd(0, TAU), v: rnd(70, 110) }; },
    move: function (b, dt, k) { b.y -= b.v * k * dt; b.x += Math.sin(b.t * 2.5 + b.ph) * 40 * dt; return b.y > this.pt + 20; },
    draw: function (c, b) { c.strokeStyle = "rgba(230,250,255,0.9)"; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke(); dot(c, b.x, b.y, b.r - 2, "rgba(190,233,242,0.18)"); dot(c, b.x - b.r * 0.4, b.y - b.r * 0.4, b.r * 0.2, "#fff"); c.strokeStyle = "rgba(255,159,210,0.6)"; c.beginPath(); c.arc(b.x, b.y, b.r - 5, 0.3, 1.3); c.stroke(); }
  }), "beach");

  /* 102. Cucarachas: aplastá las cucarachas antes de que crucen */
  regD("cucarachas", "Cucarachas", "Tocá las cucarachas antes de que crucen la cocina.", "#8a5a33", n2Tap("Cucarachas", { col: "#5a3418", every: [0.6, 1.1],
    spawn: function () { var L = Math.random() < 0.5; return { x: L ? -20 : this.W - 60, y: rnd(this.pt + 80, this.H - this.pb - 60), d: L ? 1 : -1, a: 0, v: rnd(90, 140), r: 16 }; },
    move: function (b, dt, k) { b.a = Math.sin(b.t * 5) * 0.8; b.x += b.d * Math.cos(b.a) * b.v * k * dt; b.y += Math.sin(b.a) * b.v * k * dt; b.y = clamp(b.y, this.pt + 60, this.H - this.pb - 40); return b.d > 0 ? b.x < this.W - 50 : b.x > -30; },
    draw: function (c, b, now) { c.save(); c.translate(b.x, b.y); c.rotate(b.d > 0 ? b.a : PI - b.a); c.strokeStyle = "#3a2418"; c.lineWidth = 2; for (var i = -1; i <= 1; i++) { var w = Math.sin(now / 40 + i) * 4; c.beginPath(); c.moveTo(i * 6, 0); c.lineTo(i * 6 + w, -16); c.moveTo(i * 6, 0); c.lineTo(i * 6 - w, 16); c.stroke(); } c.fillStyle = "#6b3b1a"; c.beginPath(); c.ellipse(0, 0, 16, 9, 0, 0, TAU); c.fill(); dot(c, 14, 0, 6, "#3a2418"); c.beginPath(); c.moveTo(18, -2); c.lineTo(32, -10); c.moveTo(18, 2); c.lineTo(32, 10); c.stroke(); c.restore(); }
  }), "kitchen");

  /* 103. Estrella fugaz: tocá la estrella mientras cruza el cielo */
  regD("fugaz", "Estrella fugaz", "Tocá la estrella fugaz mientras cruza el cielo.", "#ffd23f", n2Tap("Fugaz", { col: "#ffd23f", every: [0.8, 1.4],
    spawn: function () { var L = Math.random() < 0.5; return { x: L ? rnd(20, this.W * 0.4) : rnd(this.W * 0.4, this.W - 90), y: this.pt + rnd(40, 160), vx: (L ? 1 : -1) * rnd(170, 230), vy: rnd(110, 160), r: 14 }; },
    move: function (b, dt, k) { b.x += b.vx * k * dt; b.y += b.vy * k * dt; return b.t < 1.6 && b.x > -30 && b.x < this.W && b.y < this.H - this.pb - 60; },
    draw: function (c, b) { c.strokeStyle = "rgba(255,226,120,0.5)"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.3, b.y - b.vy * 0.3); c.stroke(); c.lineCap = "butt"; c.fillStyle = "#ffd23f"; c.beginPath(); for (var i = 0; i < 10; i++) { var r = i % 2 ? 7 : 16, a = i * PI / 5 - PI / 2; c.lineTo(b.x + Math.cos(a) * r, b.y + Math.sin(a) * r); } c.fill(); }
  }), "space");

  /* 104. Medusas: tocá las medusas antes de que lleguen arriba */
  regD("medusas", "Medusas", "Tocá las medusas antes de que lleguen a la superficie.", "#ff5fd2", n2Tap("Medusas", { col: "#ff5fd2", every: [0.6, 1.1],
    spawn: function () { return { x: rnd(50, this.W - 110), y: this.H - this.pb, r: rnd(18, 24), ph: rnd(0, 1), col: ["#ff5fd2", "#c77dff", "#4dc3ff"][ri(0, 3)] }; },
    move: function (b, dt, k) { var p = (b.t * 1.4 + b.ph) % 1; b.p = p; b.y -= (p < 0.35 ? 260 : 25) * k * dt; return b.y > this.pt + 40; },
    draw: function (c, b) { var sq = b.p < 0.35 ? 0.8 : 1; c.fillStyle = b.col; c.beginPath(); c.ellipse(b.x, b.y, b.r * sq, b.r / sq * 0.8, 0, PI, TAU); c.fill(); c.fillRect(b.x - b.r * sq, b.y - 2, b.r * 2 * sq, 5); c.strokeStyle = b.col; c.lineWidth = 3; for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(b.x + i * 8, b.y + 3); c.quadraticCurveTo(b.x + i * 8 + 6, b.y + 18, b.x + i * 8, b.y + 30 / sq); c.stroke(); } dot(c, b.x - 6, b.y - 8, 2.5, "#222"); dot(c, b.x + 6, b.y - 8, 2.5, "#222"); }
  }), "sea");

  /* 105. Meteoritos: tocá los meteoritos antes de que caigan en la ciudad */
  regD("meteoritos", "Meteoritos", "Tocá los meteoritos antes de que caigan en la ciudad.", "#ff9f1c", n2Tap("Meteoritos", { col: "#ff9f1c", every: [0.7, 1.2],
    spawn: function () { var x = rnd(30, this.W - 90); return { x: x, y: this.pt, vx: rnd(-60, 60), v: rnd(110, 150), r: rnd(16, 22) }; },
    move: function (b, dt, k) { b.x += b.vx * dt; b.y += b.v * k * dt; return b.y < this.H - this.pb - 90; },
    draw: function (c, b) { dot(c, b.x - b.vx * 0.12, b.y - b.v * 0.25, b.r * 0.9, "rgba(255,159,28,0.45)"); dot(c, b.x - b.vx * 0.06, b.y - b.v * 0.12, b.r, "rgba(255,77,109,0.6)"); dot(c, b.x, b.y, b.r, "#7d6a5a"); dot(c, b.x - 5, b.y - 4, b.r * 0.3, "#5a4a3a"); dot(c, b.x + 6, b.y + 5, b.r * 0.22, "#5a4a3a"); },
    fg: function (c) { for (var i = 0; i < 6; i++) { var w = (this.W - 60) / 6, h = 40 + (i * 37) % 50; fillR(c, i * w + 4, this.H - this.pb - 50 - h, w - 8, h + 50, 3, ["#5a5f6e", "#7d8494", "#4a4f5e"][i % 3]); c.fillStyle = "#ffd23f"; c.fillRect(i * w + 14, this.H - this.pb - 40 - h, 8, 8); } }
  }), "city");

  /* 106. Tostadora: tocá la tostada cuando salta arriba de todo */
  var Tostadora = G("Tostadora", { jz: true,
    init: function () { this.tx = this.cx - 20; this.ty = this.cy + 120; this.zy = this.cy - 130; this.lanzar(); },
    lanzar: function () { this.y = this.ty - 30; this.v = 0; this.wait = rnd(0.5, 1.1); this.got = 0; this.up = 0; },
    act: function () { if (this.wait > 0 || this.got) return; if (Math.abs(this.y - this.zy) < 34) { this.got = 0.5; this.good(1, this.tx, this.zy - 50, Math.abs(this.y - this.zy) < 10); } else { this.got = 0.5; this.hurt(); } },
    step: function (dt) {
      if (this.got > 0) { this.got -= dt; if (this.got <= 0 && this.state === "play") this.lanzar(); return; }
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.gT = 1100 * (1 + Math.min(0.6, this.score * 0.02)); this.v = -Math.sqrt(2 * this.gT * (this.ty - 30 - this.zy)); this.up = 1; sfx(300, 0.08, "square", 0.05, 2); } return; }
      this.v += this.gT * dt; this.y += this.v * dt; if (this.y >= this.ty - 30 && this.v > 0) { this.got = 0.4; this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, x = this.tx;
      c.strokeStyle = "rgba(255,255,255,0.45)"; c.setLineDash([8, 8]); c.lineWidth = 3; c.strokeRect(x - 50, this.zy - 34, 100, 68); c.setLineDash([]);
      var ty = this.got > 0 && this.score && Math.abs(this.y - this.zy) < 34 ? this.zy : this.y; if (!(this.got > 0 && Math.abs(this.y - this.zy) < 34)) { fillR(c, x - 34, ty - 34, 68, 66, 16, "#e0a95a"); fillR(c, x - 26, ty - 26, 52, 50, 12, "#f4d79a"); }
      else { kid(c, x + 60, this.zy + 40, "#4dc3ff", 12); fillR(c, x - 34, this.zy - 34, 68, 66, 16, "#e0a95a"); }
      fillR(c, x - 80, this.ty - 40, 160, 100, 24, "#c9ccd6"); c.fillStyle = "#2a2a33"; c.fillRect(x - 40, this.ty - 40, 80, 8); fillR(c, x + 64, this.ty, 14, 28, 6, "#ff4d6d");
      if (this.wait <= 0 && !this.got && this.v < 0) this.ghost(x, this.ty + 90, now);
    }
  });
  regD("tostadora", "Tostadora", "Tocá cuando la tostada llega al cuadro de arriba.", "#e0a95a", Tostadora, "kitchen");

  /* 107. Flecha: tocá cuando la manzana pasa por la línea */
  var Flecha = G("Flecha", { jz: true,
    init: function () { this.ax = 60; this.ly = this.cy; this.my = this.cy; this.md = 1; this.arr = null; this.tx = this.W - 130; },
    act: function () { if (this.arr) return; this.arr = { x: this.ax + 30 }; sfx(700, 0.05, "triangle", 0.05, 0.6); },
    step: function (dt) {
      var v = 150 * (1 + Math.min(1.4, this.score * 0.05)); this.my += this.md * v * dt; if (this.my > this.cy + 200) { this.my = this.cy + 200; this.md = -1; } if (this.my < this.cy - 200) { this.my = this.cy - 200; this.md = 1; }
      if (this.arr) { var px = this.arr.x; this.arr.x += 900 * dt; if (px < this.tx && this.arr.x >= this.tx) { var d = Math.abs(this.my - this.ly); if (d < 28) { this.good(d < 8 ? 2 : 1, this.tx, this.my - 50, d < 8); this.arr.hit = 1; this.arr.y = this.my - this.ly; } else this.hurt(); } if (this.arr.x > this.W + 40 || (this.arr.hit && this.arr.x > this.tx)) { if (this.arr.hit) this.arr = null; else if (this.arr.x > this.W + 40) this.arr = null; } }
    },
    draw: function (now) {
      var c = this.ctx;
      c.strokeStyle = "rgba(255,255,255,0.3)"; c.setLineDash([6, 10]); c.lineWidth = 2; c.beginPath(); c.moveTo(this.ax, this.ly); c.lineTo(this.W - 70, this.ly); c.stroke(); c.setLineDash([]);
      c.fillStyle = "#7a4a22"; c.fillRect(this.tx + 16, this.pt + 40, 10, this.H - this.pt - this.pb - 60); spFruit(c, this.tx, this.my, 22, "#ff4d6d");
      kid(c, this.ax - 14, this.ly + 30, "#3ddc84", 13); c.strokeStyle = "#8a5a33"; c.lineWidth = 4; c.beginPath(); c.arc(this.ax + 10, this.ly, 34, -1.2, 1.2); c.stroke(); c.strokeStyle = "#e6e8ee"; c.lineWidth = 1; c.beginPath(); c.moveTo(this.ax + 22, this.ly - 32); c.lineTo(this.ax + 22, this.ly + 32); c.stroke();
      var axx = this.arr ? this.arr.x : this.ax + 30; c.strokeStyle = "#c9ccd6"; c.lineWidth = 3; c.beginPath(); c.moveTo(axx - 50, this.ly); c.lineTo(axx, this.ly); c.stroke(); c.fillStyle = "#c9ccd6"; c.beginPath(); c.moveTo(axx + 10, this.ly); c.lineTo(axx, this.ly - 6); c.lineTo(axx, this.ly + 6); c.fill(); c.fillStyle = "#ff4d6d"; c.fillRect(axx - 52, this.ly - 5, 8, 10);
      if (!this.arr) this.ghost(this.cx - 20, this.H - this.pb - 60, now);
    }
  });
  regD("flecha", "Flecha", "Tocá cuando la manzana pasa por la línea de puntos.", "#ff4d6d", Flecha, "forest");

  /* 108. Llave: tocá cuando la llave está justo arriba de la cerradura */
  var Llave = G("Llave", { jz: true,
    init: function () { this.ky = this.pt + 140; this.ly = this.cy + 60; this.newLock(); this.kx = 60; this.kd = 1; this.drop = null; },
    newLock: function () { this.lx = rnd(70, this.W - 130); },
    act: function () { if (this.drop) return; this.drop = { y: this.ky, x: this.kx }; },
    step: function (dt) {
      var v = 170 * (1 + Math.min(1.3, this.score * 0.05)); if (!this.drop) { this.kx += this.kd * v * dt; if (this.kx > this.W - 90) { this.kx = this.W - 90; this.kd = -1; } if (this.kx < 40) { this.kx = 40; this.kd = 1; } return; }
      var d = this.drop; if (d.res) { d.res -= dt; if (d.res <= 0) { this.drop = null; if (d.ok) this.newLock(); } return; }
      d.y += 900 * dt; if (d.y >= this.ly - 40) { d.y = this.ly - 40; var e = Math.abs(d.x - this.lx); d.ok = e < 16; d.res = 0.45; if (d.ok) this.good(1, this.lx, this.ly - 90, e < 5); else this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, lx = this.lx, ly = this.ly;
      fillR(c, lx - 60, ly - 50, 120, 150, 16, "#c8873d"); dot(c, lx, ly, 14, "#2a2a33"); c.fillStyle = "#2a2a33"; c.beginPath(); c.moveTo(lx - 7, ly + 4); c.lineTo(lx + 7, ly + 4); c.lineTo(lx + 10, ly + 34); c.lineTo(lx - 10, ly + 34); c.fill(); dot(c, lx, ly - 24, 7, "#ffd23f");
      var x = this.drop ? this.drop.x : this.kx, y = this.drop ? this.drop.y : this.ky;
      c.strokeStyle = "rgba(255,255,255,0.3)"; c.setLineDash([5, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 40); c.lineTo(x, ly - 40); c.stroke(); c.setLineDash([]);
      c.strokeStyle = "#ffd23f"; c.lineWidth = 9; c.beginPath(); c.arc(x, y - 24, 16, 0, TAU); c.stroke(); c.fillStyle = "#ffd23f"; c.fillRect(x - 4, y - 8, 8, 48); c.fillRect(x, y + 24, 12, 6); c.fillRect(x, y + 34, 10, 6);
      if (!this.drop) this.ghost(this.cx - 20, ly + 140, now);
    }
  });
  regD("llave", "Llave", "Tocá cuando la llave está justo arriba de la cerradura.", "#ffd23f", Llave, "workshop");

  /* 109. Hoyo: tocá para frenar la pelota arriba del hoyo */
  var Hoyo = G("Hoyo", { jz: true,
    init: function () { this.gy = this.cy + 40; this.x = 40; this.d = 1; this.st = 0; this.hole(); },
    hole: function () { this.hx = rnd(90, this.W - 150); },
    act: function () { if (this.st) return; var e = Math.abs(this.x - this.hx); this.st = 0.6; if (e < 18) { this.inH = 1; this.good(1, this.hx, this.gy - 60, e < 6); } else { this.inH = 0; this.hurt(); } },
    step: function (dt) {
      if (this.st > 0) { this.st -= dt; if (this.st <= 0) { this.st = 0; if (this.inH) this.hole(); } return; }
      var v = 200 * (1 + Math.min(1.3, this.score * 0.05)); this.x += this.d * v * dt; if (this.x > this.W - 90) { this.x = this.W - 90; this.d = -1; } if (this.x < 40) { this.x = 40; this.d = 1; }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.gy;
      fillR(c, 10, gy - 40, this.W - 80, 90, 40, "#3ddc84"); c.fillStyle = "#17121f"; c.beginPath(); c.ellipse(this.hx, gy, 20, 8, 0, 0, TAU); c.fill(); c.fillStyle = "#fff"; c.fillRect(this.hx - 2, gy - 80, 4, 80); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(this.hx + 2, gy - 80); c.lineTo(this.hx + 30, gy - 70); c.lineTo(this.hx + 2, gy - 60); c.fill();
      var down = this.st > 0 && this.inH; if (!down) { dot(c, this.x, gy - 6, 11, "#fff"); dot(c, this.x - 3, gy - 9, 3, "#e6e8ee"); }
      if (!this.st) this.ghost(this.cx - 20, gy + 120, now);
    }
  });
  regD("hoyo", "Hoyo", "Tocá para frenar la pelota justo arriba del hoyo.", "#3ddc84", Hoyo, "golf");

  /* 110. Sombrilla: arrastrá la sombrilla para que la sombra tape al que duerme */
  var Sombrilla = G("Sombrilla", { jz: true, ctl: "drag",
    init: function () { this.ux = this.cx - 20; this.tx = this.ux; this.gy = this.H - this.pb - 90; this.px = this.cx - 20; this.pv = 0; this.burn = 0; this.sec1 = 0; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
    step: function (dt) {
      var m = 500 * dt; this.ux += clamp(this.tx - this.ux, -m, m); var sp = 1 + Math.min(1.5, this.t * 0.02);
      this.pv += rnd(-400, 400) * dt * sp; this.pv = clamp(this.pv * Math.pow(0.6, dt), -90 * sp, 90 * sp); this.px += this.pv * dt; if (this.px < 50) { this.px = 50; this.pv = Math.abs(this.pv); } if (this.px > this.W - 110) { this.px = this.W - 110; this.pv = -Math.abs(this.pv); }
      if (Math.abs(this.px - this.ux) < 56) { this.burn = Math.max(0, this.burn - dt * 2); this.sec1 += dt; if (this.sec1 >= 1) { this.sec1 -= 1; this.good(1, this.px, this.gy - 70, Math.abs(this.px - this.ux) < 12); } }
      else { this.burn += dt; if (this.burn > 1.2) { this.burn = 0; this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.gy, i;
      c.fillStyle = "rgba(0,0,0,0.22)"; c.beginPath(); c.ellipse(this.ux, gy + 10, 70, 16, 0, 0, TAU); c.fill();
      var red = Math.min(1, this.burn / 1.2); fillR(c, this.px - 44, gy - 8, 88, 20, 10, "#4dc3ff"); fillR(c, this.px - 36, gy - 14, 60, 16, 8, red > 0.4 ? "#ff8a7a" : "#ffcc99"); dot(c, this.px + 34, gy - 8, 12, red > 0.4 ? "#ff8a7a" : "#ffcc99"); c.strokeStyle = "#222"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.px + 30, gy - 10); c.lineTo(this.px + 36, gy - 10); c.stroke();
      if (red > 0) { c.fillStyle = "rgba(255,77,109," + red * 0.6 + ")"; c.beginPath(); c.arc(this.px, gy - 40, 16, 0, TAU); c.fill(); }
      c.fillStyle = "#e6e8ee"; c.fillRect(this.ux - 2, gy - 130, 4, 140);
      for (i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#fff" : "#ff4d6d"; c.beginPath(); c.moveTo(this.ux, gy - 150); c.lineTo(this.ux - 80 + i * 26.6, gy - 110); c.lineTo(this.ux - 80 + (i + 1) * 26.6, gy - 110); c.fill(); }
      if (Math.abs(this.px - this.ux) > 40) this.ghost(this.px, gy + 50, now);
    }
  });
  regD("sombrilla", "Sombrilla", "Arrastrá la sombrilla para que la sombra tape al que duerme.", "#ff4d6d", Sombrilla, "beach");
