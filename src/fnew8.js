  /* ---------- 100 juegos nuevos, tanda 4 (segunda mitad) ---------- */

  /* 71. Montaña rusa: mantené para acelerar, soltá antes de las curvas rojas */
  var Montana = G("Montana", { jz: true, ctl: "hold",
    init: function () { this.cxp = this.W * 0.3; this.v = 200; this.off = 0; this.seg = []; this.gen = 0; this.bar = 1; this.mk = 0; this.der = 0; while (this.gen < this.W * 3) this.more(); },
    more: function () { var curve = this.gen > 600 && Math.random() < 0.4, len = curve ? rnd(160, 240) : rnd(260, 520); this.seg.push({ x0: this.gen, len: len, curve: curve }); this.gen += len; },
    press: function () {}, release: function () {},
    trackY: function (wx) { return this.cy + 40 + Math.sin(wx / 140) * 50 + Math.sin(wx / 53) * 12; },
    step: function (dt) {
      if (this.der > 0) { this.der -= dt; return; }
      this.v += (this.holding ? 420 : -260) * dt; this.v = clamp(this.v, 180, 640); this.off += this.v * dt;
      while (this.gen < this.off + this.W * 2) this.more();
      while (this.seg.length && this.seg[0].x0 + this.seg[0].len < this.off - 200) this.seg.shift();
      this.bar -= dt * (0.13 + Math.min(0.06, this.t * 0.001)); if (this.bar <= 0) { this.hurt(); if (this.state !== "play") return; this.bar = 0.7; }
      while (this.off - this.mk > 300) { this.mk += 300; this.add(1); this.bar = Math.min(1, this.bar + 0.1); }
      var wx = this.off + this.cxp; for (var i = 0; i < this.seg.length; i++) { var s = this.seg[i]; if (s.curve && wx >= s.x0 && wx < s.x0 + s.len) { if (this.v > 330) { this.der = 0.7; this.v = 180; this.burst(this.cxp, this.trackY(wx) - 20, "#ff4d6d", 10); this.hurt(); } else if (!s.ok) { s.ok = 1; this.good(1, this.cxp, this.trackY(wx) - 60, this.v > 260); } break; } }
    },
    draw: function (now) {
      var c = this.ctx, i, x;
      c.strokeStyle = "rgba(255,255,255,0.18)"; c.lineWidth = 3; for (x = -((this.off) % 60); x < this.W; x += 60) { c.beginPath(); c.moveTo(x, this.trackY(this.off + x) + 6); c.lineTo(x, this.H); c.stroke(); }
      for (i = 0; i < this.seg.length; i++) { var s = this.seg[i], a = s.x0 - this.off, b = a + s.len; if (b < -20 || a > this.W + 20) continue; c.strokeStyle = s.curve ? "#ff4d6d" : "#e6e8ee"; c.lineWidth = 8; c.beginPath(); for (x = Math.max(-10, a); x <= Math.min(this.W + 10, b); x += 8) c.lineTo(x, this.trackY(this.off + x)); c.stroke();
        if (s.curve && a > -40) { var sy = this.trackY(s.x0) - 70; c.fillStyle = "#c9ccd6"; c.fillRect(a - 2, sy, 4, 50); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(a, sy - 26); c.lineTo(a + 22, sy + 8); c.lineTo(a - 22, sy + 8); c.fill(); c.fillStyle = "#fff"; c.fillRect(a - 2, sy - 12, 4, 10); c.fillRect(a - 2, sy, 4, 4); } }
      var wx = this.off + this.cxp, y = this.trackY(wx), ang = Math.atan2(this.trackY(wx + 6) - this.trackY(wx - 6), 12);
      c.save(); c.translate(this.cxp, y - (this.der > 0 ? 30 * Math.sin(this.der * 4) : 0)); c.rotate(ang + (this.der > 0 ? this.der * 3 : 0)); fillR(c, -30, -30, 60, 26, 8, "#ffd23f"); dot(c, -16, -2, 7, "#2a2a33"); dot(c, 16, -2, 7, "#2a2a33"); dot(c, -10, -36, 9, "#ffcc99"); dot(c, 12, -36, 9, "#ffcc99"); c.restore();
      fillR(c, 30, this.pt + 30, 120, 12, 6, "rgba(255,255,255,0.15)"); fillR(c, 30, this.pt + 30, 120 * (this.v - 180) / 460, 12, 6, this.v > 330 ? "#ff4d6d" : "#3ddc84"); c.fillStyle = "#fff"; c.fillRect(30 + 120 * 150 / 460, this.pt + 26, 3, 20);
      bar1(c, this, this.bar, "#ffd23f");
      this.ghost(this.cxp, y + 80, now);
    }
  });
  regD("montana", "Montaña rusa", "Mantené para acelerar. Soltá antes de las curvas rojas.", "#ff4d6d", Montana, "sky");

  /* 72. Fogata: frotá de costado para que el fuego quede en la zona justa */
  var Fogata = G("Fogata", { jz: true, ctl: "drag",
    init: function () { this.heat = 0.6; this.lx = null; this.sec1 = 0; this.fx = this.cx - 20; this.fy = this.cy + 80; },
    drag: function (x) { if (this.lx != null) this.heat = Math.min(1.1, this.heat + Math.abs(x - this.lx) * 0.0011); this.lx = x; },
    release: function () { this.lx = null; },
    step: function (dt) {
      if (!this.holding) this.lx = null;
      this.heat -= dt * (0.16 + Math.min(0.12, this.t * 0.002)); var lo = 0.45, hi = 0.85;
      if (this.heat >= lo && this.heat <= hi) { this.sec1 += dt; if (this.sec1 >= 1) { this.sec1 -= 1; this.good(1, this.fx, this.fy - 160, Math.abs(this.heat - 0.65) < 0.06); } }
      if (this.heat < 0.12) { this.hurt(); if (this.state === "play") this.heat = 0.55; }
      if (this.heat > 1) { this.burst(this.fx, this.fy - 60, "#ff9f1c", 10); this.hurt(); if (this.state === "play") this.heat = 0.6; }
    },
    draw: function (now) {
      var c = this.ctx, x = this.fx, y = this.fy, h = this.heat, i;
      c.fillStyle = "#7a4a22"; c.save(); c.translate(x, y); c.rotate(0.3); fillR(c, -70, -10, 140, 22, 10, "#7a4a22"); c.rotate(-0.6); fillR(c, -70, -10, 140, 22, 10, "#8a5a33"); c.restore();
      for (i = 0; i < 8; i++) rockN(c, x - 90 + i * 26, y + 26, 14);
      var fh = 30 + h * 150, wob = Math.sin(now / 80) * 6; c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(x - 46, y); c.quadraticCurveTo(x - 40 + wob, y - fh * 0.6, x + wob, y - fh); c.quadraticCurveTo(x + 40 - wob, y - fh * 0.6, x + 46, y); c.fill();
      c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(x - 30, y); c.quadraticCurveTo(x - 26 - wob, y - fh * 0.45, x - wob, y - fh * 0.75); c.quadraticCurveTo(x + 26 + wob, y - fh * 0.45, x + 30, y); c.fill();
      c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(x - 14, y); c.quadraticCurveTo(x - 12, y - fh * 0.3, x + wob * 0.5, y - fh * 0.45); c.quadraticCurveTo(x + 12, y - fh * 0.3, x + 14, y); c.fill();
      var gx = this.W - 110, gt = this.pt + 70, gh = this.H - this.pt - this.pb - 200; fillR(c, gx - 12, gt, 24, gh, 12, "rgba(255,255,255,0.15)"); fillR(c, gx - 12, gt + gh * (1 - 0.85), 24, gh * 0.4, 6, "#3ddc84"); fillR(c, gx - 22, gt + gh * (1 - Math.min(1, h)) - 4, 44, 8, 4, "#fff");
      if (h < 0.5) { var gk = (now / 600) % 1; this.ghost(x - 80 + Math.abs(gk * 2 - 1) * 160, y + 90, now); }
    }
  });
  regD("fogata", "Fogata", "Frotá de costado para avivar el fuego. Que quede en la zona verde.", "#ff9f1c", Fogata, "forest");

  /* 73. Guitarra: tocá la cuerda que brilla */
  var Guitarra = G("Guitarra", { jz: true,
    init: function () { this.n = 5; this.ys = []; for (var i = 0; i < this.n; i++) this.ys.push(this.cy - 160 + i * 80); this.lit = []; this.sp = 0.6; this.vb = [0, 0, 0, 0, 0]; },
    act: function (x, y) {
      var k = 0, bd = 1e9; for (var i = 0; i < this.n; i++) { var d = Math.abs(y - this.ys[i]); if (d < bd) { bd = d; k = i; } } this.vb[k] = 0.4;
      for (i = 0; i < this.lit.length; i++) if (this.lit[i].k === k) { var L = this.lit[i]; this.lit.splice(i, 1); this.good(1, x, this.ys[k] - 30, L.t < L.life * 0.5); sfx([196, 247, 294, 392, 494][4 - k], 0.35, "triangle", 0.1, 1); return; }
      this.hurt();
    },
    step: function (dt) {
      var i; for (i = 0; i < this.n; i++) if (this.vb[i] > 0) this.vb[i] -= dt;
      var sp = 1 + Math.min(1.5, this.t * 0.015); this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.45, 0.85) / sp; var k = ri(0, this.n), busy = this.lit.some(function (l) { return l.k === k; }); if (!busy) this.lit.push({ k: k, t: 0, life: Math.max(0.6, 1.1 - this.t * 0.005) }); }
      for (i = this.lit.length - 1; i >= 0; i--) { var L = this.lit[i]; L.t += dt; if (L.t >= L.life) { this.lit.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, i, k;
      fillR(c, 20, this.ys[0] - 50, this.W - 100, this.ys[this.n - 1] - this.ys[0] + 100, 16, "#5a3418"); c.fillStyle = "#c9ccd6"; for (i = 0; i < 6; i++) c.fillRect(40 + i * (this.W - 140) / 5, this.ys[0] - 50, 4, this.ys[this.n - 1] - this.ys[0] + 100);
      for (k = 0; k < this.n; k++) { var on = this.lit.find(function (l) { return l.k === k; }), y = this.ys[k], amp = this.vb[k] > 0 ? Math.sin(now / 15) * 6 * this.vb[k] / 0.4 : 0;
        if (on) { c.fillStyle = "rgba(255,210,63," + (0.35 * (1 - on.t / on.life)) + ")"; c.fillRect(20, y - 26, this.W - 100, 52); }
        c.strokeStyle = on ? "#ffd23f" : "#e6e8ee"; c.lineWidth = 2 + k; c.beginPath(); c.moveTo(20, y); c.quadraticCurveTo(this.cx - 20, y + amp + (on ? Math.sin(now / 25) * 4 : 0), this.W - 80, y); c.stroke(); }
      var o = this.lit[0]; if (o) this.ghost(this.cx - 20, this.ys[o.k] + 30, now);
    }
  });
  regD("guitarra", "Guitarra", "Tocá la cuerda que brilla.", "#ffd23f", Guitarra, "arcade");

  /* 74. Diariero: tocá para tirar el diario cuando el buzón va a pasar */
  var Cartero = G("Cartero", { jz: true,
    init: function () { this.bx = this.W * 0.35; this.by = this.H - this.pb - 90; this.my = this.pt + 170; this.hs = []; this.pp = []; this.off = 0; this.cd = 0; this.gen = 120; },
    act: function () { if (this.cd > 0) return; this.cd = 0.45; this.pp.push({ x: this.bx, y: this.by - 30 }); sfx(400, 0.05, "triangle", 0.04, 1.6); },
    step: function (dt) {
      if (this.cd > 0) this.cd -= dt; var v = 130 * (1 + Math.min(1.2, this.t * 0.012)), i, j; this.off += v * dt;
      while (this.gen < this.off + this.W + 100) { this.gen += rnd(150, 260); this.hs.push({ wx: this.gen, ok: 0 }); }
      for (i = this.pp.length - 1; i >= 0; i--) { var p = this.pp[i], py = p.y; p.y -= 620 * dt; p.x -= 0;
        if (py > this.my && p.y <= this.my) { var hit = false; for (j = 0; j < this.hs.length; j++) { var h = this.hs[j], hx = h.wx - this.off; if (!h.ok && Math.abs(hx - p.x) < 30) { h.ok = 1; hit = true; this.good(1, hx, this.my - 30, Math.abs(hx - p.x) < 10); break; } } if (hit) { this.pp.splice(i, 1); continue; } }
        if (p.y < this.pt) this.pp.splice(i, 1); }
      for (i = this.hs.length - 1; i >= 0; i--) { var q = this.hs[i]; if (q.wx - this.off < this.bx - 60 && !q.ok && !q.miss) { q.miss = 1; this.hurt(); if (this.state !== "play") return; } if (q.wx - this.off < -80) this.hs.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i;
      fillR(c, 0, this.by - 10, this.W, 70, 0, "#5a5f6e"); c.fillStyle = "#fff"; for (i = -((this.off) % 50); i < this.W; i += 50) c.fillRect(i, this.by + 24, 26, 4);
      for (i = 0; i < this.hs.length; i++) { var h = this.hs[i], x = h.wx - this.off; fillR(c, x - 50, this.my - 120, 100, 80, 4, ["#ff9f1c", "#4dc3ff", "#c77dff"][Math.floor(h.wx) % 3]); c.fillStyle = "#8a3a2a"; c.beginPath(); c.moveTo(x - 58, this.my - 118); c.lineTo(x, this.my - 160); c.lineTo(x + 58, this.my - 118); c.fill(); fillR(c, x - 12, this.my - 70, 24, 30, 3, "#3a2418");
        c.fillStyle = "#c9ccd6"; c.fillRect(x - 2, this.my, 4, 40); fillR(c, x - 18, this.my - 14, 36, 22, 8, h.ok ? "#3ddc84" : "#ff4d6d"); }
      for (i = 0; i < this.pp.length; i++) { var p = this.pp[i]; fillR(c, p.x - 10, p.y - 6, 20, 12, 4, "#f4f4f8"); c.fillStyle = "#c9ccd6"; c.fillRect(p.x - 6, p.y - 2, 12, 2); }
      var x0 = this.bx, y0 = this.by; dot(c, x0 - 26, y0 + 20, 16, "#2a2a33"); dot(c, x0 + 26, y0 + 20, 16, "#2a2a33"); c.strokeStyle = "#ff4d6d"; c.lineWidth = 5; c.beginPath(); c.moveTo(x0 - 26, y0 + 20); c.lineTo(x0, y0); c.lineTo(x0 + 26, y0 + 20); c.moveTo(x0, y0); c.lineTo(x0 + 18, y0 - 18); c.stroke(); kid(c, x0, y0 - 20, "#ffd23f", 11);
      var nx = null; for (i = 0; i < this.hs.length; i++) { var q = this.hs[i]; if (!q.ok && q.wx - this.off > this.bx) { nx = q; break; } } if (nx) this.ghost(this.bx, this.by + 70, now);
    }
  });
  regD("cartero", "Diariero", "Tocá para tirar el diario justo cuando pasa el buzón.", "#f4f4f8", Cartero, "city");

  /* 75. Sortija: tocá cuando tu caballito pasa debajo de la sortija */
  var Sortija = G("Sortija", { jz: true,
    init: function () { this.sx = this.cx - 20 + rnd(-60, 60); this.gy = this.cy + 80; this.x = 30; this.v = 110; this.tk = 0; this.cd = 0; this.got = 0; },
    act: function () { if (this.cd > 0) return; this.cd = 0.3;
      if (Math.abs(this.x - this.sx) < 26 && !this.tk) { this.tk = 1; this.got = 0.5; this.good(1, this.sx, this.gy - 220, Math.abs(this.x - this.sx) < 8); }
      else { this.hurt(); } },
    step: function (dt) {
      if (this.cd > 0) this.cd -= dt; if (this.got > 0) this.got -= dt; var px = this.x; this.x += this.v * (1 + Math.min(1.3, this.score * 0.04)) * dt;
      if (px < this.sx + 26 && this.x >= this.sx + 26 && !this.tk) { this.hurt(); if (this.state !== "play") return; }
      if (this.x > this.W - 40) { this.x = -40; this.tk = 0; this.sx = rnd(80, this.W - 140); }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.gy, i;
      c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(-10, this.gy - 260); c.lineTo(this.W / 2 - 30, this.gy - 330); c.lineTo(this.W, this.gy - 260); c.fill();
      for (i = 0; i < 9; i++) { c.fillStyle = i % 2 ? "#fff" : "#ffd23f"; c.beginPath(); c.arc(i * 50 + 10, this.gy - 260, 25, 0, PI); c.fill(); }
      fillR(c, -10, gy + 40, this.W + 20, 30, 10, "#c77dff");
      c.strokeStyle = "#c9ccd6"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.sx + 80, gy - 260); c.lineTo(this.sx + 80, gy - 200); c.lineTo(this.sx, gy - 190); c.stroke();
      if (this.got <= 0 || this.tk === 0) { c.strokeStyle = "#ffd23f"; c.lineWidth = 5; c.beginPath(); c.arc(this.sx, gy - 178, 12, 0, TAU); c.stroke(); }
      var others = [this.x - 160, this.x + 160, this.x - 320]; for (i = -1; i < 3; i++) { var hx = i < 0 ? this.x : others[i], mine = i < 0; if (hx < -60 || hx > this.W + 40) continue; var bob = Math.sin(now / 250 + hx / 60) * 12;
        c.fillStyle = "#e6e8ee"; c.fillRect(hx - 2, gy - 260, 4, 300); fillR(c, hx - 34, gy - 30 + bob, 68, 30, 14, mine ? "#ff9f1c" : "#f4f4f8"); dot(c, hx + 34, gy - 40 + bob, 13, mine ? "#ff9f1c" : "#f4f4f8"); c.fillStyle = "#3a2418"; c.fillRect(hx - 30, gy + bob, 6, 18); c.fillRect(hx + 22, gy + bob, 6, 18);
        if (mine) { kid(c, hx, gy - 60 + bob, "#4dc3ff", 12); c.strokeStyle = "#ffcc99"; c.lineWidth = 5; c.beginPath(); c.moveTo(hx + 4, gy - 80 + bob); c.lineTo(hx + 4, gy - 150 + bob); c.stroke(); if (this.got > 0) { c.strokeStyle = "#ffd23f"; c.beginPath(); c.arc(hx + 4, gy - 160 + bob, 12, 0, TAU); c.stroke(); } } }
      if (!this.tk && this.x < this.sx) this.ghost(this.sx, gy + 110, now);
    }
  });
  regD("sortija", "Sortija", "Tocá cuando tu caballito pasa debajo de la sortija.", "#ffd23f", Sortija, "circus");

  /* 76. Foto: tocá cuando el animal está dentro del cuadro */
  var Foto = G("Foto", { jz: true,
    init: function () { this.fx = this.cx - 20; this.fy = this.cy; this.an = []; this.sp = 0.3; this.flash = 0; },
    act: function () {
      this.flash = 0.12; sfx(1500, 0.04, "square", 0.05, 0.5); var best = null;
      for (var i = 0; i < this.an.length; i++) { var a = this.an[i]; if (!a.shot && Math.abs(a.x - this.fx) < 46 && Math.abs(a.y - this.fy) < 60) { if (!best || Math.abs(a.x - this.fx) < Math.abs(best.x - this.fx)) best = a; } }
      if (best) { best.shot = 1; this.good(1, this.fx, this.fy - 90, Math.abs(best.x - this.fx) < 12); } else this.hurt();
    },
    step: function (dt) {
      if (this.flash > 0) this.flash -= dt; var sp = 1 + Math.min(1.4, this.t * 0.015);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1, 1.8) / sp; var L = Math.random() < 0.5; this.an.push({ x: L ? -40 : this.W, y: this.fy + rnd(-30, 30), d: L ? 1 : -1, v: rnd(110, 190) * sp, k: ri(0, 3), hop: Math.random() < 0.4 }); }
      for (var i = this.an.length - 1; i >= 0; i--) { var a = this.an[i]; a.x += a.d * a.v * dt; if (a.hop) a.oy = -Math.abs(Math.sin(a.x / 30)) * 30; else a.oy = 0;
        if ((a.d > 0 && a.x > this.W + 40) || (a.d < 0 && a.x < -60)) { this.an.splice(i, 1); if (!a.shot) { this.hurt(); if (this.state !== "play") return; } } }
    },
    draw: function (now) {
      var c = this.ctx, i, fx = this.fx, fy = this.fy;
      for (i = 0; i < this.an.length; i++) { var a = this.an[i], x = a.x, y = a.y + (a.oy || 0); c.save(); c.translate(x, y); c.scale(a.d, 1);
        if (a.k === 0) { fillR(c, -26, -14, 52, 28, 14, "#c8873d"); dot(c, 28, -14, 14, "#c8873d"); dot(c, 22, -30, 6, "#c8873d"); dot(c, 34, -18, 2.5, "#222"); }
        else if (a.k === 1) { dot(c, 0, 0, 20, "#f4f4f8"); dot(c, 22, -10, 11, "#f4f4f8"); c.fillStyle = "#f4f4f8"; c.fillRect(16, -40, 5, 26); c.fillRect(24, -40, 5, 26); dot(c, 27, -12, 2.5, "#222"); }
        else { fillR(c, -24, -12, 48, 24, 12, "#ff9f1c"); dot(c, 26, -12, 12, "#ff9f1c"); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(20, -20); c.lineTo(24, -36); c.lineTo(32, -22); c.fill(); c.beginPath(); c.moveTo(-24, 0); c.lineTo(-50, -14); c.lineTo(-40, 4); c.fill(); dot(c, 30, -14, 2.5, "#222"); }
        c.restore(); if (a.shot) { c.strokeStyle = "#3ddc84"; c.lineWidth = 3; c.beginPath(); c.arc(x, y - 40, 8, 0, TAU); c.stroke(); } }
      c.strokeStyle = "#fff"; c.lineWidth = 5; var w = 92, h = 120; c.beginPath(); c.moveTo(fx - w / 2, fy - h / 2 + 22); c.lineTo(fx - w / 2, fy - h / 2); c.lineTo(fx - w / 2 + 22, fy - h / 2); c.moveTo(fx + w / 2 - 22, fy - h / 2); c.lineTo(fx + w / 2, fy - h / 2); c.lineTo(fx + w / 2, fy - h / 2 + 22); c.moveTo(fx + w / 2, fy + h / 2 - 22); c.lineTo(fx + w / 2, fy + h / 2); c.lineTo(fx + w / 2 - 22, fy + h / 2); c.moveTo(fx - w / 2 + 22, fy + h / 2); c.lineTo(fx - w / 2, fy + h / 2); c.lineTo(fx - w / 2, fy + h / 2 - 22); c.stroke(); dot(c, fx, fy, 4, "#ff4d6d");
      if (this.flash > 0) { c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(fx - w / 2, fy - h / 2, w, h); }
      fillR(c, fx - 50, this.H - this.pb - 110, 100, 64, 12, "#3a3a46"); dot(c, fx, this.H - this.pb - 78, 22, "#17121f"); dot(c, fx, this.H - this.pb - 78, 12, "#4dc3ff");
      var n = null; for (i = 0; i < this.an.length; i++) { var q = this.an[i]; if (!q.shot && (q.d > 0 ? q.x < fx : q.x > fx)) { n = q; break; } } if (n) this.ghost(fx, this.H - this.pb - 30, now);
    }
  });
  regD("foto", "Foto", "Tocá cuando el animal está dentro del cuadro.", "#4dc3ff", Foto, "farm");

  /* 77. Clavado: tocá para hacerte bolita y girar, tocá otra vez para abrirte antes del agua */
  var Clavado = G("Clavado", { jz: true,
    init: function () { this.wy = this.H - this.pb - 90; this.top = this.pt + 90; this.dive(); },
    dive: function () { this.y = this.top; this.v = -260; this.rot = 0; this.st = 0; this.wait = 0; this.g = 900 * (1 + Math.min(0.7, this.score * 0.02)); },
    act: function () { if (this.wait) return; if (this.st === 0) { this.st = 1; sfx(500, 0.05, "triangle", 0.05, 1.5); } else if (this.st === 1) { this.st = 2; sfx(700, 0.05, "triangle", 0.05, 1.5); } },
    step: function (dt) {
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.wait = 0; if (this.state === "play") this.dive(); } return; }
      this.v += this.g * dt; this.y += this.v * dt; if (this.st === 1) this.rot += 11 * dt;
      if (this.y >= this.wy) { var spins = Math.floor(this.rot / TAU + 0.15); this.wait = 0.8;
        if (this.st === 1) { this.burst(this.cx - 20, this.wy, "#fff", 12); this.hurt(); }
        else if (spins < 1) { this.burst(this.cx - 20, this.wy, "#bfe9f2", 4); this.hurt(); }
        else { this.burst(this.cx - 20, this.wy, "#bfe9f2", 6); this.good(spins, this.cx - 20, this.wy - 60, spins >= 3); } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, i;
      c.fillStyle = "#c9ccd6"; c.fillRect(x - 120, this.top + 30, 90, 10); c.fillRect(x - 120, this.top + 30, 10, this.wy - this.top);
      c.fillStyle = "rgba(77,195,255,0.4)"; c.fillRect(0, this.wy, this.W, 120); c.fillStyle = "rgba(255,255,255,0.3)"; for (i = 0; i < this.W; i += 40) c.fillRect(i + Math.sin(now / 300 + i) * 6, this.wy + 4, 20, 3);
      var dx = this.st || this.v > 0 ? x : x - 40, y = this.y; c.save(); c.translate(dx, y); c.rotate(this.st === 2 ? PI : this.rot);
      if (this.st === 1) { dot(c, 0, 0, 20, "#ff4d6d"); dot(c, 0, -14, 11, "#ffcc99"); }
      else { fillR(c, -9, -28, 18, 50, 8, "#ff4d6d"); dot(c, 0, -34, 11, "#ffcc99"); c.strokeStyle = "#ffcc99"; c.lineWidth = 6; c.beginPath(); c.moveTo(-6, -40); c.lineTo(-4, -64); c.moveTo(6, -40); c.lineTo(4, -64); c.stroke(); }
      c.restore();
      if (!this.wait) this.ghost(x + 70, this.st === 1 ? this.wy - 40 : y + 40, now);
    }
  });
  regD("clavado", "Clavado", "Tocá para hacerte bolita y girar. Tocá otra vez para abrirte antes del agua.", "#4dc3ff", Clavado, "beach");

  /* 78. Carrera de embolsados: tocá cuando el círculo se llena para saltar */
  var Sacos = G("Sacos", { jz: true,
    init: function () { this.per = 0.75; this.ph = 0; this.done = 0; this.x = 40; this.hop = 0; this.trip = 0; this.fin = this.W - 110; },
    act: function () {
      if (this.trip > 0) return; var d = Math.min(this.ph, this.per - this.ph);
      if (d < 0.13 && !this.done) { this.done = 1; this.hop = 0.3; this.x += 40; this.good(1, this.x, this.cy - 40, d < 0.05); if (this.x >= this.fin) { this.good(3, this.x, this.cy - 90, true); this.x = 40; this.per = Math.max(0.42, this.per - 0.05); } }
      else { this.trip = 0.5; this.hurt(); }
    },
    step: function (dt) {
      if (this.hop > 0) this.hop -= dt; if (this.trip > 0) this.trip -= dt; var pp = this.ph; this.ph += dt;
      if (pp < 0.15 && this.ph >= 0.15) { if (!this.done && this.trip <= 0) { this.trip = 0.4; this.hurt(); if (this.state !== "play") return; } }
      if (this.ph >= this.per) { this.ph -= this.per; this.done = 0; sfx(160, 0.05, "sine", 0.06, 0.8); }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.cy + 40, i, k = this.ph / this.per;
      c.fillStyle = "#2fb36b"; c.fillRect(0, gy + 30, this.W, 100); c.fillStyle = "#fff"; c.fillRect(this.fin + 20, gy - 60, 6, 90); for (i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#fff" : "#222"; c.fillRect(this.fin + 26, gy - 60 + i * 10, 30, 10); }
      var y = gy - (this.hop > 0 ? Math.sin(this.hop / 0.3 * PI) * 50 : 0), x = this.x; fillR(c, x - 22, y - 30, 44, 60, 14, "#c8a46a"); c.strokeStyle = "#8a6a3a"; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 18, y - 24); c.lineTo(x + 18, y - 24); c.stroke(); dot(c, x, y - 50, 18, "#ffcc99"); face(c, x, y - 50, 16, this.trip > 0 ? 2 : 1);
      var rx = this.cx - 20, ry = this.pt + 150, R = 50; c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 10; c.beginPath(); c.arc(rx, ry, R, 0, TAU); c.stroke();
      var fill = 1 - Math.min(1, Math.min(this.ph, this.per - this.ph) / (this.per / 2)); c.strokeStyle = fill > 0.8 ? "#3ddc84" : "#ffd23f"; c.beginPath(); c.arc(rx, ry, R, -PI / 2, -PI / 2 + TAU * (this.ph > this.per / 2 ? k : k)); c.stroke(); dot(c, rx, ry, R * 0.5 * (0.3 + 0.7 * fill), fill > 0.8 ? "#3ddc84" : "rgba(255,255,255,0.2)");
      this.ghost(rx, ry + R + 60, now);
    }
  });
  regD("sacos", "Carrera de embolsados", "Tocá cuando el círculo se completa para dar un salto.", "#3ddc84", Sacos, "farm");

  /* 79. Linterna: arrastrá la luz para espantar a los monstruos */
  var Linterna = G("Linterna", { jz: true, ctl: "drag",
    init: function () { this.lx = this.cx - 20; this.tx = this.lx; this.bed = this.H - this.pb - 70; this.mo = []; this.sp = 0.6; },
    drag: function (x) { this.tx = clamp(x, 40, this.W - 100); },
    step: function (dt) {
      var d = this.tx - this.lx, m = 900 * dt; this.lx += clamp(d, -m, m); var sp = 1 + Math.min(1.4, this.t * 0.014);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.6) / sp; this.mo.push({ x: rnd(50, this.W - 110), y: this.pt + 20, v: rnd(40, 60) * sp, lit: 0, run: 0, k: ri(0, 3) }); }
      for (var i = this.mo.length - 1; i >= 0; i--) { var o = this.mo[i];
        if (o.run) { o.y -= 300 * dt; if (o.y < this.pt - 40) this.mo.splice(i, 1); continue; }
        o.y += o.v * dt; if (Math.abs(o.x - this.lx) < 46 && o.y > this.pt + 30) { o.lit += dt; if (o.lit > 0.45) { o.run = 1; this.good(1, o.x, o.y - 30, false); } } else o.lit = 0;
        if (o.y > this.bed - 50) { this.mo.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, i, lx = this.lx;
      c.fillStyle = "rgba(255,240,170,0.18)"; c.beginPath(); c.moveTo(lx - 10, this.bed - 40); c.lineTo(lx + 10, this.bed - 40); c.lineTo(lx + 50, this.pt); c.lineTo(lx - 50, this.pt); c.fill();
      for (i = 0; i < this.mo.length; i++) { var o = this.mo[i], inL = Math.abs(o.x - lx) < 46; var col = ["#7d4dff", "#3ddc84", "#ff5fa2"][o.k];
        if (inL || o.run) { fillR(c, o.x - 24, o.y - 24, 48, 48, 18, col); c.fillStyle = col; for (var j = 0; j < 3; j++) { c.beginPath(); c.moveTo(o.x - 24 + j * 16, o.y + 22); c.lineTo(o.x - 16 + j * 16, o.y + 34); c.lineTo(o.x - 8 + j * 16, o.y + 22); c.fill(); } }
        dot(c, o.x - 9, o.y - 6, 7, "#fff"); dot(c, o.x + 9, o.y - 6, 7, "#fff"); dot(c, o.x - 9 + (o.run ? 0 : 2), o.y - 4, 3, "#222"); dot(c, o.x + 9 + (o.run ? 0 : 2), o.y - 4, 3, "#222"); }
      fillR(c, 20, this.bed - 30, this.W - 100, 60, 14, "#c77dff"); fillR(c, 30, this.bed - 44, 80, 30, 12, "#f4f4f8"); dot(c, 70, this.bed - 40, 16, "#ffcc99"); face(c, 70, this.bed - 40, 14, 1);
      fillR(c, lx - 10, this.bed - 50, 20, 30, 5, "#3a3a46"); dot(c, lx, this.bed - 52, 9, "#ffe27a");
      var t0 = null; for (i = 0; i < this.mo.length; i++) if (!this.mo[i].run && (!t0 || this.mo[i].y > t0.y)) t0 = this.mo[i]; if (t0) this.ghost(t0.x, this.bed + 10, now);
    }
  });
  regD("linterna", "Linterna", "Arrastrá la linterna para alumbrar a los monstruos y que se escapen.", "#ffe27a", Linterna, "cave");

  /* 80. Escarabajo: tocá rápido para subir la bola hasta arriba */
  var Escarabajo = G("Escarabajo", { jz: true,
    init: function () { this.p = 0.1; this.v = 0; this.lv = 0; this.mk = 0; this.push = 0; this.lim = 12; },
    act: function () { this.v = Math.max(this.v, 0) + 0.15; this.push = 0.1; sfx(300 + this.p * 300, 0.03, "triangle", 0.03, 1.2); },
    step: function (dt) {
      if (this.push > 0) this.push -= dt; var g = 0.5 + this.lv * 0.08; this.v -= g * dt; this.v = clamp(this.v, -0.6, 0.45); this.p += (this.v - 0.03 - this.lv * 0.02) * dt; this.lim -= dt; if (this.lim <= 0) { this.hurt(); if (this.state !== "play") return; this.lim = 12; this.p = 0.1; this.v = 0; this.mk = 0; }
      if (this.p >= 1) { this.good(3, this.W - 140, this.pt + 140, true); this.p = 0.1; this.v = 0; this.lv++; this.mk = 0; this.lim = 12; }
      while (this.p > (this.mk + 1) * 0.2 && this.mk < 4) { this.mk++; this.add(1); }
      if (this.p <= 0) { this.hurt(); if (this.state === "play") { this.p = 0.1; this.v = 0; this.mk = 0; this.lim = 12; } }
    },
    draw: function (now) {
      var c = this.ctx, x0 = 20, y0 = this.H - this.pb - 60, x1 = this.W - 90, y1 = this.pt + 120, i;
      c.fillStyle = "#c8a46a"; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineTo(x1, this.H); c.lineTo(x0, this.H); c.fill();
      for (i = 1; i < 5; i++) { var mx = x0 + (x1 - x0) * i * 0.2, my = y0 + (y1 - y0) * i * 0.2; dot(c, mx, my + 6, 5, i <= this.mk ? "#3ddc84" : "rgba(0,0,0,0.2)"); }
      fillR(c, 30, this.pt + 30, 120 * Math.max(0, this.lim / 12), 10, 5, this.lim < 4 ? "#ff4d6d" : "rgba(255,255,255,0.5)"); flagN(c, x1 - 10, y1); var ang = Math.atan2(y1 - y0, x1 - x0), bx = x0 + (x1 - x0) * this.p, by = y0 + (y1 - y0) * this.p, nx = Math.sin(ang), ny = -Math.cos(ang);
      var R = 30, cx = bx - nx * R * -1, cy = by - R; dot(c, bx + nx * 0, by - R, R, "#7a5230"); dot(c, bx - 10, by - R - 10, 6, "#8a6240");
      var ex = bx - Math.cos(ang) * (R + 18), ey = by - Math.sin(ang) * (R + 18) - 14; c.save(); c.translate(ex, ey); c.rotate(ang); fillR(c, -20, -12, 36, 24, 12, "#2a2a33"); dot(c, 18, -2, 9, "#2a2a33"); c.strokeStyle = "#2a2a33"; c.lineWidth = 3; for (i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-12 + i * 12, 8); c.lineTo(-16 + i * 12 + (this.push > 0 ? 6 : 0), 20); c.stroke(); } c.restore();
      this.ghost(this.cx - 20, this.H - this.pb - 20, now);
    }
  });
  function flagN(c, x, y) { c.fillStyle = "#e6e8ee"; c.fillRect(x - 2, y - 50, 4, 50); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(x + 2, y - 50); c.lineTo(x + 28, y - 40); c.lineTo(x + 2, y - 30); c.fill(); }
  regD("escarabajo", "Escarabajo", "Tocá rápido para subir la bola hasta la bandera.", "#7a5230", Escarabajo, "desert");
