  /* ---------- 150 juegos nuevos, tanda A ---------- */
  function planetDraw(c, x, y, r, col, rot) { dot(c, x, y, r, col[0]); c.save(); c.translate(x, y); c.rotate(rot || 0); c.fillStyle = col[1]; c.beginPath(); c.arc(-r * 0.3, -r * 0.2, r * 0.22, 0, TAU); c.fill(); c.beginPath(); c.arc(r * 0.35, r * 0.25, r * 0.16, 0, TAU); c.fill(); c.beginPath(); c.arc(r * 0.05, r * 0.55, r * 0.1, 0, TAU); c.fill(); c.restore(); c.fillStyle = "rgba(0,0,0,0.14)"; c.beginPath(); c.arc(x, y, r, -0.6, 2.2); c.arc(x - r * 0.25, y - r * 0.25, r, 2.2, -0.6, true); c.fill(); }
  var PCOL = [["#ff9f1c", "#e07b00"], ["#c77dff", "#9b4fd6"], ["#3ddc84", "#22a85f"], ["#ff5fd2", "#d13ba8"], ["#4dc3ff", "#2a92c9"], ["#ffd23f", "#d9a900"]];

  /* A1. Gravedad: tocá para pasar del piso al techo; esquivá los pinchos */
  RG("gravedad", "Gravedad", "Tocá para pasar del piso al techo y esquivá los pinchos.", "#c77dff", G("Gravedad", { jz: true, real: true,
    init: function () { this.ft = this.pt + 120; this.fb = this.H - this.pb - 110; this.x = this.W * 0.28; this.up = false; this.y = this.fb - 30; this.vy = 0; this.off = 0; this.ob = []; this.nx = this.W + 100; this.scr = 0; },
    act: function () { this.up = !this.up; syn("whoosh", 0.4, this.up ? 1.3 : 0.9); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), v = 260 * k, i; this.off += v * dt; this.scr += 30 * dt;
      var ty = this.up ? this.ft + 30 : this.fb - 30; this.vy += (this.up ? -2600 : 2600) * dt; this.y += this.vy * dt; if (!this.up && this.y > ty) { this.y = ty; this.vy = 0; } if (this.up && this.y < ty) { this.y = ty; this.vy = 0; }
      while (this.nx - this.off < this.W + 120) { var top = Math.random() < 0.5, n = 1 + Math.floor(Math.random() * 2); this.ob.push({ wx: this.nx, top: top, n: n }); this.nx += rnd(220, 320) / Math.sqrt(k); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.wx - this.off, oy = o.top ? this.ft + 20 : this.fb - 20;
        if (!o.hit && Math.abs(sx - this.x) < 22 * o.n + 14 && Math.abs(oy - this.y) < 36 && this.invuln <= 0) { o.hit = 1; smp("punch", 0.6); syn("thud", 0.5); this.hurt(); if (this.state !== "play") return; }
        if (!o.ok && sx < this.x - 40) { o.ok = 1; if (!o.hit) this.add(1); } if (sx < -80) this.ob.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, bs = 56, o = this.off % bs; spaceBg(c, W, H, this.scr);
      for (var x = -o; x < W + bs; x += bs) { art(c, "pr_planetMid", x + bs / 2, this.fb + bs / 2 - 2, bs + 1); art(c, "pr_planetCenter", x + bs / 2, this.fb + bs * 1.5 - 3, bs + 1); c.save(); c.translate(x + bs / 2, this.ft - bs / 2 + 2); c.scale(1, -1); art(c, "pr_planetMid", 0, 0, bs + 1); c.restore(); art(c, "pr_planetCenter", x + bs / 2, this.ft - bs * 1.5 + 3, bs + 1); }
      for (i = 0; i < this.ob.length; i++) { var ob = this.ob[i], sx = ob.wx - this.off; for (var q = 0; q < ob.n; q++) { c.save(); c.translate(sx + (q - (ob.n - 1) / 2) * 40, ob.top ? this.ft + 18 : this.fb - 18); if (ob.top) c.scale(1, -1); if (ob.hit) c.globalAlpha = 0.4; art(c, "pr_spikes", 0, 0, 42); c.restore(); } }
      c.save(); c.translate(this.x, this.y); if (this.up) c.scale(1, -1); c.globalAlpha = this.fadeA(); art(c, Math.floor(now / 110) % 2 ? "pr_alien_walk1" : "pr_alien_walk2", 0, 0, 54); c.restore(); c.globalAlpha = 1;
      this.ghost(this.cx, this.cy + 40, now);
    }
  }), "space", ["Tocá la pantalla", "Pasá del piso al techo", "Perdés si tocás un pincho"]);

  /* A2. Saltaplanetas: el astronauta gira en su planeta; tocá para saltar al de arriba */
  RG("planetas", "Saltaplanetas", "El astronauta gira con su planeta: tocá para saltar justo hacia el planeta de arriba.", "#4dc3ff", G("Planetas", { jz: true, real: true, noRamp: true,
    init: function () { this.ps = []; this.cam = 0; var y = this.H - this.pb - 160; for (var i = 0; i < 6; i++) { this.mkP(y); y -= rnd(190, 240); } this.on = 0; this.a = -Math.PI / 2; this.fly = null; this.scr = 0; },
    mkP: function (y) { var n = this.ps.length; this.ps.push({ x: rnd(80, this.W - 130), y: y, r: rnd(38, 54), av: (n % 2 ? -1 : 1) * rnd(1.4, 2.2) * (1 + Math.min(0.8, n * 0.03)), col: PCOL[n % PCOL.length], rot: 0 }); },
    act: function () { if (this.fly) return; var p = this.ps[this.on]; this.fly = { x: p.x + Math.cos(this.a) * (p.r + 22), y: p.y + Math.sin(this.a) * (p.r + 22), vx: Math.cos(this.a) * 520, vy: Math.sin(this.a) * 520, t: 0 }; syn("whoosh", 0.4, 1.2); },
    step: function (dt) {
      var i; this.scr += 15 * dt; for (i = 0; i < this.ps.length; i++) this.ps[i].rot += this.ps[i].av * dt;
      var want = this.ps[this.on].y - (this.H - this.pb - 160); this.cam += (want - this.cam) * Math.min(1, dt * 3);
      if (!this.fly) { this.a += this.ps[this.on].av * dt; return; }
      var f = this.fly; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt;
      for (i = 0; i < this.ps.length; i++) { if (i === this.on) continue; var p = this.ps[i], d = Math.hypot(f.x - p.x, f.y - p.y); if (d < p.r + 24) { this.on = i; this.a = Math.atan2(f.y - p.y, f.x - p.x); this.fly = null; syn("thud", 0.5, 1.2); smp("select", 0.35, 1.2); if (i > (this.best2 || 0)) { this.best2 = i; this.add(1); } else this.good(0, p.x, p.y); while (this.ps.length < i + 6) this.mkP(this.ps[this.ps.length - 1].y - rnd(190, 240)); return; } }
      var sy = f.y - this.cam; if (f.t > 2.2 || f.x < -60 || f.x > this.W + 60 || sy < -100 || sy > this.H + 60) { this.fly = null; syn("zap", 0.4, 0.6); this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; spaceBg(c, W, H, this.scr); c.save(); c.translate(0, -this.cam);
      for (i = 0; i < this.ps.length; i++) { var p = this.ps[i]; if (p.y - this.cam > H + 80 || p.y - this.cam < -80) continue; planetDraw(c, p.x, p.y, p.r, p.col, p.rot); }
      var ax, ay, aa; if (this.fly) { ax = this.fly.x; ay = this.fly.y; aa = Math.atan2(this.fly.vy, this.fly.vx) + Math.PI / 2; } else { var q = this.ps[this.on]; ax = q.x + Math.cos(this.a) * (q.r + 20); ay = q.y + Math.sin(this.a) * (q.r + 20); aa = this.a + Math.PI / 2;
        c.strokeStyle = "rgba(255,255,255,0.3)"; c.setLineDash([4, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(ax, ay); c.lineTo(ax + Math.cos(this.a) * 160, ay + Math.sin(this.a) * 160); c.stroke(); c.setLineDash([]); }
      c.globalAlpha = this.fadeA(); art(c, "sx_astro001", ax, ay, 40, null, aa); c.globalAlpha = 1; c.restore();
      if (!this.fly) this.ghost(this.cx, H - this.pb - 40, now);
    }
  }), "space", ["Tocá para saltar", "Caé en el planeta de arriba", "Perdés si te vas al espacio"]);

  /* A3. Gancho: mantené para engancharte y hamacarte; soltá para volar */
  RG("gancho", "Gancho", "Mantené apretado para engancharte al aro y hamacarte. Soltá para volar al siguiente.", "#ff9f1c", G("Gancho", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = 80; this.y = this.cy - 40; this.vx = 260; this.vy = -200; this.cam = 0; this.pg = []; for (var i = 0; i < 12; i++) this.pg.push({ x: 200 + i * 210, y: this.pt + 150 + Math.random() * 80 }); this.hook = null; this.dist = 0; },
    step: function (dt) {
      var i, g = 1100;
      if (this.holding && !this.hook) { var best = null, bd = 1e9; for (i = 0; i < this.pg.length; i++) { var p = this.pg[i], d = Math.hypot(p.x - this.x, p.y - this.y); if (p.x > this.x - 40 && d < 320 && d < bd) { bd = d; best = p; } } if (best) { this.hook = { p: best, L: bd }; smp("swish", 0.35, 1.2); } }
      if (!this.holding && this.hook) { this.hook = null; syn("whoosh", 0.3, 1.1); }
      this.vy += g * dt; this.x += this.vx * dt; this.y += this.vy * dt;
      if (this.hook) { var h = this.hook.p, dx = this.x - h.x, dy = this.y - h.y, dd = Math.hypot(dx, dy) || 1, L = this.hook.L; if (dd > L) { var nx = dx / dd, ny = dy / dd; this.x = h.x + nx * L; this.y = h.y + ny * L; var vr = this.vx * nx + this.vy * ny; this.vx -= vr * nx; this.vy -= vr * ny; } this.vx *= Math.pow(1.04, dt); }
      this.vx = clamp(this.vx, -700, 900);
      var want = this.x - this.W * 0.3; if (want > this.cam) this.cam = want;
      while (this.pg[this.pg.length - 1].x < this.cam + this.W + 200) { var lp = this.pg[this.pg.length - 1]; this.pg.push({ x: lp.x + rnd(190, 250), y: this.pt + 130 + Math.random() * 120 }); }
      while (this.pg.length && this.pg[0].x < this.cam - 200) this.pg.shift();
      var d2 = Math.floor(this.x / 200); if (d2 > this.dist) { this.dist = d2; this.add(1); }
      if (this.y > this.H - this.pb - 20 || this.x < this.cam - 40) { syn("thud", 0.6, 0.8); this.hurt(); if (this.state !== "play") return; var nxp = null; for (i = 0; i < this.pg.length; i++) if (this.pg[i].x > this.cam + 60) { nxp = this.pg[i]; break; } this.x = nxp ? nxp.x - 120 : this.cam + 100; this.y = this.pt + 200; this.vx = 260; this.vy = -100; this.hook = null; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_land", W, H, this.cam * 0.3, "#cfeaf7");
      c.fillStyle = "#58b8e8"; c.fillRect(0, H - this.pb - 20, W, H); c.fillStyle = "rgba(255,255,255,0.4)"; for (var wx = -((this.cam) % 60); wx < W; wx += 60) c.fillRect(wx, H - this.pb - 20, 30, 4);
      c.save(); c.translate(-this.cam, 0);
      for (i = 0; i < this.pg.length; i++) { var p = this.pg[i]; c.strokeStyle = "#ff9f1c"; c.lineWidth = 6; c.beginPath(); c.arc(p.x, p.y, 13, 0, TAU); c.stroke(); dot(c, p.x, p.y - 26, 4, "#5d6570"); c.fillStyle = "#5d6570"; c.fillRect(p.x - 2, p.y - 26, 4, 14); }
      if (this.hook) { c.strokeStyle = "#3a2a20"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.hook.p.x, this.hook.p.y); c.lineTo(this.x, this.y - 20); c.stroke(); }
      c.globalAlpha = this.fadeA(); art(c, this.hook ? "tn_m_hang" : (this.vy < 0 ? "tn_m_jump" : "tn_m_fall"), this.x, this.y, 60, null, this.hook ? 0 : clamp(this.vx / 2000, -0.3, 0.3)); c.globalAlpha = 1; c.restore();
      this.ghostHold(this.cx, this.cy + 120, now);
    }
  }), "sky", ["Mantené apretado", "Hamacate y soltá para volar", "Perdés si caés al agua"]);

  /* A4. Zigzag: tocá para cambiar de diagonal y quedate en el camino de hielo */
  RG("zigzag", "Zigzag", "Tocá para cambiar de dirección y quedate en el camino de hielo.", "#9fe3ff", G("Zigzag", { jz: true, real: true,
    init: function () { this.pw = 70; this.pts = [{ x: this.cx - 25, y: 0 }]; this.dir = 1; this.x = this.cx - 25; this.wy = 0; this.py = this.H * 0.68; this.gem = []; while (this.pts.length < 30) this.ext(); },
    ext: function () { var l = this.pts[this.pts.length - 1], d = this.pts.length % 2 ? 1 : -1, len = rnd(70, 200); var nx = l.x + d * len; if (nx < 50 || nx > this.W - 110) { nx = l.x - d * len; } this.pts.push({ x: clamp(nx, 50, this.W - 110), y: l.y + Math.abs(nx - l.x) }); if (Math.random() < 0.5) { var a = this.pts[this.pts.length - 2], b = this.pts[this.pts.length - 1]; this.gem.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }); } },
    act: function () { this.dir = -this.dir; syn("ice", 0.3, 1.2); },
    pathX: function (wy) { for (var i = 1; i < this.pts.length; i++) { var a = this.pts[i - 1], b = this.pts[i]; if (wy >= a.y && wy <= b.y) return a.x + (b.x - a.x) * ((wy - a.y) / Math.max(1, b.y - a.y)); } return this.pts[this.pts.length - 1].x; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), v = 170 * k, i; this.wy += v * dt; this.x += this.dir * v * dt;
      while (this.pts[this.pts.length - 1].y < this.wy + this.H) this.ext(); while (this.pts.length > 3 && this.pts[1].y < this.wy - this.H) this.pts.shift();
      var px = this.pathX(this.wy); if (Math.abs(this.x - px) > this.pw / 2 + 2 && this.invuln <= 0) { syn("splash", 0.5); this.hurt(); if (this.state !== "play") return; this.x = px; this.dir = 0; var nxt = this.pathX(this.wy + 20); this.dir = nxt > px ? 1 : -1; }
      for (i = this.gem.length - 1; i >= 0; i--) { var g = this.gem[i]; if (g.y < this.wy - 200) { this.gem.splice(i, 1); continue; } if (Math.abs(g.y - this.wy) < 22 && Math.abs(g.x - this.x) < 26) { this.gem.splice(i, 1); syn("ice", 0.5, 1.6); this.good(1, g.x, this.py - 30, false); } }
      this.seg = (this.seg || 0) + v * dt; if (this.seg > 220) { this.seg -= 220; this.add(1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#3d8fd1"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,0.12)"; for (i = 0; i < 8; i++) { var yy = ((i * 130 + this.wy * 0.5) % (H + 60)) - 30; c.fillRect((i * 73) % W, H - yy, 60, 4); }
      c.lineCap = "square"; c.lineJoin = "miter";
      c.strokeStyle = "#a7d8f0"; c.lineWidth = this.pw + 12; c.beginPath(); for (i = 0; i < this.pts.length; i++) { var p = this.pts[i]; c.lineTo(p.x, this.py - (p.y - this.wy) + 8); } c.stroke();
      c.strokeStyle = "#f4fbff"; c.lineWidth = this.pw; c.beginPath(); for (i = 0; i < this.pts.length; i++) { var p2 = this.pts[i]; c.lineTo(p2.x, this.py - (p2.y - this.wy)); } c.stroke();
      for (i = 0; i < this.gem.length; i++) art(c, "pr_gemGreen", this.gem[i].x, this.py - (this.gem[i].y - this.wy), 26);
      c.save(); c.translate(this.x, this.py); c.rotate(this.dir * 0.4); c.globalAlpha = this.fadeA(); art(c, "an_penguin", 0, 0, 46); c.restore(); c.globalAlpha = 1;
      this.ghost(this.cx, this.py + 90, now);
    }
  }), "snow", ["Tocá la pantalla", "Cambiá de dirección en las curvas", "Perdés si te salís del camino"]);

  /* A5. Escalones: tocá del lado donde está el escalón siguiente; que no te alcance el agua */
  RG("escalones", "Escalones", "Tocá a la izquierda o a la derecha según dónde esté el escalón siguiente. Que no te alcance el agua.", "#ffd23f", G("Escalones", { jz: true, real: true,
    init: function () { this.sw = 52; this.sh = 38; this.st6 = [0]; for (var i = 0; i < 40; i++) this.st6.push(this.st6[i] + (Math.random() < 0.5 ? -1 : 1)); this.cur = 0; this.wl = -2.2; this.cam = 0; this.jt = 0; this.face = 1; },
    xOf: function (i) { return this.cx - 25 + (this.st6[i] - this.st6[this.cur]) * this.sw * 0 + this.st6[i] * this.sw - this.camx; },
    act: function (x) { if (this.fallT > 0) return; var side = x < this.W / 2 - 25 ? -1 : 1, d = this.st6[this.cur + 1] - this.st6[this.cur]; this.face = side;
      if (side === d) { this.cur++; this.jt = 0.1; syn("thud", 0.25, 1.6); smp("click", 0.2, 1.3); this.add(1); if (this.st6.length < this.cur + 30) for (var i = 0; i < 20; i++) this.st6.push(this.st6[this.st6.length - 1] + (Math.random() < 0.5 ? -1 : 1)); }
      else { syn("whoosh", 0.4, 0.7); this.fallT = 0.5; this.hurt(); } },
    step: function (dt) {
      var k = 1 + Math.min(1.5, this.t * 0.02); this.wl += dt * 0.55 * k; if (this.wl < this.cur - 6) this.wl = this.cur - 6; if (this.jt > 0) this.jt -= dt; if (this.fallT > 0) this.fallT -= dt;
      this.cam += (this.cur - this.cam) * Math.min(1, dt * 10);
      if (this.wl > this.cur - 0.2) { syn("splash", 0.6); this.hurt(); if (this.state !== "play") return; this.wl = this.cur - 3; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, base = this.H * 0.62, cx0 = this.cx - 25; rbg(c, "bg_castles", W, H, 0, "#cfeaf7");
      var cs = this.st6[Math.round(this.cam)] || 0, camf = this.cam - Math.floor(this.cam), sx0 = this.st6[Math.floor(this.cam)] || 0, sx1 = this.st6[Math.floor(this.cam) + 1] || sx0, cxs = sx0 + (sx1 - sx0) * camf;
      for (i = Math.max(0, Math.floor(this.cam) - 8); i < this.cam + 14; i++) { var x = cx0 + (this.st6[i] - cxs) * this.sw, y = base - (i - this.cam) * this.sh; if (y < -40 || y > H + 40) continue; brick(c, "ph_stone_beam", x, y + this.sh / 2, this.sw + 6, this.sh); }
      var wy = base - (this.wl - this.cam) * this.sh + this.sh; c.fillStyle = "rgba(61,143,209,0.85)"; c.fillRect(0, wy, W, H); c.fillStyle = "#9fd6f5"; for (var x2 = -((now / 20) % 40); x2 < W; x2 += 40) c.fillRect(x2, wy, 22, 5);
      var pk = this.fallT > 0 ? "tn_m_fall" : (this.jt > 0 ? "tn_m_jump" : "tn_m_idle"); c.save(); c.translate(cx0 + (this.st6[this.cur] - cxs) * this.sw, base - (this.cur - this.cam) * this.sh - 22 + (this.fallT > 0 ? (0.5 - this.fallT) * 80 : 0)); c.scale(this.face, 1); c.globalAlpha = this.fadeA(); art(c, pk, 0, 0, 56); c.restore(); c.globalAlpha = 1;
      var d = (this.st6[this.cur + 1] || 0) - this.st6[this.cur]; this.ghost(d < 0 ? W * 0.2 : W * 0.65, H * 0.8, now);
    }
  }), "build", ["Tocá izquierda o derecha", "Donde está el escalón siguiente", "Perdés si errás o te alcanza el agua"]);

  /* A6. Bumerán: tocá para tirar el bumerán; bajá a los bichos antes de que te lleguen */
  function boomer(c, x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s || 1, s || 1); c.fillStyle = "#c98a4b"; c.beginPath(); c.moveTo(-24, 6); c.quadraticCurveTo(0, -18, 24, 6); c.lineTo(18, 12); c.quadraticCurveTo(0, -6, -18, 12); c.closePath(); c.fill(); c.fillStyle = "#ff4d6d"; c.fillRect(-3, -7, 6, 8); c.restore(); }
  RG("bumeran", "Bumerán", "Tocá para tirar el bumerán: va y vuelve. Bajá a los bichos antes de que te lleguen.", "#c98a4b", G("Bumeran", { jz: true, real: true,
    init: function () { this.px = this.cx - 25; this.py = this.H - this.pb - 90; this.bm2 = null; this.en = []; this.sp = 0.8; this.fx2 = []; },
    act: function (x) { if (this.bm2) return; this.bm2 = { t: 0, side: x < this.px ? -1 : 1, x: this.px, y: this.py - 30, a: 0 }; syn("whoosh", 0.5, 1); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.013), i; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / k; this.en.push({ x: Math.random() < 0.5 ? -30 : this.W + 30, y: rnd(this.pt + 60, this.py - 220), vx: 0, ph: rnd(0, 6), k: Math.random() < 0.5 ? "pr_fly" : "pr_bee" }); }
      if (this.bm2) { var b = this.bm2, T = 1.3; b.t += dt; var p = b.t / T, R = this.W * 0.38; b.x = this.px + b.side * Math.sin(p * Math.PI) * R; b.y = this.py - 30 - Math.sin(p * Math.PI * 0.5 + p * Math.PI * 0.5) * (this.py - this.pt - 120) * Math.sin(p * Math.PI) * 1.2; b.a += dt * 20; if (Math.floor(b.t * 8) !== Math.floor((b.t - dt) * 8)) syn("whoosh", 0.12, 1.5); if (b.t >= T) this.bm2 = null; }
      for (i = this.en.length - 1; i >= 0; i--) { var e = this.en[i]; e.ph += dt; var dx = this.px - e.x, dy = this.py - 30 - e.y, d = Math.hypot(dx, dy); e.x += dx / d * 55 * k * dt + Math.cos(e.ph * 3) * 40 * dt; e.y += dy / d * 55 * k * dt + Math.sin(e.ph * 4) * 30 * dt;
        if (this.bm2 && Math.hypot(this.bm2.x - e.x, this.bm2.y - e.y) < 34) { this.en.splice(i, 1); syn("crack", 0.5, 1.2); smp("pop", 0.4); this.good(1, e.x, e.y - 20, false); this.burst(e.x, e.y, "#ffd23f", 8); this.fx2.push({ x: e.x, y: e.y, k: e.k, vy: -100, t: 0 }); continue; }
        if (d < 40 && this.invuln <= 0) { this.en.splice(i, 1); smp("punch", 0.6); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.fx2.length - 1; i >= 0; i--) { var f = this.fx2[i]; f.t += dt; f.vy += 900 * dt; f.y += f.vy * dt; if (f.t > 1) this.fx2.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_desert", W, H, 0, "#f4e1b0"); c.fillStyle = "#d9a066"; c.fillRect(0, this.py + 30, W, H);
      art(c, "pr_cactus", 50, this.py + 4, 50); art(c, "pr_cactus", W - 110, this.py + 8, 40);
      for (i = 0; i < this.en.length; i++) { var e = this.en[i]; c.save(); c.translate(e.x, e.y); c.scale(e.x < this.px ? -1 : 1, 1); art(c, Math.floor(now / 80) % 2 ? e.k : e.k + "_move", 0, 0, 46); c.restore(); }
      for (i = 0; i < this.fx2.length; i++) { c.globalAlpha = 1 - this.fx2[i].t; art(c, this.fx2[i].k, this.fx2[i].x, this.fx2[i].y, 40, null, this.fx2[i].t * 6); } c.globalAlpha = 1;
      c.globalAlpha = this.fadeA(); art(c, this.bm2 ? "tn_m_attackKick" : "tn_m_hold", this.px, this.py, 64); c.globalAlpha = 1;
      if (this.bm2) boomer(c, this.bm2.x, this.bm2.y, this.bm2.a, 1.1); else boomer(c, this.px + 18, this.py - 20, -0.6, 0.8);
      this.ghost(this.cx + 60, this.py + 60, now);
    }
  }), "desert", ["Tocá a un lado", "Tirá el bumerán a los bichos", "Perdés si un bicho te alcanza"]);

  /* A7. Copter: subís solo; tocá para cambiar de lado y pasar entre las vigas */
  RG("copter", "Copter", "Subís solo con la hélice: tocá para ir para el otro lado y pasá por el hueco de las vigas.", "#ffd23f", G("Copter", { jz: true, real: true,
    init: function () { this.x = this.cx - 25; this.vx = 0; this.dir = 1; this.py = this.H * 0.68; this.off = 0; this.gs = []; this.ny = 260; this.lp = synLoop("wind"); },
    act: function () { this.dir = -this.dir; syn("whoosh", 0.3, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(0.8, this.t * 0.01), v = 150 * k, i; this.off += v * dt; this.vx += this.dir * 900 * dt; this.vx = clamp(this.vx, -300, 300); this.x += this.vx * dt; this.lp.set(0.06, 1 + Math.abs(this.vx) / 600);
      if (this.x < 20 || this.x > this.W - 70) { this.x = clamp(this.x, 20, this.W - 70); this.vx = 0; if (this.invuln <= 0) { syn("thud", 0.5); this.hurt(); if (this.state !== "play") return; } }
      while (this.ny < this.off + this.H) { var gap = Math.max(110, 160 - this.t * 1), gx = rnd(40 + gap / 2, this.W - 90 - gap / 2); this.gs.push({ wy: this.ny, gx: gx, gap: gap, ph: rnd(0, 6) }); this.ny += rnd(230, 290); }
      for (i = this.gs.length - 1; i >= 0; i--) { var g = this.gs[i], sy = this.py - (g.wy - this.off); g.ph += dt * 2;
        if (!g.hit && Math.abs(sy - this.py) < 22 && Math.abs(this.x - g.gx) > g.gap / 2 - 18 && this.invuln <= 0) { g.hit = 1; syn("crack", 0.5, 0.7); smp("metal", 0.5); this.hurt(); if (this.state !== "play") return; }
        if (!g.ok && sy > this.py + 30) { g.ok = 1; if (!g.hit) this.add(1); } if (sy > this.H + 60) this.gs.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_empty", W, H, 0, "#cfeaf7"); rbg(c, "bge_cloudLayer1", W, H * 0.5, this.off * 0.1);
      for (i = 0; i < this.gs.length; i++) { var g = this.gs[i], sy = this.py - (g.wy - this.off); brick(c, "ph_stone_plank", (g.gx - g.gap / 2) / 2, sy, g.gx - g.gap / 2, 22); var rx = g.gx + g.gap / 2; brick(c, "ph_stone_plank", rx + (W - rx) / 2, sy, W - rx, 22);
        }
      c.save(); c.translate(this.x, this.py); c.rotate(this.vx / 900); c.globalAlpha = this.fadeA(); art(c, "jp_flyMan_fly", 0, 0, 54); c.restore(); c.globalAlpha = 1;
      this.ghost(this.cx, this.py + 90, now);
    }
  }), "build", ["Tocá la pantalla", "Cambiá de lado y pasá el hueco", "Perdés si chocás"]);

  /* A8. Satélite: el satélite gira alrededor de la Tierra; tocá para cambiar el sentido y esquivar los meteoritos */
  RG("satelite", "Satélite", "El satélite gira alrededor de la Tierra: tocá para cambiar de sentido y esquivá los meteoritos.", "#4dc3ff", G("Satelite", { jz: true, real: true,
    init: function () { this.ex = this.cx - 25; this.ey = this.cy + 20; this.R = 120; this.a = -Math.PI / 2; this.dir = 1; this.ms = []; this.sp = 1; this.st7 = []; this.scr = 0; this.bm = []; },
    act: function () { this.dir = -this.dir; syn("zap", 0.3, 1.5); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.scr += 10 * dt; this.a += this.dir * 2.1 * dt; var sx = this.ex + Math.cos(this.a) * this.R, sy = this.ey + Math.sin(this.a) * this.R;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.2) / k; var a = rnd(0, TAU), D = 420; this.ms.push({ x: this.ex + Math.cos(a) * D, y: this.ey + Math.sin(a) * D, vx: -Math.cos(a + rnd(-0.15, 0.15)) * 150 * k, vy: -Math.sin(a + rnd(-0.15, 0.15)) * 150 * k, r: rnd(14, 22), rot: 0 }); if (Math.random() < 0.4) { var b = rnd(0, TAU); this.st7.push({ a: b, t: 0 }); } }
      for (i = this.ms.length - 1; i >= 0; i--) { var m = this.ms[i]; m.x += m.vx * dt; m.y += m.vy * dt; m.rot += dt * 2;
        if (Math.hypot(m.x - sx, m.y - sy) < m.r + 18 && this.invuln <= 0) { this.ms.splice(i, 1); this.bm.push({ x: sx, y: sy, t: 0 }); smp("boom", 0.5); this.hurt(); if (this.state !== "play") return; continue; }
        if (Math.hypot(m.x - this.ex, m.y - this.ey) < 70) { this.ms.splice(i, 1); this.bm.push({ x: m.x, y: m.y, t: 0 }); syn("thud", 0.3, 0.8); this.add(1); } }
      for (i = this.st7.length - 1; i >= 0; i--) { var s = this.st7[i]; s.t += dt; var qx = this.ex + Math.cos(s.a) * this.R, qy = this.ey + Math.sin(s.a) * this.R; if (Math.hypot(qx - sx, qy - sy) < 26) { this.st7.splice(i, 1); smp("star", 0.4, 1.2); this.good(1, qx, qy - 20, false); } else if (s.t > 6) this.st7.splice(i, 1); }
      for (i = this.bm.length - 1; i >= 0; i--) { this.bm[i].t += dt; if (this.bm[i].t > 0.35) this.bm.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; spaceBg(c, W, H, this.scr);
      c.strokeStyle = "rgba(255,255,255,0.15)"; c.lineWidth = 2; c.beginPath(); c.arc(this.ex, this.ey, this.R, 0, TAU); c.stroke();
      dot(c, this.ex, this.ey, 64, "#2a7fd1"); c.save(); c.translate(this.ex, this.ey); c.rotate(now / 6000); c.fillStyle = "#3ddc84"; c.beginPath(); c.ellipse(-18, -14, 22, 14, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(20, 16, 16, 22, -0.3, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-10, 30, 10, 6, 0, 0, TAU); c.fill(); c.restore(); c.fillStyle = "#ffffff"; c.globalAlpha = 0.7; c.beginPath(); c.ellipse(this.ex + 10, this.ey - 40, 26, 6, 0.2, 0, TAU); c.fill(); c.globalAlpha = 1;
      c.fillStyle = "rgba(0,0,30,0.25)"; c.beginPath(); c.arc(this.ex, this.ey, 64, -0.8, 2.3); c.arc(this.ex - 18, this.ey - 18, 64, 2.3, -0.8, true); c.fill();
      for (i = 0; i < this.st7.length; i++) art(c, "ss_star", this.ex + Math.cos(this.st7[i].a) * this.R, this.ey + Math.sin(this.st7[i].a) * this.R, 22, null, now / 300);
      for (i = 0; i < this.ms.length; i++) art(c, "ss_met_med1", this.ms[i].x, this.ms[i].y, this.ms[i].r * 2.4, null, this.ms[i].rot);
      for (i = 0; i < this.bm.length; i++) { var b = this.bm[i], q = b.t / 0.35; c.globalAlpha = 1 - q; art(c, "ss_hit", b.x, b.y, 30 + 50 * q, null, b.t * 6); c.globalAlpha = 1; }
      var sx = this.ex + Math.cos(this.a) * this.R, sy = this.ey + Math.sin(this.a) * this.R; c.save(); c.translate(sx, sy); c.rotate(this.a + Math.PI / 2 * (this.dir > 0 ? 1 : -1)); c.globalAlpha = this.fadeA(); c.fillStyle = "#4dc3ff"; c.fillRect(-26, -6, 16, 12); c.fillRect(10, -6, 16, 12); c.fillStyle = "#d9dee6"; c.fillRect(-10, -9, 20, 18); c.fillStyle = "#ffd23f"; c.fillRect(-4, -14, 8, 6); c.restore(); c.globalAlpha = 1;
      this.ghost(this.cx, H - this.pb - 60, now);
    }
  }), "space", ["Tocá la pantalla", "Cambiá de sentido", "Perdés si te pega un meteorito"]);

  /* A9. Reacción: un solo toque; la burbuja atrapa peces y cada pez atrapado hace otra burbuja */
  RG("reaccion", "Reacción", "Un solo toque: la burbuja atrapa peces y cada pez atrapado hace otra burbuja. Llená la barra.", "#4dc3ff", G("Reaccion", { jz: true, real: true, noRamp: true,
    init: function () { this.lvl = 1; this.round(); },
    round: function () { this.fs = []; var n = 14 + this.lvl * 2, K = ["fs_fishred", "fs_fishblue", "fs_fishorange", "fs_fishpink", "fs_fishgreen"]; for (var i = 0; i < n; i++) { var a = rnd(0, TAU), v = rnd(40, 80); this.fs.push({ x: rnd(30, this.W - 90), y: rnd(this.pt + 60, this.H - this.pb - 80), vx: Math.cos(a) * v, vy: Math.sin(a) * v, k: K[i % 5] }); } this.need = Math.min(n - 2, 5 + this.lvl * 2); this.got = 0; this.bb = []; this.used = false; this.endT = 0; },
    act: function (x, y) { if (this.used) return; this.used = true; this.bb.push({ x: x, y: y, t: 0 }); syn("splash", 0.4, 1.4); },
    step: function (dt) {
      var i, j; for (i = 0; i < this.fs.length; i++) { var f = this.fs[i]; if (f.caught) continue; f.x += f.vx * dt; f.y += f.vy * dt; if (f.x < 20 || f.x > this.W - 80) f.vx = -f.vx; if (f.y < this.pt + 40 || f.y > this.H - this.pb - 60) f.vy = -f.vy; }
      for (i = this.bb.length - 1; i >= 0; i--) { var b = this.bb[i]; b.t += dt; var r = this.br(b); for (j = 0; j < this.fs.length; j++) { var g = this.fs[j]; if (!g.caught && Math.hypot(g.x - b.x, g.y - b.y) < r + 14) { g.caught = 1; this.got++; this.bb.push({ x: g.x, y: g.y, t: 0, k: g.k }); syn("drip", 0.3, 0.8 + this.got * 0.06); this.good(1, g.x, g.y - 20, false); } } if (b.t > 1.8) this.bb.splice(i, 1); }
      if (this.used && !this.bb.length) { this.endT += dt; if (this.endT > 0.3) { if (this.got >= this.need) { smp("confirm", 0.5); this.add(3); this.lvl++; } else { smp("error", 0.4); this.hurt(); if (this.state !== "play") return; } this.round(); } }
    },
    br: function (b) { return b.t < 0.3 ? b.t / 0.3 * 46 : (b.t < 1.4 ? 46 : 46 * (1 - (b.t - 1.4) / 0.4)); },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "fs_water", 0, 0, W, H, 64, 0); var by = H - this.pb - 30; for (var x = 0; x < W + 64; x += 64) { art(c, "fs_sand", x + 32, by + 32, 65); c.fillStyle = "#e9d9a8"; c.fillRect(x, by + 64, 65, H); }
      for (i = 0; i < 5; i++) art(c, ["fs_weed1", "fs_coral", "fs_weed2", "fs_rock", "fs_weed3"][i], 30 + i * (W - 100) / 4, by - 10, 50);
      for (i = 0; i < this.bb.length; i++) { var b = this.bb[i], r = Math.max(0, this.br(b)); c.fillStyle = "rgba(255,255,255,0.22)"; c.beginPath(); c.arc(b.x, b.y, r, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 3; c.stroke(); dot(c, b.x - r * 0.4, b.y - r * 0.4, r * 0.15, "rgba(255,255,255,0.8)"); if (b.k) art(c, b.k, b.x, b.y, 40); }
      for (i = 0; i < this.fs.length; i++) { var f = this.fs[i]; if (f.caught) continue; c.save(); c.translate(f.x, f.y); c.scale(f.vx > 0 ? -1 : 1, 1); art(c, f.k, 0, 0, 46); c.restore(); }
      var bw = W - 110; c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(20, this.pt + 20, bw, 12); c.fillStyle = this.got >= this.need ? "#3ddc84" : "#ffd23f"; c.fillRect(20, this.pt + 20, bw * Math.min(1, this.got / this.need), 12);
      if (!this.used) this.ghost(this.cx, this.cy, now);
    }
  }), "sea", ["Tocá una sola vez", "La burbuja atrapa peces en cadena", "Perdés si no llenás la barra"]);

  /* A10. Globo: mantené para prender el fuego y subir; soltá para bajar despacio */
  RG("globo", "Globo", "Mantené apretado para prender el fuego y subir. Soltá para bajar. Esquivá pájaros y montañas.", "#ff4d6d", G("Globo", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = this.W * 0.3; this.y = this.cy; this.vy = 0; this.off = 0; this.ob = []; this.nx = this.W + 50; this.lp = synLoop("wind"); this.fl = 0; },
    step: function (dt) {
      var k = 1 + Math.min(0.8, this.t * 0.01), v = 120 * k, i; this.off += v * dt; this.vy += (this.holding ? -260 : 160) * dt; this.vy = clamp(this.vy, -170, 150); this.y += this.vy * dt;
      if (this.holding) { this.lp.set(0.12, 1.6); this.fl = Math.min(1, this.fl + dt * 6); } else this.fl = Math.max(0, this.fl - dt * 6);
      var top = this.pt + 60, bot = this.H - this.pb - 80; if (this.y < top) { this.y = top; this.vy = 0; } if (this.y > bot) { this.y = bot; this.vy = 0; if (this.invuln <= 0) { syn("thud", 0.5); this.hurt(); if (this.state !== "play") return; this.vy = -150; } }
      while (this.nx - this.off < this.W + 100) { if (Math.random() < 0.55) this.ob.push({ wx: this.nx, y: bot + 30, mt: 1, h: rnd(120, 220) }); else this.ob.push({ wx: this.nx, y: rnd(top + 20, bot - 120), bird: 1, ph: rnd(0, 6) }); if (Math.random() < 0.5) this.ob.push({ wx: this.nx + 110, y: rnd(top + 30, bot - 60), star: 1 }); this.nx += rnd(200, 280); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.wx - this.off - (o.bird ? (this.t * 40) % 10000 * 0 : 0); if (o.bird) { o.wx -= 60 * dt; o.ph += dt; }
        if (o.star) { if (Math.hypot(sx - this.x, o.y - this.y) < 40) { this.ob.splice(i, 1); smp("star", 0.4, 1.2); this.good(1, sx, o.y - 20, false); continue; } }
        else if (!o.hit && this.invuln <= 0) { var hit = o.mt ? (Math.abs(sx - this.x) < 30 + (this.y + 40 - (o.y - o.h)) * 0.25 && this.y + 40 > o.y - o.h) : Math.hypot(sx - this.x, o.y + Math.sin(o.ph * 3) * 10 - this.y) < 42; if (hit) { o.hit = 1; syn(o.bird ? "chirp" : "thud", 0.5); this.hurt(); if (this.state !== "play") return; } }
        if (!o.ok && !o.star && sx < this.x - 40) { o.ok = 1; if (!o.hit) this.add(1); } if (sx < -120) this.ob.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_empty", W, H, 0, "#cfeaf7"); rbg(c, "bge_mountains" in ART ? "bge_mountains" : "bge_hills", W, H, this.off * 0.15); rbg(c, "bge_cloudLayerB1", W, H * 0.4, this.off * 0.25);
      var gy = H - this.pb - 50; c.fillStyle = "#8fd36b"; c.fillRect(0, gy, W, H);
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i], sx = o.wx - this.off; if (o.mt) { c.globalAlpha = o.hit ? 0.5 : 1; art(c, "tp_rock", sx, o.y - o.h / 2, 120, o.h + 40); c.globalAlpha = 1; } else if (o.bird) { c.save(); c.translate(sx, o.y + Math.sin(o.ph * 3) * 10); art(c, Math.floor(now / 120) % 2 ? "jp_wingMan1" : "jp_wingMan3", 0, 0, 52); c.restore(); } else art(c, "pr_star", sx, o.y, 36, null, Math.sin(now / 200) * 0.2); }
      var x = this.x, y = this.y; c.globalAlpha = this.fadeA(); c.strokeStyle = "#5d4630"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 30, y + 10); c.lineTo(x - 14, y + 48); c.moveTo(x + 30, y + 10); c.lineTo(x + 14, y + 48); c.stroke();
      c.fillStyle = "#e23d5a"; c.beginPath(); c.moveTo(x - 12, y + 16); c.bezierCurveTo(x - 30, y + 2, x - 46, y - 16, x - 46, y - 40); c.arc(x, y - 40, 46, PI, 0); c.bezierCurveTo(x + 46, y - 16, x + 30, y + 2, x + 12, y + 16); c.closePath(); c.fill(); c.save(); c.clip(); c.fillStyle = "#ffd23f"; c.beginPath(); c.ellipse(x, y - 30, 13, 70, 0, 0, TAU); c.fill(); c.strokeStyle = "#ffd23f"; c.lineWidth = 9; c.beginPath(); c.ellipse(x, y - 30, 34, 74, 0, 0, TAU); c.stroke(); c.fillStyle = "rgba(255,255,255,0.18)"; c.beginPath(); c.ellipse(x - 22, y - 56, 9, 20, -0.3, 0, TAU); c.fill(); c.restore(); c.fillStyle = "#8a5a33"; c.fillRect(x - 12, y + 14, 24, 6);
      if (this.fl > 0) { c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(x - 6, y + 46); c.quadraticCurveTo(x, y + 10 - this.fl * 18, x + 6, y + 46); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(x - 3, y + 46); c.quadraticCurveTo(x, y + 26 - this.fl * 10, x + 3, y + 46); c.fill(); }
      c.fillStyle = "#a8743f"; c.fillRect(x - 16, y + 46, 32, 20); c.fillStyle = "#8a5a33"; c.fillRect(x - 16, y + 52, 32, 3); c.globalAlpha = 1;
      this.ghostHold(this.cx, this.cy + 140, now);
    }
  }), "sky", ["Mantené para subir", "Soltá para bajar despacio", "Perdés si chocás"]);
