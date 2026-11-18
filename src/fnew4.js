  /* ---------- 100 juegos nuevos, tanda 2 (segunda mitad) ---------- */
  function sheep(c, x, y, s) { var i; for (i = 0; i < 5; i++) dot(c, x - 14 * s + i * 7 * s, y - 4 * s + (i % 2) * 6 * s, 11 * s, "#f4f4f8"); dot(c, x, y, 15 * s, "#f4f4f8"); c.fillStyle = "#2a2a33"; c.fillRect(x - 10 * s, y + 10 * s, 4 * s, 12 * s); c.fillRect(x + 6 * s, y + 10 * s, 4 * s, 12 * s); dot(c, x + 18 * s, y - 4 * s, 9 * s, "#2a2a33"); dot(c, x + 21 * s, y - 6 * s, 2.5 * s, "#fff"); }

  /* 31. Ovejas: tocá para que la oveja salte la cerca */
  var Ovejas = G("Ovejas", { jz: true,
    init: function () { this.gy = this.cy + 90; this.fx = this.W * 0.55; this.sh = []; this.sp = 0.3; this.v = 120; },
    act: function () { var best = null; for (var i = 0; i < this.sh.length; i++) { var s = this.sh[i]; if (s.j > 0 || s.x > this.fx || s.dead) continue; if (!best || s.x > best.x) best = s; } if (best) { best.j = 0.62; sfx(500, 0.06, "triangle", 0.05, 1.6); } },
    step: function (dt) {
      this.v = 120 * (1 + Math.min(1.3, this.t * 0.012));
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.1, 1.9) * 120 / this.v; this.sh.push({ x: -30, j: 0, h: 0, dead: 0 }); }
      for (var i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i];
        if (s.dead) { s.dead -= dt; s.h -= 300 * dt; if (s.dead <= 0) this.sh.splice(i, 1); continue; }
        var px = s.x; s.x += this.v * dt;
        if (s.j > 0) { s.j -= dt; var k = 1 - Math.max(0, s.j) / 0.62; s.h = Math.sin(k * PI) * 95; } else s.h = 0;
        if (px < this.fx - 18 && s.x >= this.fx - 18) { if (s.h > 42) { this.good(1, this.fx, this.gy - 90, s.h > 80); } else { s.dead = 0.6; this.burst(this.fx, this.gy - 20, "#f4f4f8", 8); this.hurt(); if (this.state !== "play") return; continue; } }
        if (s.x > this.W + 30) this.sh.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, fx = this.fx, gy = this.gy;
      c.fillStyle = "#2fb36b"; c.fillRect(0, gy + 22, this.W, this.H - gy);
      c.fillStyle = "#c8873d"; c.fillRect(fx - 22, gy - 34, 8, 58); c.fillRect(fx + 14, gy - 34, 8, 58); c.fillRect(fx - 30, gy - 26, 60, 8); c.fillRect(fx - 30, gy - 4, 60, 8);
      for (i = 0; i < this.sh.length; i++) { var s = this.sh[i]; c.globalAlpha = s.dead ? 0.5 : 1; sheep(c, s.x, gy - s.h, 1); c.globalAlpha = 1; }
      var nx = null; for (i = 0; i < this.sh.length; i++) if (!this.sh[i].j && this.sh[i].x < fx && (!nx || this.sh[i].x > nx.x)) nx = this.sh[i];
      if (nx) this.ghost(nx.x, gy + 60, now);
    }
  });
  regD("ovejas", "Ovejas", "Tocá para que la oveja salte la cerca.", "#f4f4f8", Ovejas, "farm");

  /* 32. Pesca: tocá cuando el corcho se hunde */
  var Pesca = G("Pesca", { jz: true,
    init: function () { this.by = this.cy + 30; this.bx = this.cx - 20; this.cast(); this.fish = 0; },
    cast: function () { this.wait = rnd(1, 2.6); this.bite = 0; this.nib = 0; this.win = Math.max(0.38, 0.75 - this.score * 0.02); },
    act: function () {
      if (this.fish > 0) return;
      if (this.bite > 0) { this.fish = 0.7; this.good(1, this.bx, this.by - 40, this.bite > this.win * 0.6); this.bite = 0; }
      else { this.nib = 0.3; sfx(150, 0.1, "sine", 0.05, 0.7); this.hurt(); if (this.state === "play") this.cast(); }
    },
    step: function (dt) {
      if (this.nib > 0) this.nib -= dt;
      if (this.fish > 0) { this.fish -= dt; if (this.fish <= 0) this.cast(); return; }
      if (this.bite > 0) { this.bite -= dt; if (this.bite <= 0) { this.hurt(); if (this.state === "play") this.cast(); } return; }
      this.wait -= dt; if (this.wait <= 0) { this.bite = this.win; sfx(700, 0.06, "triangle", 0.06, 0.6); vib(20); }
    },
    draw: function (now) {
      var c = this.ctx, bx = this.bx, by = this.by;
      c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(0, by - 6, this.W, 4);
      var ra = -(PI - 1.0), rl = 230, rbx = this.W - 100, rby = this.H - this.pb - 30; c.fillStyle = "#7a4a22"; c.save(); c.translate(rbx, rby); c.rotate(ra); c.fillRect(0, -5, rl, 10); c.restore(); dot(c, rbx + Math.cos(ra) * 40, rby + Math.sin(ra) * 40, 12, "#3a3a46");
      var tipx = rbx + Math.cos(ra) * rl, tipy = rby + Math.sin(ra) * rl;
      var sink = this.bite > 0 ? 22 : (this.wait < 0.6 ? Math.sin(now / 50) * 4 : Math.sin(now / 400) * 3);
      c.strokeStyle = "#e6e8ee"; c.lineWidth = 2; c.beginPath(); c.moveTo(tipx, tipy); c.lineTo(bx, by + sink - 16); c.stroke();
      if (this.fish > 0) { var k = 1 - this.fish / 0.7, fy = by - k * 160; c.fillStyle = "#ff9f1c"; c.beginPath(); c.ellipse(bx, fy, 30, 14, 0.3, 0, TAU); c.fill(); c.beginPath(); c.moveTo(bx - 26, fy - 6); c.lineTo(bx - 46, fy - 22); c.lineTo(bx - 42, fy + 10); c.fill(); dot(c, bx + 16, fy - 4, 3, "#222"); }
      else { dot(c, bx, by + sink - 6, 12, "#ff4d6d"); c.fillStyle = "#fff"; c.fillRect(bx - 12, by + sink - 6, 24, 6); dot(c, bx, by + sink + 4, 9, "#fff"); }
      if (this.bite > 0) { c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 3; var r = 20 + (1 - this.bite / this.win) * 40; c.beginPath(); c.ellipse(bx, by, r, r * 0.35, 0, 0, TAU); c.stroke(); this.ghost(bx, by + 70, now); }
      c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(bx + 40 + Math.sin(now / 700) * 30, by + 60, 26, 9, 0, 0, TAU); c.fill();
    }
  });
  regD("pesca", "Pesca", "Tocá justo cuando el corcho se hunde.", "#ff4d6d", Pesca, "sea");

  /* 33. Malabares: tocá del lado de la mano donde baja la pelota */
  var Malabar = G("Malabar", { jz: true,
    init: function () { this.hy = this.cy + 110; this.hl = this.cx - 110; this.hr = this.cx + 70; this.bl = []; this.add1(0); this.nextAdd = 6; this.kick = [0, 0]; },
    add1: function (side) { var cols = ["#ff4d6d", "#ffd23f", "#3ddc84", "#c77dff"]; this.bl.push({ x: side ? this.hr : this.hl, y: this.hy - 260, vx: 0, vy: 60, col: cols[this.bl.length % 4] }); },
    act: function (x) {
      var right = x > this.cx - 20, hx = right ? this.hr : this.hl, best = null; this.kick[right ? 1 : 0] = 0.12;
      for (var i = 0; i < this.bl.length; i++) { var b = this.bl[i]; if (b.vy > 0 && Math.abs(b.x - hx) < 70 && b.y > this.hy - 110 && b.y < this.hy + 20 && (!best || b.y > best.y)) best = b; }
      if (best) { var tx = right ? this.hl : this.hr, T = 1.1 - Math.min(0.35, this.score * 0.01); best.vy = -600 * T / 1.1; best.vx = (tx - best.x) / (T * 1.2); this.good(1, hx, this.hy - 30, best.y > this.hy - 50); }
    },
    step: function (dt) {
      for (var k = 0; k < 2; k++) if (this.kick[k] > 0) this.kick[k] -= dt;
      if (this.score >= this.nextAdd && this.bl.length < 3) { this.add1(this.bl.length % 2); this.nextAdd += 10; }
      for (var i = this.bl.length - 1; i >= 0; i--) { var b = this.bl[i]; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
        if (b.x < this.hl - 20) { b.x = this.hl - 20; b.vx = 0; } if (b.x > this.hr + 20) { b.x = this.hr + 20; b.vx = 0; }
        if (b.y > this.hy + 70) { this.burst(b.x, this.hy + 60, b.col, 6); this.bl.splice(i, 1); this.hurt(); if (this.state !== "play") return; this.add1(ri(0, 2)); } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, i;
      fillR(c, x - 34, this.hy - 10, 68, 110, 20, "#c77dff"); dot(c, x, this.hy - 36, 30, "#ffcc99"); face(c, x, this.hy - 36, 26, 1);
      c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(x - 26, this.hy - 56); c.lineTo(x, this.hy - 100); c.lineTo(x + 26, this.hy - 56); c.fill(); dot(c, x, this.hy - 102, 7, "#ffd23f");
      var ly = this.hy + (this.kick[0] > 0 ? -16 : 0), ry = this.hy + (this.kick[1] > 0 ? -16 : 0);
      c.strokeStyle = "#ffcc99"; c.lineWidth = 12; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 30, this.hy + 10); c.lineTo(this.hl, ly); c.moveTo(x + 30, this.hy + 10); c.lineTo(this.hr, ry); c.stroke(); c.lineCap = "butt";
      dot(c, this.hl, ly, 13, "#ffcc99"); dot(c, this.hr, ry, 13, "#ffcc99");
      for (i = 0; i < this.bl.length; i++) { var b = this.bl[i]; dot(c, b.x, b.y, 16, b.col); c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, 10, -2.4, -1.2); c.stroke(); }
      var low = null; for (i = 0; i < this.bl.length; i++) if (this.bl[i].vy > 0 && (!low || this.bl[i].y > low.y)) low = this.bl[i];
      if (low) this.ghost(low.x < x ? this.hl : this.hr, this.hy + 50, now);
    }
  });
  regD("malabar", "Malabares", "Tocá del lado de la mano donde baja la pelota.", "#c77dff", Malabar, "circus");

  /* 34. Hamaca: tocá cuando la hamaca está atrás de todo para ir más alto */
  var Hamaca = G("Hamaca", { jz: true,
    init: function () { this.px = this.cx - 20; this.py = this.pt + 110; this.L = Math.min(300, this.H * 0.42); this.amp = 0.55; this.ph = 0; this.w = 2.6; this.tapped = 0; this.lo = 0.25; },
    act: function () {
      var a = this.amp * Math.sin(this.ph), v = Math.cos(this.ph);
      var back = -a / this.amp; // 1 = atrás de todo
      if (back > 0.82 && this.tapped <= 0) { this.amp = Math.min(1.35, this.amp + 0.2); this.good(1, this.px - Math.sin(-this.amp) * this.L, this.py + this.L * 0.8, back > 0.95); this.tapped = 0.5; }
      else if (this.tapped <= 0) { this.amp = Math.max(0, this.amp - 0.07); this.tapped = 0.2; sfx(160, 0.08, "sine", 0.05, 0.7); }
    },
    step: function (dt) {
      if (this.tapped > 0) this.tapped -= dt; this.ph += this.w * dt; this.amp -= dt * (0.04 + Math.min(0.03, this.t * 0.0008));
      if (this.amp < this.lo) { this.hurt(); if (this.state === "play") this.amp = 0.55; }
    },
    draw: function (now) {
      var c = this.ctx, a = this.amp * Math.sin(this.ph), px = this.px, py = this.py, L = this.L;
      c.strokeStyle = "#c8673d"; c.lineWidth = 10; c.beginPath(); c.moveTo(px - 150, this.H - this.pb - 20); c.lineTo(px - 60, py - 14); c.lineTo(px + 60, py - 14); c.lineTo(px + 150, this.H - this.pb - 20); c.stroke();
      var sx = px + Math.sin(a) * L, sy = py + Math.cos(a) * L;
      c.strokeStyle = "#e6e8ee"; c.lineWidth = 3; c.beginPath(); c.moveTo(px - 18, py); c.lineTo(sx - 18, sy); c.moveTo(px + 18, py); c.lineTo(sx + 18, sy); c.stroke();
      c.save(); c.translate(sx, sy); c.rotate(-a); fillR(c, -30, -4, 60, 10, 4, "#ffd23f"); kid(c, 0, -28, "#3ddc84", 13); c.restore();
      var bx = px + Math.sin(-this.amp) * L, by = py + Math.cos(this.amp) * L;
      dot(c, bx, by, 10, "rgba(61,220,132,0.5)");
      this.ghost(bx, by + 50, now);
    }
  });
  regD("hamaca", "Hamaca", "Tocá cuando la hamaca está atrás de todo para ir más alto.", "#ffd23f", Hamaca, "garden");

  /* 35. Prensa: tocá para bajar la prensa cuando la lata está abajo */
  var Prensa = G("Prensa", { jz: true,
    init: function () { this.gy = this.cy + 70; this.px = this.cx - 20; this.it = []; this.sp = 0.3; this.v = 110; this.pr = 0; },
    act: function () { if (this.pr > 0) return; this.pr = 0.42; var hit = false;
      for (var i = this.it.length - 1; i >= 0; i--) { var o = this.it[i]; if (!o.sq && Math.abs(o.x - this.px) < 34) { o.sq = 1; hit = true; this.good(1, o.x, this.gy - 40, Math.abs(o.x - this.px) < 10); } }
      if (!hit) sfx(140, 0.1, "square", 0.05, 0.6); },
    step: function (dt) {
      if (this.pr > 0) this.pr -= dt; this.v = 110 * (1 + Math.min(1.5, this.t * 0.014));
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.4) * 110 / this.v; this.it.push({ x: -30, sq: 0, k: ri(0, 3) }); }
      for (var i = this.it.length - 1; i >= 0; i--) { var o = this.it[i]; o.x += this.v * dt; if (o.x > this.W - 40) { this.it.splice(i, 1); if (!o.sq) { this.hurt(); if (this.state !== "play") return; } } }
    },
    draw: function (now) {
      var c = this.ctx, i, gy = this.gy, px = this.px;
      fillR(c, -10, gy, this.W + 20, 26, 10, "#3a3a46"); c.fillStyle = "#5a5f6e"; var off = (now / 1000 * this.v) % 30; for (i = -1; i < this.W / 30 + 1; i++) c.fillRect(i * 30 + off, gy + 8, 14, 10);
      var cols = ["#ff4d6d", "#3ddc84", "#4dc3ff"];
      for (i = 0; i < this.it.length; i++) { var o = this.it[i], col = cols[o.k]; if (o.sq) { fillR(c, o.x - 30, gy - 12, 60, 12, 4, col); } else { fillR(c, o.x - 20, gy - 64, 40, 64, 8, col); c.fillStyle = "rgba(255,255,255,0.75)"; c.fillRect(o.x - 20, gy - 44, 40, 14); c.fillStyle = "#c9ccd6"; c.fillRect(o.x - 18, gy - 68, 36, 6); } }
      var down = this.pr > 0 ? Math.sin((1 - this.pr / 0.42) * PI) : 0, top = this.pt + 60, ph = top + (gy - 70 - top) * 0.3 + down * (gy - 12 - (top + (gy - 70 - top) * 0.3) - 40);
      c.fillStyle = "#7d8494"; c.fillRect(px - 10, top, 20, ph - top); fillR(c, px - 44, ph, 88, 40, 6, "#c9ccd6"); c.fillStyle = "#ffd23f"; for (i = 0; i < 4; i++) c.fillRect(px - 40 + i * 22, ph + 30, 12, 10);
      fillR(c, px - 70, top - 30, 140, 34, 8, "#5a5f6e");
      var nx = null; for (i = 0; i < this.it.length; i++) if (!this.it[i].sq && this.it[i].x < px + 30 && (!nx || this.it[i].x > nx.x)) nx = this.it[i];
      if (nx) this.ghost(px, gy + 70, now);
    }
  });
  regD("prensa", "Prensa", "Tocá para bajar la prensa cuando la lata está abajo.", "#c9ccd6", Prensa, "workshop");

  /* 36. Inflador: tocá rápido para mantener la rueda en la zona verde */
  var Inflador = G("Inflador", { jz: true,
    init: function () { this.p = 0.3; this.pump = 0; this.inT = 0; this.lo = 0.45; this.hi = 0.75; },
    act: function () { this.p += 0.065; this.pump = 0.15; sfx(260 + this.p * 300, 0.05, "triangle", 0.04, 1.3); if (this.p > 1) { this.burst(this.cx - 20, this.cy - 20, "#2a2a33", 12); this.p = 0.3; this.hurt(); } },
    step: function (dt) {
      if (this.pump > 0) this.pump -= dt; this.p -= dt * (0.12 + Math.min(0.2, this.t * 0.004)); if (this.p < 0) this.p = 0;
      var span = Math.max(0.16, 0.3 - this.t * 0.002); var mid = 0.6 + Math.sin(this.t * 0.5) * 0.12; this.lo = mid - span / 2; this.hi = mid + span / 2;
      if (this.p >= this.lo && this.p <= this.hi) { this.inT += dt; if (this.inT >= 1) { this.inT -= 1; this.good(1, this.cx - 20, this.cy - 140, Math.abs(this.p - mid) < 0.04); } }
      else if (this.p < this.lo - 0.25) { this.hurt(); if (this.state === "play") this.p = 0.4; }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, y = this.cy - 20, r = 50 + this.p * 70, i;
      dot(c, x, y, r, "#2a2a33"); dot(c, x, y, r * 0.6, "#7d8494"); dot(c, x, y, r * 0.18, "#c9ccd6");
      c.strokeStyle = "#7d8494"; c.lineWidth = 3; for (i = 0; i < 12; i++) { var a = i * TAU / 12; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6); c.stroke(); }
      var gx = this.W - 110, gt = this.pt + 70, gh = this.H - this.pt - this.pb - 200; fillR(c, gx - 12, gt, 24, gh, 12, "rgba(255,255,255,0.15)");
      fillR(c, gx - 12, gt + gh * (1 - this.hi), 24, gh * (this.hi - this.lo), 6, "#3ddc84"); fillR(c, gx - 22, gt + gh * (1 - Math.min(1, this.p)) - 4, 44, 8, 4, "#fff");
      var hx = x - 40, hy = this.H - this.pb - 60, d = this.pump > 0 ? 20 : 0; c.fillStyle = "#ff4d6d"; c.fillRect(hx - 16, hy - 70, 32, 80); c.fillStyle = "#c9ccd6"; c.fillRect(hx - 3, hy - 120 + d, 6, 56); fillR(c, hx - 30, hy - 126 + d, 60, 12, 6, "#3a3a46");
      c.strokeStyle = "#2a2a33"; c.lineWidth = 6; c.beginPath(); c.moveTo(hx + 16, hy); c.quadraticCurveTo(x + 10, hy + 10, x, y + r - 6); c.stroke();
      if (this.p < this.lo) this.ghost(hx, hy - 150, now);
    }
  });
  regD("inflador", "Inflador", "Tocá rápido para que la rueda quede en la zona verde.", "#3ddc84", Inflador, "road");

  /* 37. Cruzá la calle: tocá para avanzar un carril, que no te pise un auto */
  var Cruzar = G("Cruzar", { jz: true,
    init: function () { this.lh = 62; this.nl = 6; this.base = this.H - this.pb - 50; this.setup(); },
    setup: function () { this.row = 0; this.top = 0; this.hop = 0; this.ln = []; var sp = 1 + Math.min(1.4, this.score * 0.04); for (var i = 0; i < this.nl; i++) { var d = i % 2 ? -1 : 1, cars = [], n = ri(1, 3 + (this.score > 20 ? 1 : 0)), gap = (this.W + 160) / n, ofs = rnd(0, gap); for (var k = 0; k < n; k++) cars.push(ofs + k * gap - 80); this.ln.push({ d: d, v: rnd(60, 125) * sp, cars: cars, w: rnd(60, 90), col: ["#ff4d6d", "#ffd23f", "#4dc3ff", "#c77dff", "#ff9f1c"][ri(0, 5)] }); } },
    yOf: function (r) { return this.base - r * this.lh; },
    act: function () { if (this.hop > 0) return; this.row++; this.hop = 0.12; if (this.row > this.top) { this.top = this.row; if (this.row <= this.nl) this.good(1, this.cx - 20, this.yOf(this.row), false); } else sfx(520, 0.04, "square", 0.04, 1.4); if (this.row > this.nl) { this.good(3, this.cx - 20, this.yOf(this.row), true); this.setup(); } },
    step: function (dt) {
      if (this.hop > 0) this.hop -= dt; var x = this.cx - 20;
      for (var i = 0; i < this.ln.length; i++) { var L = this.ln[i]; for (var k = 0; k < L.cars.length; k++) { L.cars[k] += L.d * L.v * dt; if (L.d > 0 && L.cars[k] > this.W + 80) L.cars[k] -= this.W + 160; if (L.d < 0 && L.cars[k] < -80) L.cars[k] += this.W + 160;
        if (this.row === i + 1 && Math.abs(L.cars[k] - x) < L.w / 2 + 12) { this.burst(x, this.yOf(this.row), "#ffcc99", 8); this.hurt(); if (this.state !== "play") return; this.row = 0; } } }
    },
    draw: function (now) {
      var c = this.ctx, i, k, x = this.cx - 20;
      fillR(c, 0, this.yOf(0) - this.lh / 2, this.W, this.lh, 0, "#2fb36b"); fillR(c, 0, this.yOf(this.nl + 1) - this.lh / 2, this.W, this.lh, 0, "#2fb36b");
      for (i = 0; i < this.nl; i++) { var y = this.yOf(i + 1), L = this.ln[i]; fillR(c, 0, y - this.lh / 2, this.W, this.lh, 0, i % 2 ? "#3a3a46" : "#444452"); c.fillStyle = "rgba(255,255,255,0.35)"; for (k = 0; k < this.W; k += 44) c.fillRect(k, y - this.lh / 2 - 1, 22, 2);
        for (k = 0; k < L.cars.length; k++) spCar(c, L.cars[k] - L.w / 2, y - 18, L.w, 36, L.col, L.d); }
      var py = this.yOf(this.row) + (this.hop > 0 ? -10 : 0); dot(c, x, py, 15, "#ffd23f"); face(c, x, py, 14, 1); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(x - 4, py + 2); c.lineTo(x + 4, py + 2); c.lineTo(x, py + 9); c.fill();
      this.ghost(x + 60, py - 20, now);
    }
  });
  regD("cruzar", "Cruzá la calle", "Tocá para avanzar un carril. Que no te pise un auto.", "#ffd23f", Cruzar, "city");

  /* 38. Camaleón: tocá la mosca para sacar la lengua */
  var Camaleon = G("Camaleon", { jz: true,
    init: function () { this.mx = 70; this.my = this.H - this.pb - 120; this.fl = []; this.sp = 0.2; this.tg = null; this.tl = 0; this.miss = 0; },
    act: function (x, y) {
      if (this.tl > 0) return; this.tg = { x: x, y: y }; this.tl = 0.28; this.got = null;
      for (var i = 0; i < this.fl.length; i++) { var f = this.fl[i]; if (Math.hypot(f.x - x, f.y - y) < 46) { this.got = f; break; } }
    },
    step: function (dt) {
      var i; this.sp -= dt; if (this.sp <= 0 && this.fl.length < 3) { this.sp = rnd(0.6, 1.2); this.fl.push({ x: this.W + 20, y: rnd(this.pt + 80, this.my - 80), a: rnd(0, TAU), v: rnd(70, 120) * (1 + Math.min(1.2, this.t * 0.012)), life: 0 }); }
      for (i = this.fl.length - 1; i >= 0; i--) { var f = this.fl[i]; f.life += dt; f.a += rnd(-3, 3) * dt; f.x -= f.v * dt; f.y += Math.sin(f.a + f.life * 4) * 60 * dt; f.y = clamp(f.y, this.pt + 60, this.my - 40);
        if (f.x < -20) { this.fl.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
      if (this.tl > 0) { var p = this.tl; this.tl -= dt; if (p > 0.14 && this.tl <= 0.14 && this.got) { var j = this.fl.indexOf(this.got); if (j >= 0) { this.fl.splice(j, 1); this.good(1, this.got.x, this.got.y, false); } } }
    },
    draw: function (now) {
      var c = this.ctx, i, mx = this.mx, my = this.my;
      c.fillStyle = "#7a4a22"; c.save(); c.translate(0, my + 30); c.rotate(-0.08); c.fillRect(-10, 0, this.W * 0.6, 16); c.restore();
      for (i = 0; i < this.fl.length; i++) { var f = this.fl[i], w = Math.sin(now / 30 + i) * 6; c.fillStyle = "rgba(220,240,255,0.7)"; c.beginPath(); c.ellipse(f.x - 4, f.y - 8, 8, 4 + w * 0.3, -0.5, 0, TAU); c.ellipse(f.x + 4, f.y - 8, 8, 4 - w * 0.3, 0.5, 0, TAU); c.fill(); dot(c, f.x, f.y, 8, "#2a2a33"); dot(c, f.x - 6, f.y - 2, 3, "#ff4d6d"); }
      if (this.tl > 0 && this.tg) { var k = this.tl > 0.14 ? (0.28 - this.tl) / 0.14 : this.tl / 0.14, tx = mx + 30 + (this.tg.x - mx - 30) * k, ty = my - 10 + (this.tg.y - my + 10) * k;
        c.strokeStyle = "#ff5fa2"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(mx + 30, my - 10); c.lineTo(tx, ty); c.stroke(); c.lineCap = "butt"; dot(c, tx, ty, 9, "#ff5fa2"); }
      c.fillStyle = "#3ddc84"; c.beginPath(); c.ellipse(mx - 20, my + 6, 46, 26, 0, 0, TAU); c.fill(); dot(c, mx + 18, my - 6, 26, "#3ddc84"); c.strokeStyle = "#3ddc84"; c.lineWidth = 10; c.beginPath(); c.arc(mx - 70, my + 20, 18, -1, 2.6); c.stroke();
      dot(c, mx + 22, my - 18, 11, "#2fb36b"); dot(c, mx + 24, my - 18, 6, "#fff"); dot(c, mx + 26, my - 18, 3, "#222");
      c.fillStyle = "#2fb36b"; for (i = 0; i < 4; i++) dot(c, mx - 50 + i * 20, my - 8, 5, "#2fb36b");
      if (this.fl[0]) this.ghost(this.fl[0].x, this.fl[0].y + 30, now);
    }
  });
  regD("camaleon", "Camaleón", "Tocá la mosca para que el camaleón saque la lengua.", "#3ddc84", Camaleon, "forest");

  /* 39. Frená el tren: mantené para frenar y que pare en la raya */
  var Frenar = G("Frenar", { jz: true, ctl: "hold",
    init: function () { this.ty = this.cy + 60; this.go(); },
    go: function () { this.x = -40; this.v = rnd(220, 280) * (1 + Math.min(0.5, this.score * 0.02)); this.mk = rnd(this.W * 0.55, this.W - 140); this.stop = 0; this.res = 0; },
    press: function () {}, release: function () {},
    step: function (dt) {
      if (this.stop > 0) { this.stop -= dt; if (this.stop <= 0) this.go(); return; }
      if (this.holding && this.x > 0) this.v = Math.max(0, this.v - 260 * dt);
      this.x += this.v * dt;
      if (this.v <= 0) { var d = Math.abs(this.x - this.mk); if (d < 30) { this.res = 1; this.good(d < 8 ? 3 : 1, this.mk, this.ty - 70, d < 8); } else { this.res = -1; this.hurt(); } this.stop = 0.9; }
      else if (this.x > this.mk + 30) { this.res = -1; this.hurt(); this.stop = 0.9; this.v = 0; }
    },
    draw: function (now) {
      var c = this.ctx, i, ty = this.ty;
      c.fillStyle = "#7a4a22"; for (i = 0; i < this.W; i += 26) c.fillRect(i, ty + 26, 14, 10); c.fillStyle = "#c9ccd6"; c.fillRect(0, ty + 22, this.W, 5);
      fillR(c, this.mk - 30, ty + 40, 60, 10, 4, this.res > 0 ? "#3ddc84" : "#ffd23f"); c.fillStyle = "#fff"; c.fillRect(this.mk - 2, ty - 70, 4, 110); dot(c, this.mk, ty - 76, 10, this.res < 0 ? "#ff4d6d" : "#3ddc84");
      var x = this.x; fillR(c, x - 170, ty - 30, 70, 46, 6, "#4dc3ff"); fillR(c, x - 90, ty - 50, 90, 66, 8, "#ff4d6d"); fillR(c, x - 70, ty - 40, 30, 22, 4, "#bfe9f2"); fillR(c, x - 96, ty - 60, 40, 12, 4, "#2a2a33"); c.fillStyle = "#2a2a33"; c.fillRect(x - 30, ty - 76, 16, 28);
      for (i = 0; i < 4; i++) dot(c, x - 155 + i * (i < 2 ? 38 : 30) + (i >= 2 ? 30 : 0), ty + 18, 10, "#2a2a33");
      if (this.holding && this.v > 0) { dot(c, x - 6, ty + 16, 4, "#ffd23f"); dot(c, x - 60, ty + 16, 4, "#ffd23f"); }
      if (this.v > 0) { var smk = (now / 200) % 1; dot(c, x - 22 - smk * 30, ty - 84 - smk * 30, 8 + smk * 10, "rgba(230,232,238," + (0.6 - smk * 0.5) + ")"); }
      if (this.stop <= 0) this.ghost(this.cx - 20, ty + 100, now);
    }
  });
  regD("frenar", "Frená el tren", "Mantené apretado para frenar. Que pare en la raya.", "#ff4d6d", Frenar, "desert");

  /* 40. Remo: tocá izquierda y derecha alternando para remar */
  var Remo = G("Remo", { jz: true,
    init: function () { this.last = -1; this.bv = 0; this.dist = 0; this.ox = 0; this.ov = 0; this.oL = 0; this.oR = 0; this.mk = 0; this.rv = 80; },
    act: function (x) { var s = x < this.cx - 20 ? 0 : 1; if (s === 0) this.oL = 0.25; else this.oR = 0.25;
      if (s !== this.last) { this.bv = Math.min(380, this.bv + 60); this.last = s; sfx(s ? 420 : 360, 0.05, "triangle", 0.05, 1.2); } else { this.bv *= 0.6; sfx(150, 0.06, "sine", 0.05, 0.7); } },
    step: function (dt) {
      if (this.oL > 0) this.oL -= dt; if (this.oR > 0) this.oR -= dt;
      this.bv *= Math.pow(0.55, dt); this.dist += this.bv * dt; this.rv = 80 * (1 + Math.min(1.5, this.t * 0.02)); this.ox += this.rv * dt;
      while (this.dist - this.mk > 300) { this.mk += 300; this.good(1, this.cx - 20, this.cy - 60, this.bv > 300); }
      if (this.ox > this.dist + 260) { this.hurt(); if (this.state === "play") this.ox = this.dist - 200; }
    },
    draw: function (now) {
      var c = this.ctx, i, x = this.cx - 20, y = this.cy + 40, sc = this.dist;
      c.fillStyle = "rgba(255,255,255,0.15)"; for (i = 0; i < 14; i++) { var yy = ((i * 80 + sc * 0.8) % (this.H + 80)) - 40; c.fillRect(30 + (i * 53) % (this.W - 120), yy, 40, 4); }
      c.fillStyle = "#c8873d"; for (i = 0; i < 10; i++) { var by = ((i * 140 + sc) % (this.H + 140)) - 70; c.fillRect(0, by, 18, 30); c.fillRect(this.W - 88, by + 60, 18, 30); }
      var oy = y + (this.dist - this.ox) * 0.9; if (oy < this.H) { fillR(c, x - 24, oy - 40, 48, 80, 24, "#ff4d6d"); dot(c, x, oy - 50, 14, "#ffcc99"); }
      var aL = this.oL > 0 ? 0.6 : -0.2, aR = this.oR > 0 ? -0.6 : 0.2;
      c.strokeStyle = "#7a4a22"; c.lineWidth = 6; c.save(); c.translate(x - 22, y); c.rotate(aL); c.beginPath(); c.moveTo(0, 0); c.lineTo(-70, 0); c.stroke(); fillR(c, -84, -8, 22, 16, 6, "#7a4a22"); c.restore();
      c.save(); c.translate(x + 22, y); c.rotate(aR); c.beginPath(); c.moveTo(0, 0); c.lineTo(70, 0); c.stroke(); fillR(c, 62, -8, 22, 16, 6, "#7a4a22"); c.restore();
      fillR(c, x - 26, y - 50, 52, 100, 26, "#3ddc84"); fillR(c, x - 18, y - 40, 36, 80, 18, "#2fb36b"); dot(c, x, y - 4, 13, "#ffcc99"); face(c, x, y - 4, 12, 1);
      this.ghost(this.last === 0 ? x + 90 : x - 90, y + 80, now);
    }
  });
  regD("remo", "Remo", "Tocá izquierda y derecha, alternando, para remar más rápido que el otro.", "#3ddc84", Remo, "sea");
