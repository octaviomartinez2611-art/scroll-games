  /* ---------- 150 juegos nuevos, tanda O ---------- */

  /* O1. Vela: el viento sopla de un lado o del otro; tocá para poner la mano de ese lado y que no se apague */
  RG("vela", "Vela", "Las ráfagas de viento llegan por un lado o por el otro: tocá ese lado para cubrir la vela con la mano y que no se apague.", "#ffd23f", G("Vela", { jz: true, real: true,
    init: function () { this.side = -1; this.hx = -1; this.gs = []; this.sp = 1.2; this.fl = 1; this.vx = this.cx - 25; this.vy = this.H * 0.56; },
    act: function (x) { this.side = x < this.cx - 25 ? -1 : 1; smp("soft", 0.2, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.013), i; this.hx += (this.side - this.hx) * Math.min(1, dt * 14); this.fl = Math.min(1, this.fl + dt * 0.8);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.8, 1.5) / k; var s = Math.random() < 0.5 ? -1 : 1; this.gs.push({ s: s, x: s < 0 ? -40 : this.W + 10, v: rnd(220, 300) * k, lv: [] }); syn("wind", 0.2, 1 + Math.random() * 0.3); }
      for (i = this.gs.length - 1; i >= 0; i--) { var g = this.gs[i]; g.x -= g.s * g.v * dt; var dist = Math.abs(g.x - this.vx);
        if (dist < 40) { this.gs.splice(i, 1); if (Math.round(this.hx) === g.s) { smp("soft", 0.3, 0.8); this.good(1, this.vx + g.s * 60, this.vy - 120, false); } else { this.fl = 0; syn("whoosh", 0.5, 0.6); this.hurt(); if (this.state !== "play") return; } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, vx = this.vx, vy = this.vy; SC(c, W, H, now / 1000, "room", { gy: vy + 60, pt: this.pt, ground: false, win: false, dark: true }); var gl = this.fl * (0.3 + Math.sin(now / 90) * 0.03); c.fillStyle = "rgba(255,200,100," + gl + ")"; c.beginPath(); c.arc(vx, vy - 60, 200, 0, TAU); c.fill();
      c.fillStyle = "#5a3a2a"; c.fillRect(0, vy + 60, W, H); c.fillStyle = "#6b4a36"; c.fillRect(0, vy + 60, W, 8); c.fillStyle = "#2b2438"; c.fillRect(W * 0.12, this.pt + 70, 90, 120); c.fillStyle = "#3b5070"; c.fillRect(W * 0.12 + 6, this.pt + 76, 78, 108);
      for (i = 0; i < this.gs.length; i++) { var g = this.gs[i]; c.strokeStyle = "rgba(220,230,255,0.5)"; c.lineWidth = 3; for (var q = 0; q < 4; q++) { var yy = vy - 100 + q * 28, xx = g.x + g.s * q * 14; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + g.s * 30, yy - 10, xx + g.s * 60, yy); c.stroke(); } c.save(); c.translate(g.x + g.s * 20, vy - 60); c.rotate(now / 100); c.fillStyle = "#c98a4b"; c.beginPath(); c.ellipse(0, 0, 10, 5, 0, 0, TAU); c.fill(); c.restore(); }
      c.fillStyle = "#f4efe4"; c.fillRect(vx - 18, vy - 50, 36, 110); c.fillStyle = "#e3dccd"; c.fillRect(vx + 6, vy - 50, 12, 110); c.fillStyle = "#c98a4b"; c.beginPath(); c.ellipse(vx, vy + 60, 44, 12, 0, 0, TAU); c.fill(); c.strokeStyle = "#2b2d33"; c.lineWidth = 2; c.beginPath(); c.moveTo(vx, vy - 50); c.lineTo(vx, vy - 60); c.stroke();
      if (this.fl > 0.2) { var fh = 30 * this.fl + Math.sin(now / 70) * 3, lean = -this.hx * 0; c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(vx - 8, vy - 58); c.quadraticCurveTo(vx - 10, vy - 58 - fh * 0.6, vx + lean, vy - 58 - fh); c.quadraticCurveTo(vx + 10, vy - 58 - fh * 0.6, vx + 8, vy - 58); c.fill(); c.fillStyle = "#ffe066"; c.beginPath(); c.ellipse(vx, vy - 64, 4, 8 * this.fl, 0, 0, TAU); c.fill(); } else { c.fillStyle = "rgba(200,200,210,0.4)"; for (i = 0; i < 3; i++) dot(c, vx + Math.sin(now / 200 + i) * 6, vy - 70 - i * 14, 5 + i * 2, "rgba(200,200,210," + (0.4 - i * 0.1) + ")"); }
      var hxp = vx + this.hx * 52; c.save(); c.translate(hxp, vy - 70); c.scale(this.hx < 0 ? -1 : 1, 1); c.fillStyle = "#f0c8a0"; c.beginPath(); c.ellipse(0, 0, 14, 34, 0, 0, TAU); c.fill(); c.fillRect(-2, 28, 30, 18); c.fillStyle = "#e0b088"; c.fillRect(-12, -20, 6, 30); c.restore();
      var n = null; for (i = 0; i < this.gs.length; i++) if (!n || Math.abs(this.gs[i].x - vx) < Math.abs(n.x - vx)) n = this.gs[i]; if (n && Math.round(this.hx) !== n.s) this.ghost(n.s < 0 ? W * 0.2 : W * 0.65, H - this.pb - 40, now);
    }
  }), "build", ["Tocá un lado", "Tapá la vela del viento", "Perdés si se apaga"]);

  /* O2. Nave giratoria: la nave avanza sola; mantené a un lado para girar para ese lado */
  RG("girar", "Nave giratoria", "La nave avanza sola: mantené apretado a la izquierda para girar a la izquierda y a la derecha para girar a la derecha. Juntá estrellas y esquivá las rocas.", "#c77dff", G("Girar", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = this.cx - 25; this.y = this.H * 0.6; this.a = -PI / 2; this.side = 0; this.st2 = null; this.rk = []; this.sp = 2; this.trail = []; },
    drag: function (x) { this.side = x < this.cx - 25 ? -1 : 1; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), i; if (this.holding) this.a += this.side * 3.4 * dt; var v = 150 * Math.sqrt(k); this.x += Math.cos(this.a) * v * dt; this.y += Math.sin(this.a) * v * dt;
      var L = 20, R = this.W - 80, T = this.pt + 40, B = this.H - this.pb - 20; if (this.x < L) this.x = R; if (this.x > R) this.x = L; if (this.y < T) this.y = B; if (this.y > B) this.y = T;
      this.trail.push({ x: this.x, y: this.y }); if (this.trail.length > 14) this.trail.shift();
      if (!this.st2) this.st2 = { x: rnd(40, this.W - 110), y: rnd(this.pt + 80, this.H - this.pb - 60) }; if (Math.hypot(this.st2.x - this.x, this.st2.y - this.y) < 30) { smp("star", 0.4, 1.2); syn("ding", 0.2, 1.4); this.good(1, this.st2.x, this.st2.y - 30, false); this.st2 = null; }
      this.sp -= dt; if (this.sp <= 0 && this.rk.length < 3 + Math.floor(this.t / 15)) { this.sp = rnd(1.5, 2.5); var e = Math.floor(Math.random() * 4), rx = e === 0 ? L : e === 1 ? R : rnd(L, R), ry = e === 2 ? T : e === 3 ? B : rnd(T, B), aa = rnd(0, TAU); this.rk.push({ x: rx, y: ry, vx: Math.cos(aa) * rnd(40, 80) * k, vy: Math.sin(aa) * rnd(40, 80) * k, r: rnd(18, 30), rot: 0, k: Math.random() < 0.5 ? "ss_met_big1" : "ss_met_med1" }); }
      for (i = 0; i < this.rk.length; i++) { var r = this.rk[i]; r.x += r.vx * dt; r.y += r.vy * dt; r.rot += dt; if (r.x < L - 30) r.x = R + 30; if (r.x > R + 30) r.x = L - 30; if (r.y < T - 30) r.y = B + 30; if (r.y > B + 30) r.y = T - 30; if (Math.hypot(r.x - this.x, r.y - this.y) < r.r + 12 && this.invuln <= 0) { smp("boom", 0.4, 1.3); syn("crack", 0.3); this.hurt(); if (this.state !== "play") return; } }
      if (Math.random() < dt * 4) syn("engine", 0.03, 2);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; spaceBg(c, W, H, now / 60);
      if (this.st2) { art(c, "ss_star", this.st2.x, this.st2.y, 30, null, now / 400); }
      for (i = 0; i < this.rk.length; i++) { var r = this.rk[i]; art(c, r.k, r.x, r.y, r.r * 2.2, null, r.rot); }
      for (i = 0; i < this.trail.length; i++) dot(c, this.trail[i].x, this.trail[i].y, 2 + i * 0.3, "rgba(255,180,80," + (i / this.trail.length * 0.6) + ")");
      c.save(); c.translate(this.x, this.y); c.globalAlpha = this.fadeA(); art(c, "ss_ship", 0, 0, 40, null, this.a + PI / 2); c.restore(); c.globalAlpha = 1;
      if (this.ctlT < 2.5) { c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(0, H - this.pb - 120, this.cx - 27, 100); c.fillRect(this.cx - 23, H - this.pb - 120, W - this.cx - 52, 100); this.ghostHold(W * 0.2, H - this.pb - 70, now); }
    }
  }), "space", ["Mantené de un lado para girar", "Juntá estrellas", "Perdés si chocás una roca"]);

  /* O3. Doble salto: tocá para saltar; tocá otra vez en el aire para el salto doble sobre lo alto */
  RG("doblesalto", "Doble salto", "Vas corriendo: tocá para saltar. Si la valla es alta, tocá otra vez en el aire para hacer un salto doble.", "#3ddc84", G("DobleSalto", { jz: true, real: true,
    init: function () { this.gy = this.H - this.pb - 110; this.y = 0; this.vy = 0; this.jumps = 0; this.ob = []; this.nx = this.W + 100; this.off = 0; this.px = this.W * 0.25; },
    act: function () { if (this.jumps >= 2) return; this.vy = this.jumps ? -600 : -600; this.jumps++; syn(this.jumps === 2 ? "boing" : "whoosh", 0.3, this.jumps === 2 ? 1.4 : 1); },
    step: function (dt) {
      var k = 1 + Math.min(0.6, this.t * 0.01), v = 240 * k, i; this.off += v * dt; this.vy += 1500 * dt; this.y += this.vy * dt; if (this.y > 0) { this.y = 0; this.vy = 0; if (this.jumps) syn("step", 0.2, 1); this.jumps = 0; }
      if (this.off + this.W > this.nx - 100) { var tall = Math.random() < 0.45; this.ob.push({ x: this.nx, h: tall ? 130 : 56, tall: tall }); this.nx += rnd(320, 480) * k; }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.x - this.off; if (!o.done && sx < this.px + 10 && sx + 24 > this.px - 10) { if (-this.y < o.h - 4) { o.done = 1; smp("wood", 0.5, 0.8); syn("thud", 0.4); this.hurt(); if (this.state !== "play") return; } } if (!o.done && sx + 24 < this.px - 14) { o.done = 1; this.good(o.tall ? 2 : 1, this.px, this.gy + this.y - 120, o.tall); } if (sx < -60) this.ob.splice(i, 1); }
      if (Math.floor(this.off / 60) !== Math.floor((this.off - v * dt) / 60) && this.y === 0) syn("step", 0.06, 1.6);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; SC(c, W, H, now / 1000, "day", { gy: this.gy, off: this.off, pt: this.pt, ground: false }); c.fillStyle = "#4e9a4a"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#3e8a3a"; for (i = 0; i < W + 60; i += 60) c.fillRect(i - (this.off % 60), this.gy, 30, 8);
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i], sx = o.x - this.off; c.fillStyle = "#ffffff"; c.fillRect(sx, this.gy - o.h, 6, o.h); c.fillRect(sx + 18, this.gy - o.h, 6, o.h); for (var b = 0; b < (o.tall ? 4 : 2); b++) { c.fillStyle = b % 2 ? "#ffffff" : "#ff4d6d"; c.fillRect(sx - 4, this.gy - o.h + b * 26, 32, 12); } }
      var k2 = this.y < 0 ? (this.jumps === 2 ? "tn_f_cheer0" : "tn_f_jump") : "tn_f_run" + (Math.floor(this.off / 40) % 3); c.globalAlpha = this.fadeA(); person(c, k2, this.px, this.gy - 46 + this.y, 92, false, this.jumps === 2 && this.y < 0 ? (this.vy / 600) : 0); c.globalAlpha = 1;
      var n = null; for (i = 0; i < this.ob.length; i++) { var sx2 = this.ob[i].x - this.off; if (!this.ob[i].done && sx2 > this.px) { n = this.ob[i]; break; } } if (n) { var d = n.x - this.off - this.px; var lo = n.tall ? 95 : 60, hi = n.tall ? 150 : 115; if (this.jumps === 0 && d < hi && d > lo) this.ghost(this.cx + 60, H - this.pb - 40, now); else if (n.tall && this.jumps === 1 && this.vy > -220) this.ghost(this.cx + 60, H - this.pb - 40, now); }
    }
  }), "court", ["Tocá para saltar", "Otra vez en el aire si es alta", "Perdés si chocás la valla"]);

  /* O4. Ascensor: el ascensor sube y baja solo; tocá para frenarlo justo en el piso donde espera alguien */
  RG("ascensor2", "Ascensor", "El ascensor sube y baja solo: tocá para frenarlo justo en el piso donde alguien espera, así sube.", "#ff9f1c", G("Ascensor2", { jz: true, real: true, noRamp: true,
    init: function () { this.n = 7; this.top = this.pt + 70; this.fh = (this.H - this.pb - 40 - this.top) / this.n; this.ey = this.top + this.fh * (this.n - 1); this.dir = -1; this.stop = 0; this.wf = this.pick(); this.pat = 9; },
    fy: function (i) { return this.top + this.fh * i; },
    pick: function () { var f; do { f = Math.floor(Math.random() * this.n); } while (Math.abs(this.fy(f) - this.ey) < this.fh * 1.5); return f; },
    act: function () { if (this.stop > 0) return; var d = Math.abs(this.ey - this.fy(this.wf)); this.stop = 0.9; smp("bell", 0.3, 1.2); if (d < this.fh * 0.22) { var pf = d < this.fh * 0.07; this.ey = this.fy(this.wf); syn("ding", 0.3, 1.3); this.good(pf ? 2 : 1, this.cx + 30, this.ey - 30, pf); this.wf = this.pick(); this.pat = 9; } else { smp("error", 0.3); this.hurt(); } },
    step: function (dt) {
      var k = 1 + Math.min(1.4, this.t * 0.014); this.pat -= dt; if (this.pat <= 0) { this.pat = 9; syn("honk", 0.2, 0.6); this.hurt(); if (this.state !== "play") return; this.wf = this.pick(); } if (this.stop > 0) { this.stop -= dt; return; } this.ey += this.dir * 150 * k * dt; if (this.ey < this.top) { this.ey = this.top; this.dir = 1; } if (this.ey > this.fy(this.n - 1)) { this.ey = this.fy(this.n - 1); this.dir = -1; }
      if (Math.random() < dt * 3) syn("engine", 0.02, 0.7);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, sx = this.cx - 25; SC(c, W, H, now / 1000, "city", { gy: H, pt: this.pt, ground: false }); c.fillStyle = "#b3c0c8"; c.fillRect(30, this.top - 30, W - 130, this.fh * this.n + 40);
      for (i = 0; i < this.n; i++) { var y = this.fy(i); c.fillStyle = "#8a9aa6"; c.fillRect(30, y + this.fh - 8, W - 130, 8); c.fillStyle = "#e8eef2"; c.fillRect(46, y + 10, 50, this.fh - 26); c.fillRect(W - 160, y + 10, 50, this.fh - 26); if (i === this.wf) { c.fillStyle = "rgba(255,210,63,0.4)"; c.fillRect(30, y, W - 130, this.fh - 8); c.fillStyle = this.pat < 3 ? "#ff4d6d" : "#3ddc84"; c.fillRect(46, y + this.fh - 16, 50 * this.pat / 9, 4); person(c, "tn_m_idle", sx - 80, y + this.fh - 44, 72, false); } }
      c.fillStyle = "#3a4048"; c.fillRect(sx - 34, this.top - 30, 68, this.fh * this.n + 40); c.strokeStyle = "#5d6570"; c.lineWidth = 2; c.beginPath(); c.moveTo(sx, this.top - 30); c.lineTo(sx, this.ey); c.stroke();
      var ey = this.ey; c.fillStyle = "#ffd23f"; c.fillRect(sx - 30, ey, 60, this.fh - 8); c.fillStyle = "#e8b83a"; c.fillRect(sx - 30, ey, 60, 6); var op = this.stop > 0 ? Math.sin(Math.min(1, (0.9 - this.stop) / 0.3) * PI / 2) : 0; c.fillStyle = "#c9a23a"; c.fillRect(sx - 26, ey + 8, 26 - op * 22, this.fh - 20); c.fillRect(sx + op * 22, ey + 8, 26 - op * 22, this.fh - 20);
      var d = (this.fy(this.wf) - this.ey) * this.dir; if (this.stop <= 0 && d > 0 && d < this.fh * 0.5) this.ghost(this.cx + 60, H - this.pb - 30, now);
    }
  }), "build", ["Tocá para frenar", "En el piso donde espera", "Perdés si frenás mal"]);

  /* O5. Focas: la pelota cae sobre alguna foca; tocá esa foca para que la empuje para arriba */
  RG("focas", "Focas", "La pelota rebota entre tres focas: tocá la foca a la que le va a caer para que la devuelva para arriba.", "#4dc3ff", G("Focas", { jz: true, real: true,
    init: function () { this.gy = this.H - this.pb - 130; this.xs = [this.W * 0.16, this.W * 0.41, this.W * 0.66]; this.up = [0, 0, 0]; this.b = { x: this.xs[1], y: this.pt + 120, vx: 0, vy: 0, tgt: 1, a: 0 }; this.aim(1); },
    aim: function (from) { var t; do { t = Math.floor(Math.random() * 3); } while (t === from && Math.random() < 0.7); var b = this.b, T = rnd(1.1, 1.5) / (1 + Math.min(0.8, this.t * 0.01)); b.tgt = t; b.vx = (this.xs[t] - b.x) / T; b.vy = -(0.5 * 900 * T * T - (this.gy - 40 - b.y)) / T; },
    act: function (x) { var i = 0, bd = 999; for (var j = 0; j < 3; j++) { var d = Math.abs(this.xs[j] - x); if (d < bd) { bd = d; i = j; } } this.up[i] = 0.25; syn("squeak", 0.1, 1.4); var b = this.b; if (i === b.tgt && b.vy > 0 && b.y > this.gy - 150) { smp("punch", 0.3, 1.3); syn("boing", 0.2, 1.1); this.good(1, this.xs[i], this.gy - 120, b.y > this.gy - 80); this.aim(i); } },
    step: function (dt) {
      var b = this.b, i; for (i = 0; i < 3; i++) this.up[i] = Math.max(0, this.up[i] - dt); b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / 20;
      if (b.y > this.gy - 20) { syn("splash", 0.4, 1); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; b.x = this.xs[1]; b.y = this.pt + 120; this.aim(-1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; SC(c, W, H, now / 1000, "day", { gy: this.gy + 10, pt: this.pt, ground: false }); for (i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#ff4d6d" : "#ffffff"; c.beginPath(); c.moveTo(i * (W / 10), 0); c.lineTo((i + 1) * (W / 10), 0); c.lineTo((i + 0.5) * (W / 10), 40); c.fill(); }
      c.fillStyle = "#2f8fd0"; c.fillRect(0, this.gy + 10, W, H); c.fillStyle = "rgba(255,255,255,0.4)"; for (i = 0; i < 12; i++) c.fillRect(((i * 53 + now / 30) % (W + 40)) - 20, this.gy + 30 + (i % 4) * 30, 24, 3);
      for (i = 0; i < 3; i++) { var x = this.xs[i], u = this.up[i] > 0 ? Math.sin((this.up[i] / 0.25) * PI) : 0, y = this.gy - 30 - u * 30; c.fillStyle = "#e8e1d4"; c.fillRect(x - 36, this.gy - 4, 72, 20); c.fillStyle = "#ff4d6d"; c.fillRect(x - 36, this.gy - 4, 72, 6);
        c.save(); c.translate(x, y); c.fillStyle = "#6f7a86"; c.beginPath(); c.ellipse(0, 20, 24, 30, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -14, 15, 16, 0, 0, TAU); c.fill(); c.fillStyle = "#3a4048"; dot(c, -5, -18, 3, "#1b1e24"); dot(c, 5, -18, 3, "#1b1e24"); dot(c, 0, -10, 3.5, "#1b1e24"); c.strokeStyle = "#cfd6dc"; c.lineWidth = 1; c.beginPath(); c.moveTo(-3, -8); c.lineTo(-14, -10); c.moveTo(3, -8); c.lineTo(14, -10); c.stroke(); c.fillStyle = "#5d6570"; c.beginPath(); c.ellipse(-20, 30, 8, 16, 0.6, 0, TAU); c.fill(); c.beginPath(); c.ellipse(20, 30, 8, 16, -0.6, 0, TAU); c.fill(); c.restore(); }
      var b = this.b; c.save(); c.translate(b.x, b.y); c.rotate(b.a); var cols = ["#ff4d6d", "#ffd23f", "#4dc3ff", "#ffffff"]; for (i = 0; i < 4; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 18, i * PI / 2, (i + 1) * PI / 2); c.fill(); } c.restore();
      if (b.vy > 0 && b.y > this.gy - 200) this.ghost(this.xs[b.tgt], this.gy - 20, now);
    }
  }), "circus", ["Tocá la foca", "A la que le cae la pelota", "Perdés si cae al agua"]);

  /* O6. Red de mariposas: tocá donde va a estar la mariposa; la red tarda un poquito en bajar */
  RG("mariposas2", "Red de mariposas", "Tocá para bajar la red: tarda un poquito, así que tocá donde va a estar la mariposa. Las abejas no: pican.", "#c77dff", G("Mariposas2", { jz: true, real: true,
    init: function () { this.bs = []; this.sp = 0.3; this.nt = null; },
    act: function (x, y) { if (this.nt) return; this.nt = { x: x, y: y, t: 0 }; syn("whoosh", 0.3, 1.2); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.sp -= dt; if (this.sp <= 0 && this.bs.length < 4) { this.sp = rnd(0.6, 1.2) / k; var bee = Math.random() < 0.2 && this.t > 5; this.bs.push({ x: rnd(30, this.W - 100), y: this.H + 20, vx: rnd(-60, 60), vy: -rnd(50, 90) * k, ph: rnd(0, 6), c: ["#ff9f1c", "#c77dff", "#4dc3ff", "#ff4d6d"][Math.floor(Math.random() * 4)], bee: bee }); }
      for (i = this.bs.length - 1; i >= 0; i--) { var b = this.bs[i]; b.ph += dt * 8; b.x += (b.vx + Math.sin(b.ph * 0.4) * 80) * dt; b.y += (b.vy + Math.cos(b.ph * 0.5) * 50) * dt; if (b.x < 20) b.vx = Math.abs(b.vx); if (b.x > this.W - 90) b.vx = -Math.abs(b.vx); if (b.y < this.pt - 20) { this.bs.splice(i, 1); if (!b.bee) { syn("squeak", 0.2, 0.6); this.hurt(); if (this.state !== "play") return; } } }
      if (this.nt) { this.nt.t += dt; if (this.nt.t >= 0.22 && !this.nt.done) { this.nt.done = 1; smp("swish", 0.4, 1); for (i = this.bs.length - 1; i >= 0; i--) { var b2 = this.bs[i]; if (Math.hypot(b2.x - this.nt.x, b2.y - this.nt.y) < 44) { this.bs.splice(i, 1); if (b2.bee) { syn("buzz", 0.5, 1); this.hurt(); if (this.state !== "play") return; } else { syn("chirp", 0.2, 1.4); this.good(1, b2.x, b2.y - 30, Math.hypot(b2.x - this.nt.x, b2.y - this.nt.y) < 16); } } } } if (this.nt.t > 0.45) this.nt = null; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_grass", W, H, 0, "#cfeaf7"); c.fillStyle = "rgba(255,255,255,0.1)"; c.fillRect(0, 0, W, H); for (i = 0; i < 12; i++) { var fx = (i * 73) % (W - 60) + 20, fy = H - this.pb - 20 - (i % 3) * 30; c.strokeStyle = "#3a9a3a"; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, H); c.lineTo(fx, fy); c.stroke(); for (var q = 0; q < 5; q++) dot(c, fx + Math.cos(q * 1.26) * 8, fy + Math.sin(q * 1.26) * 8, 6, ["#ff4d6d", "#ffd23f", "#ffffff"][i % 3]); dot(c, fx, fy, 4, "#ff9f1c"); }
      for (i = 0; i < this.bs.length; i++) { var b = this.bs[i]; if (b.bee) { c.save(); c.translate(b.x, b.y); art(c, Math.floor(now / 50) % 2 ? "pr_bee" : "pr_bee_move", 0, 0, 40); c.restore(); continue; } var f = Math.abs(Math.sin(b.ph)); c.save(); c.translate(b.x, b.y); c.fillStyle = b.c; c.beginPath(); c.ellipse(-12 * f - 2, -6, 12 * f + 2, 12, -0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(12 * f + 2, -6, 12 * f + 2, 12, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-8 * f - 2, 8, 8 * f + 2, 8, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(8 * f + 2, 8, 8 * f + 2, 8, -0.4, 0, TAU); c.fill(); c.fillStyle = "#2b2d33"; c.fillRect(-2, -12, 4, 24); c.restore(); }
      if (this.nt) { var n = this.nt, u = Math.min(1, n.t / 0.22); c.save(); c.translate(n.x, n.y - (1 - u) * 80); c.globalAlpha = n.t > 0.22 ? 1 - (n.t - 0.22) / 0.23 : 1; c.strokeStyle = "#8a5a33"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(60, 120); c.stroke(); c.strokeStyle = "#e8e8ec"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.stroke(); c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.fill(); c.restore(); c.globalAlpha = 1; }
      var w = null; for (i = 0; i < this.bs.length; i++) if (!this.bs[i].bee && (!w || this.bs[i].y < w.y)) w = this.bs[i]; if (w) this.ghost(w.x, w.y - 30, now);
    }
  }), "garden", ["Tocá donde va la mariposa", "La red tarda un poco", "Perdés si se escapan o pican"]);

  /* O7. Tuercas: la llave gira sola; tocá cuando calza con la tuerca para ajustarla */
  RG("tuercas", "Tuercas", "La llave gira sola alrededor de la tuerca: tocá justo cuando calza para ajustarla. La tuerca siguiente está en otra rueda.", "#8f98a3", G("Tuercas", { jz: true, real: true, noRamp: true,
    init: function () { this.a = 0; this.w = 2.6; this.ta = 0; this.ns = 0; this.ox = this.cx - 25; this.oy = this.H * 0.48; this.newN(); this.cd = 0; this.ok = 0; },
    newN: function () { this.ta = Math.floor(rnd(0, 6)) * PI / 3; this.pat = 7; },
    act: function () { if (this.cd > 0) return; this.cd = 0.35; var d = Math.abs(Math.atan2(Math.sin(this.a - this.ta), Math.cos(this.a - this.ta))); if (d < 0.18) { smp("metal", 0.5, 1.4); syn("crack", 0.2, 2.2); this.good(1, this.ox, this.oy - 150, d < 0.06); this.ns++; this.ok = 0.3; this.newN(); this.w = (2.4 + Math.min(2, this.ns * 0.08)) * (Math.random() < 0.5 ? 1 : -1); } else { smp("metal", 0.4, 0.6); syn("thud", 0.3, 1.2); this.hurt(); } },
    step: function (dt) { this.cd = Math.max(0, this.cd - dt); this.ok = Math.max(0, this.ok - dt); this.a += this.w * dt; this.pat -= dt; if (this.pat <= 0) { smp("error", 0.3); this.hurt(); if (this.state !== "play") return; this.newN(); } },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, ox = this.ox, oy = this.oy; SC(c, W, H, now / 1000, "workshop", { gy: H * 0.86, pt: this.pt });
      dot(c, ox, oy, 120, "#1f2126"); dot(c, ox, oy, 100, "#2b2d33"); dot(c, ox, oy, 84, "#b8c2cc"); dot(c, ox, oy, 70, "#a3adb7"); dot(c, ox, oy, 24, "#8f98a3");
      for (i = 0; i < 6; i++) { var a = i * PI / 3, x = ox + Math.cos(a) * 52, y = oy + Math.sin(a) * 52, cur = Math.abs(Math.atan2(Math.sin(a - this.ta), Math.cos(a - this.ta))) < 0.01; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = cur ? "#ffd23f" : "#6f777f"; c.beginPath(); for (var q = 0; q < 6; q++) c.lineTo(Math.cos(q * PI / 3) * 10, Math.sin(q * PI / 3) * 10); c.fill(); dot(c, 0, 0, 4, "#3a3f4a"); c.restore(); }
      var wx = ox + Math.cos(this.a) * 52, wy = oy + Math.sin(this.a) * 52; c.save(); c.translate(wx, wy); c.rotate(this.a); c.fillStyle = this.ok ? "#3ddc84" : "#d9dde2"; c.fillRect(8, -8, 110, 16); c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill(); c.fillStyle = "#3a3f4a"; c.beginPath(); for (var r = 0; r < 6; r++) c.lineTo(Math.cos(r * PI / 3) * 10, Math.sin(r * PI / 3) * 10); c.fill(); c.fillStyle = "#ff4d6d"; c.fillRect(80, -9, 40, 18); c.restore();
      var d = Math.abs(Math.atan2(Math.sin(this.a - this.ta), Math.cos(this.a - this.ta))); if (d < 0.5 && d > 0.18) this.ghost(this.cx + 60, H - this.pb - 40, now);
    }
  }), "workshop", ["Tocá cuando calza", "Ajustá la tuerca amarilla", "Perdés si errás"]);

  /* O8. Globos que suben: tocá abajo de un globo para tirarle un dardo derecho para arriba */
  RG("globosube", "Globos que suben", "Los globos suben y se van: tocá debajo de uno y sale un dardo derecho para arriba desde ahí. Apuntá un poco más arriba si van rápido.", "#ff4d6d", G("GlobosSube", { jz: true, real: true,
    init: function () { this.bl = []; this.ds = []; this.sp = 0.3; this.gy = this.H - this.pb - 40; },
    act: function (x) { if (this.ds.length >= 2) return; this.ds.push({ x: clamp(x, 20, this.W - 80), y: this.gy }); syn("whoosh", 0.2, 1.6); smp("pluck", 0.2, 1.2); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.2) / k; this.bl.push({ x: rnd(30, this.W - 100), y: this.H * 0.7 + rnd(0, 80), v: rnd(60, 100) * k, sw: rnd(0, 6), c: ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84", "#c77dff", "#ff9f1c"][Math.floor(Math.random() * 6)] }); }
      for (i = this.ds.length - 1; i >= 0; i--) { var d = this.ds[i]; d.y -= 700 * dt; var hit = false; for (j = this.bl.length - 1; j >= 0; j--) { var b = this.bl[j]; if (Math.abs(b.x - d.x) < 22 && d.y < b.y + 24 && d.y > b.y - 30) { this.bl.splice(j, 1); smp("pop", 0.5, 1.2); this.burst(b.x, b.y, b.c, 8); this.good(1, b.x, b.y - 40, Math.abs(b.x - d.x) < 7); hit = true; } } if (d.y < this.pt - 20) { this.ds.splice(i, 1); } }
      for (i = this.bl.length - 1; i >= 0; i--) { var b2 = this.bl[i]; b2.sw += dt * 2; b2.y -= b2.v * dt; b2.x += Math.sin(b2.sw) * 20 * dt; if (b2.y < this.pt + 10) { this.bl.splice(i, 1); syn("squeak", 0.15, 0.6); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; SC(c, W, H, now / 1000, "day", { gy: this.gy, pt: this.pt, ground: false }); c.fillStyle = "rgba(255,77,109,0.2)"; c.fillRect(0, this.pt + 10, W, 4);
      c.fillStyle = "#6fb24e"; c.fillRect(0, this.gy, W, H); for (i = 0; i < 6; i++) art(c, "pr_bush", 30 + i * 70, this.gy + 4, 50);
      for (i = 0; i < this.bl.length; i++) { var b = this.bl[i]; c.strokeStyle = "#5d6570"; c.lineWidth = 1; c.beginPath(); c.moveTo(b.x, b.y + 24); c.quadraticCurveTo(b.x + 8, b.y + 44, b.x, b.y + 64); c.stroke(); c.fillStyle = b.c; c.beginPath(); c.ellipse(b.x, b.y, 20, 25, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(b.x - 5, b.y + 24); c.lineTo(b.x + 5, b.y + 24); c.lineTo(b.x, b.y + 30); c.fill(); dot(c, b.x - 7, b.y - 9, 5, "rgba(255,255,255,0.5)"); }
      for (i = 0; i < this.ds.length; i++) { var d = this.ds[i]; c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x, d.y + 28); c.stroke(); c.fillStyle = "#8f98a3"; c.beginPath(); c.moveTo(d.x - 4, d.y); c.lineTo(d.x, d.y - 10); c.lineTo(d.x + 4, d.y); c.fill(); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(d.x, d.y + 22); c.lineTo(d.x - 6, d.y + 32); c.lineTo(d.x + 6, d.y + 32); c.fill(); }
      var w = null; for (i = 0; i < this.bl.length; i++) if (!w || this.bl[i].y < w.y) w = this.bl[i]; if (w) this.ghost(w.x, this.gy - 20, now);
    }
  }), "sky", ["Tocá debajo del globo", "El dardo sube derecho", "Perdés si se escapa uno"]);

  /* O9. Paraguas: caen macetas de los balcones; tocá para abrir el paraguas justo cuando la maceta llega */
  RG("paraguas3", "Paraguas", "La señora camina por la vereda y caen macetas de los balcones: tocá para abrir el paraguas justo cuando la maceta llega. Se cierra solo.", "#4dc3ff", G("Paraguas3", { jz: true, real: true,
    init: function () { this.gy = this.H - this.pb - 90; this.px = 0; this.off = 0; this.op = 0; this.cd = 0; this.ps = []; this.sp = 1; },
    act: function () { if (this.cd > 0) return; this.op = 0.45; this.cd = 0.75; smp("swish", 0.4, 1.2); syn("flap", 0.3, 0.7); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.off += 70 * dt; this.op = Math.max(0, this.op - dt); this.cd = Math.max(0, this.cd - dt); this.px = this.cx - 45;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.0, 1.8) / k; this.ps.push({ x: this.px + rnd(-6, 6), y: this.pt + 120, vy: 0, wait: rnd(0.2, 0.6), wob: 0 }); smp("wood", 0.15, 1.8); }
      for (i = this.ps.length - 1; i >= 0; i--) { var p = this.ps[i]; if (p.wait > 0) { p.wait -= dt; p.wob += dt * 30; continue; } p.vy += 700 * k * dt; p.y += p.vy * dt; if (p.y > this.gy - 120) { this.ps.splice(i, 1); if (this.op > 0) { smp("plate", 0.4, 1.4); syn("boing", 0.2, 1.2); this.good(1, this.px, this.gy - 180, this.op > 0.3); } else { smp("plate", 0.6, 0.7); syn("crack", 0.4); this.burst(this.px, this.gy - 100, "#c2563a", 10); this.hurt(); if (this.state !== "play") return; } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#e8d8c0"; c.fillRect(0, 0, W, H); var bw = 120; for (i = -1; i < W / bw + 2; i++) { var x = i * bw - (this.off % bw); c.fillStyle = i % 2 ? "#d9b8a0" : "#c9a890"; c.fillRect(x, 0, bw, this.gy); for (var f = 0; f < 3; f++) { var wy = this.pt + 60 + f * 110; c.fillStyle = "#3a5070"; c.fillRect(x + 30, wy, 60, 70); c.fillStyle = "#8a9aa6"; c.fillRect(x + 20, wy + 70, 80, 8); } }
      c.fillStyle = "#b8b0a0"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#a09888"; for (i = 0; i < W + 60; i += 60) c.fillRect(i - (this.off % 60), this.gy, 3, H);
      for (i = 0; i < this.ps.length; i++) { var p = this.ps[i], wx = p.x + (p.wait > 0 ? Math.sin(p.wob) * 3 : 0); c.fillStyle = "#c2563a"; c.beginPath(); c.moveTo(wx - 16, p.y - 14); c.lineTo(wx + 16, p.y - 14); c.lineTo(wx + 11, p.y + 12); c.lineTo(wx - 11, p.y + 12); c.fill(); c.fillStyle = "#3a9a3a"; for (var q = 0; q < 3; q++) dot(c, wx - 8 + q * 8, p.y - 20, 7, "#3a9a3a"); if (p.wait <= 0) { c.fillStyle = "rgba(0,0,0,0.12)"; c.beginPath(); c.ellipse(this.px, this.gy + 4, 20, 4, 0, 0, TAU); c.fill(); } }
      c.globalAlpha = this.fadeA(); person(c, "tn_f_walk" + (Math.floor(now / 160) % 4), this.px, this.gy - 46, 92, false); c.globalAlpha = 1;
      var o = this.op > 0 ? Math.min(1, (0.45 - this.op) / 0.08 + 0.2) : 0; c.strokeStyle = "#3a4048"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.px + 14, this.gy - 70); c.lineTo(this.px + 14, this.gy - 120); c.stroke();
      if (o > 0) { c.fillStyle = "#4dc3ff"; c.beginPath(); c.moveTo(this.px + 14 - 56 * o, this.gy - 112); c.quadraticCurveTo(this.px + 14, this.gy - 160 * (0.6 + o * 0.4), this.px + 14 + 56 * o, this.gy - 112); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(this.px + 14 - 20 * o, this.gy - 118); c.quadraticCurveTo(this.px + 14, this.gy - 150, this.px + 14 + 20 * o, this.gy - 118); c.fill(); } else { c.fillStyle = "#4dc3ff"; c.fillRect(this.px + 10, this.gy - 126, 8, 30); }
      for (i = 0; i < this.ps.length; i++) { var p2 = this.ps[i]; if (p2.wait <= 0 && p2.y > this.gy - 260 && p2.y < this.gy - 160) { this.ghost(this.cx + 60, H - this.pb - 30, now); break; } }
    }
  }), "city", ["Tocá para abrir el paraguas", "Justo cuando cae la maceta", "Perdés si te pega"]);

  /* O10. Avión cautivo: el avioncito vuela en círculo atado a un hilo; mantené para subir y soltá para bajar, pasá por los aros */
  RG("avioncirculo", "Avión cautivo", "El avioncito da vueltas atado al hilo: mantené apretado para que suba y soltá para que baje. Pasá por los aros.", "#ff9f1c", G("AvionCirculo", { jz: true, real: true, ctl: "hold",
    init: function () { this.a = PI / 2; this.h = 0.5; this.vh = 0; this.ox = this.cx - 25; this.oy = this.H * 0.55; this.rg = []; this.addR(); },
    addR: function () { this.rg.push({ a: this.a + rnd(2.2, 4), h: rnd(0.15, 0.85) }); },
    rad: function (h) { return 70 + h * 70; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01), i, old = this.a; this.a += 1.5 * k * dt; this.vh += (this.holding ? 1.6 : -1.6) * dt; this.vh = clamp(this.vh, -0.9, 0.9); this.h += this.vh * dt; if (this.h < 0) { this.h = 0; this.vh = 0; } if (this.h > 1) { this.h = 1; this.vh = 0; }
      for (i = this.rg.length - 1; i >= 0; i--) { var r = this.rg[i], d0 = ((r.a - old) % TAU + TAU) % TAU, d1 = ((r.a - this.a) % TAU + TAU) % TAU; if (d1 > d0 && d0 < 0.5) { this.rg.splice(i, 1); if (Math.abs(r.h - this.h) < 0.14) { syn("ding", 0.3, 1.2); smp("star", 0.3); this.good(1, this.ox + Math.cos(r.a) * this.rad(r.h), this.oy + Math.sin(r.a) * this.rad(r.h) * 0.5 - this.h * 100 - 30, Math.abs(r.h - this.h) < 0.05); } else { smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } this.addR(); } }
      if (Math.random() < dt * 6) syn("buzz", 0.03, 1.4);
    },
    pos: function (a, h) { var R = 140; return { x: this.ox + Math.cos(a) * R, y: this.oy + Math.sin(a) * R * 0.45 - h * 220 + 60 }; },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#a6dcf2"; c.fillRect(0, 0, W, H); art(c, "jp_cloud", 70, this.pt + 80, 100); c.fillStyle = "#6fb24e"; c.fillRect(0, this.oy - 20, W, H); c.fillStyle = "#5fa23e"; c.beginPath(); c.ellipse(this.ox, this.oy + 60, 160, 60, 0, 0, TAU); c.fill();
      var items = []; for (i = 0; i < this.rg.length; i++) items.push({ t: "r", a: this.rg[i].a, h: this.rg[i].h }); items.push({ t: "p", a: this.a, h: this.h }); items.sort(function (p, q) { return Math.sin(p.a) - Math.sin(q.a); });
      var back = items.filter(function (it) { return Math.sin(it.a) < 0; }), front = items.filter(function (it) { return Math.sin(it.a) >= 0; }); var self = this;
      function drawIt(it) { var p = self.pos(it.a, it.h), s = 0.75 + Math.sin(it.a) * 0.25; if (it.t === "r") { c.strokeStyle = "#ff4d6d"; c.lineWidth = 6 * s; c.beginPath(); c.ellipse(p.x, p.y, 10 * s, 30 * s, 0, 0, TAU); c.stroke(); c.strokeStyle = "rgba(0,0,0,0.15)"; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, p.y + 30 * s); c.lineTo(p.x, self.oy + Math.sin(it.a) * 140 * 0.45 + 60); c.stroke(); } else { c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(self.ox, self.oy - 40); c.lineTo(p.x, p.y); c.stroke(); c.save(); c.translate(p.x, p.y); c.scale(s * (Math.cos(it.a + PI / 2) > 0 ? 1 : -1), s); c.rotate(-self.vh * 0.4); c.globalAlpha = self.fadeA(); c.fillStyle = "#ff9f1c"; c.beginPath(); c.ellipse(0, 0, 26, 8, 0, 0, TAU); c.fill(); c.fillStyle = "#e8e8ec"; c.fillRect(-6, -22, 12, 44); c.fillStyle = "#ff9f1c"; c.fillRect(-26, -10, 8, 20); dot(c, 26, 0, 4, "#3a4048"); c.fillRect(25, -10, 3, 20 * Math.abs(Math.sin(now / 20))); c.restore(); c.globalAlpha = 1; } }
      for (i = 0; i < back.length; i++) drawIt(back[i]); person(c, "tn_m_hold", this.ox, this.oy - 10, 100, Math.cos(this.a) < 0); for (i = 0; i < front.length; i++) drawIt(front[i]);
      var r0 = this.rg[0]; if (r0) { var dd = ((r0.a - this.a) % TAU + TAU) % TAU; if (dd < 1.5) { if (r0.h > this.h + 0.1 && !this.holding) this.ghostHold(this.cx, H - this.pb - 30, now); } }
    }
  }), "garden", ["Mantené: sube. Soltá: baja", "Pasá por los aros", "Perdés si no pasás"]);
