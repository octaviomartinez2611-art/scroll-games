  /* ---------- 150 juegos nuevos, tanda D ---------- */
  function person(c, k, x, y, h, flip, a) { c.save(); c.translate(x, y); if (flip) c.scale(-1, 1); if (a) c.rotate(a); art(c, k, 0, 0, h); c.restore(); }

  /* D1. Surf: arrastrá al surfista para quedarte en la parte de la ola que rompe */
  RG("surf2", "Surf", "Arrastrá al surfista de costado para quedarte en la parte de la ola que rompe.", "#4dc3ff", G("Surf2", { jz: true, real: true, ctl: "drag",
    init: function () { this.x = this.cx - 25; this.tx = this.x; this.py = this.H * 0.55; this.cr = this.cx - 25; this.out = 0; this.tk = 0; this.lp = synLoop("water"); this.sp2 = []; },
    drag: function (x) { this.tx = clamp(x, 20, this.W - 70); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.x += clamp(this.tx - this.x, -500 * dt, 500 * dt); this.lp.set(0.08, 1);
      this.cr = (this.W - 60) / 2 + Math.sin(this.t * 0.8 * k) * (this.W - 160) * 0.35 + Math.sin(this.t * 1.9) * 40;
      var zone = Math.max(46, 80 - this.t * 0.5); if (Math.abs(this.x - this.cr) > zone) { this.out += dt; if (this.out > 0.6 && this.invuln <= 0) { syn("splash", 0.6, 0.7); this.hurt(); if (this.state !== "play") return; this.out = 0; this.x = this.tx = this.cr; } } else { this.out = 0; this.tk += dt; if (this.tk > 1) { this.tk = 0; this.add(1); syn("splash", 0.15, 1.6); } }
      if (Math.random() < dt * 25) this.sp2.push({ x: this.x + rnd(-20, 20), y: this.py + 20, t: 0 }); for (i = this.sp2.length - 1; i >= 0; i--) { this.sp2[i].t += dt; this.sp2[i].y += 60 * dt; if (this.sp2[i].t > 0.6) this.sp2.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#8fd3f5"; c.fillRect(0, 0, W, H * 0.3); art(c, "jp_sun1", W - 100, this.pt + 60, 60); c.fillStyle = "#2f95c9"; c.fillRect(0, H * 0.3, W, H);
      var zone = Math.max(46, 80 - this.t * 0.5); c.fillStyle = "#1f7fb3"; c.beginPath(); c.moveTo(0, this.py - 40); for (var x = 0; x <= W; x += 10) c.lineTo(x, this.py - 40 - Math.max(0, 70 - Math.abs(x - this.cr) * 0.5) - Math.sin(x * 0.05 + now / 300) * 4); c.lineTo(W, this.py + 40); c.lineTo(0, this.py + 40); c.fill();
      c.fillStyle = "#ffffff"; for (x = 0; x <= W; x += 8) { var h = Math.max(0, 70 - Math.abs(x - this.cr) * 0.5); if (h > 10) { c.globalAlpha = 0.7; c.fillRect(x, this.py - 40 - h - 4, 8, 8); } } c.globalAlpha = 1;
      c.fillStyle = "rgba(255,255,255,0.25)"; c.fillRect(this.cr - zone, this.py + 36, zone * 2, 5);
      c.fillStyle = "#e9d9a8"; c.fillRect(0, H - this.pb - 50, W, H);
      for (i = 0; i < this.sp2.length; i++) { c.globalAlpha = 1 - this.sp2[i].t / 0.6; dot(c, this.sp2[i].x, this.sp2[i].y, 5, "#ffffff"); } c.globalAlpha = 1;
      c.save(); c.translate(this.x, this.py); c.rotate((this.tx - this.x) * 0.004); c.fillStyle = "#ffd23f"; c.beginPath(); c.ellipse(0, 22, 40, 8, 0, 0, TAU); c.fill(); c.fillStyle = "#ff4d6d"; c.fillRect(-36, 20, 72, 3); c.globalAlpha = this.fadeA(); art(c, "tn_m_slide", 0, -10, 56); c.restore(); c.globalAlpha = 1;
      this.ghostDrag(this.py + 90, now);
    }
  }), "beach", ["Arrastrá al surfista", "Quedate donde rompe la ola", "Perdés si te salís mucho"]);

  /* D2. Alunizaje: mantené para prender el motor y bajá despacio a la plataforma */
  RG("alunizaje", "Alunizaje", "El cohete cae: mantené apretado para prender el motor y apoyalo despacio en la plataforma.", "#9aa3ad", G("Alunizaje", { jz: true, real: true, noRamp: true, ctl: "hold",
    init: function () { this.lvl = 0; this.drop(); this.lp = synLoop("wind"); this.scr = 0; },
    drop: function () { this.y = this.pt + 60; this.vy = 40; this.x = this.cx - 25; this.st10 = "fly"; this.tm = 0; this.g = 110 + this.lvl * 12; this.px = rnd(80, this.W - 130); this.vx = (this.px - this.x) / 3; },
    step: function (dt) {
      this.tm += dt; this.scr += 6 * dt; if (this.st10 !== "fly") { if (this.tm > 1) { if (this.st10 === "ok") this.lvl++; this.drop(); } return; }
      this.vy += (this.g - (this.holding ? 300 : 0)) * dt; this.y += this.vy * dt; this.x += this.vx * dt; this.vx *= Math.pow(0.6, dt); if (this.holding) this.lp.set(0.14, 1.8);
      var gy = this.H - this.pb - 90; if (this.y > gy - 30) { this.y = gy - 30; this.tm = 0; if (this.vy < 95) { this.st10 = "ok"; syn("thud", 0.4, 1.2); syn("cheer", 0.2); this.good(this.vy < 45 ? 2 : 1, this.x, this.y - 60, this.vy < 45); } else { this.st10 = "bad"; smp("boom", 0.6); syn("rumble", 0.5); this.hurt(); } }
      if (this.y < this.pt) { this.y = this.pt; this.vy = 0; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; spaceBg(c, W, H, this.scr); planetDraw(c, W - 90, this.pt + 90, 36, PCOL[4], now / 4000); var gy = this.H - this.pb - 90;
      c.fillStyle = "#9aa3ad"; c.beginPath(); c.moveTo(0, gy); for (var x = 0; x <= W; x += 30) c.lineTo(x, gy + Math.sin(x * 0.07) * 8); c.lineTo(W, H); c.lineTo(0, H); c.fill(); for (var i = 0; i < 8; i++) { c.fillStyle = "#7a838d"; c.beginPath(); c.ellipse((i * 67) % W, gy + 30 + (i * 23) % 60, 14, 5, 0, 0, TAU); c.fill(); }
      c.fillStyle = "#5d6570"; c.fillRect(this.x - 40, gy - 6, 80, 10); c.fillStyle = "#ffd23f"; c.fillRect(this.x - 40, gy - 8, 80, 3);
      var sp = this.vy, col = sp < 45 ? "#3ddc84" : (sp < 95 ? "#ffd23f" : "#ff4d6d"); c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 20, 12, 120); c.fillStyle = col; var hh = clamp(sp / 200, 0, 1) * 120; c.fillRect(20, this.pt + 140 - hh, 12, hh);
      if (this.holding && this.st10 === "fly") { var f = 20 + Math.sin(now / 30) * 6; c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(this.x - 9, this.y + 26); c.lineTo(this.x, this.y + 26 + f); c.lineTo(this.x + 9, this.y + 26); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(this.x - 5, this.y + 26); c.lineTo(this.x, this.y + 18 + f * 0.6); c.lineTo(this.x + 5, this.y + 26); c.fill(); }
      if (this.st10 === "bad") { c.globalAlpha = Math.max(0, 1 - this.tm); art(c, "pi_expl2", this.x, this.y, 110); c.globalAlpha = 1; } else art(c, "sx_rocket001", this.x, this.y, 40);
      if (this.st10 === "fly") this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "moon", ["Mantené para frenar", "Bajá despacio a la plataforma", "Perdés si llegás rápido"]);

  /* D3. Globos de agua: tocá para tirar el globo desde el balcón y mojá a los que pasan */
  RG("globosagua", "Globos de agua", "Tocá para tirar un globo de agua desde el balcón y mojá a cada uno que pasa por abajo.", "#4dc3ff", G("GlobosAgua", { jz: true, real: true,
    init: function () { this.bx = this.cx - 25; this.by = this.pt + 130; this.gy = this.H - this.pb - 100; this.pp = []; this.bl = []; this.sp = 0.6; this.spl = []; },
    act: function () { if (this.bl.length > 1) return; this.bl.push({ y: this.by + 20, vy: 0 }); syn("whoosh", 0.25, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.013), i, j; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(1.1, 1.8) / k; var d = Math.random() < 0.5 ? 1 : -1; this.pp.push({ x: d > 0 ? -30 : this.W + 30, d: d, v: rnd(70, 110) * k, f: Math.random() < 0.5 ? "tn_m_" : "tn_f_", ph: 0 }); }
      for (i = this.bl.length - 1; i >= 0; i--) { var b = this.bl[i]; b.vy += 1200 * dt; b.y += b.vy * dt; if (b.y > this.gy - 50) { var hit = null; for (j = 0; j < this.pp.length; j++) if (!this.pp[j].wet && Math.abs(this.pp[j].x - this.bx) < 30) { hit = this.pp[j]; break; } this.bl.splice(i, 1); this.spl.push({ x: this.bx, y: this.gy - 40, t: 0 }); syn("splash", 0.6, 1.1); if (hit) { hit.wet = 1; syn("squeak", 0.3, 0.8); this.good(1, hit.x, this.gy - 120, false); } } }
      for (i = this.pp.length - 1; i >= 0; i--) { var p = this.pp[i]; p.ph += dt; p.x += p.d * p.v * (p.wet ? 2.2 : 1) * dt; if (p.x < -50 || p.x > this.W + 50) { this.pp.splice(i, 1); if (!p.wet) { smp("error", 0.35); this.hurt(); if (this.state !== "play") return; } } }
      for (i = this.spl.length - 1; i >= 0; i--) { this.spl[i].t += dt; if (this.spl[i].t > 0.5) this.spl.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#f2c9a0"; c.fillRect(0, 0, W, H); c.fillStyle = "#e5b88c"; for (var y = 0; y < this.gy; y += 24) c.fillRect(0, y, W, 2);
      for (i = 0; i < 4; i++) { c.fillStyle = "#9fd6f5"; c.fillRect(30 + i * (W - 120) / 3, this.pt + 260, 50, 60); c.fillStyle = "#ffffff"; c.fillRect(30 + i * (W - 120) / 3 + 23, this.pt + 260, 4, 60); }
      c.fillStyle = "#5d6570"; c.fillRect(this.bx - 60, this.by + 10, 120, 10); for (i = 0; i < 7; i++) c.fillRect(this.bx - 58 + i * 19, this.by - 30, 3, 40); c.fillRect(this.bx - 60, this.by - 32, 120, 4);
      art(c, "tn_m_hold", this.bx, this.by - 26, 64);
      c.fillStyle = "#8a8f99"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#6b7480"; c.fillRect(0, this.gy, W, 8);
      c.strokeStyle = "rgba(255,255,255,0.4)"; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(this.bx, this.by + 30); c.lineTo(this.bx, this.gy - 50); c.stroke(); c.setLineDash([]);
      for (i = 0; i < this.pp.length; i++) { var p = this.pp[i]; person(c, p.f + (p.wet ? "hurt" : "walk" + (Math.floor(p.ph * 6) % 4)), p.x, this.gy - 40, 76, p.d < 0); if (p.wet) { c.fillStyle = "rgba(100,190,255,0.6)"; for (var q = 0; q < 3; q++) dot(c, p.x + rnd(-14, 14), this.gy - 70 + q * 20, 3, c.fillStyle); } }
      for (i = 0; i < this.bl.length; i++) { dot(c, this.bx, this.bl[i].y, 12, "#4dc3ff"); dot(c, this.bx - 4, this.bl[i].y - 4, 4, "#c9ecff"); }
      if (!this.bl.length) { dot(c, this.bx + 16, this.by + 4, 10, "#4dc3ff"); }
      for (i = 0; i < this.spl.length; i++) { var s = this.spl[i]; c.globalAlpha = 1 - s.t / 0.5; for (var q2 = 0; q2 < 6; q2++) dot(c, s.x + Math.cos(q2) * s.t * 120, s.y - Math.sin(q2 * 0.5 + 0.3) * s.t * 80, 5, "#4dc3ff"); } c.globalAlpha = 1;
      var w = null; for (i = 0; i < this.pp.length; i++) if (!this.pp[i].wet) { w = this.pp[i]; break; } if (w) this.ghost(this.bx, this.gy + 50, now);
    }
  }), "city", ["Tocá para tirar el globo", "Mojá a los que pasan", "Perdés si pasa uno seco"]);

  /* D4. Tirolesa: bajás solo cada vez más rápido; mantené para frenar y que no te peguen los troncos */
  RG("tirolesa2", "Tirolesa", "Bajás por la tirolesa: mantené apretado para frenar y que no te peguen los troncos que se hamacan.", "#3ddc84", G("Tirolesa2", { jz: true, real: true, ctl: "hold",
    init: function () { this.off = 0; this.v = 160; this.ob = []; this.nx = 500; this.lp = synLoop("wind"); this.px = this.W * 0.3; },
    yAt: function (x) { return this.pt + 140 + (x * 0.06) % 1 * 0; },
    step: function (dt) {
      var i; this.v += (this.holding ? -260 : 120) * dt; this.v = clamp(this.v, 60, 420); this.off += this.v * dt; this.lp.set(0.04 + this.v / 4000, 0.8 + this.v / 300); if (this.holding && Math.random() < dt * 8) syn("sizzle", 0.08);
      while (this.nx < this.off + this.W + 200) { this.ob.push({ wx: this.nx, ph: rnd(0, TAU), w: rnd(1.6, 2.4) * (1 + Math.min(0.6, this.t * 0.006)) }); this.nx += rnd(260, 360); }
      var py = this.H * 0.45;
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.wx - this.off; o.ph += o.w * dt; var lx = sx + Math.sin(o.ph) * 110, ly = py - 10; if (!o.hit && Math.abs(lx - this.px) < 34 && Math.abs(sx - this.px) < 130 && this.invuln <= 0) { o.hit = 1; syn("thud", 0.6, 0.8); smp("wood", 0.5, 0.6); this.hurt(); if (this.state !== "play") return; } if (!o.ok && sx < this.px - 130) { o.ok = 1; if (!o.hit) { this.add(1); syn("whoosh", 0.2, 1.4); } } if (sx < -200) this.ob.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, py = this.H * 0.45; rbg(c, "bg_colorforest", W, H, this.off * 0.3, "#a6e3c9"); c.strokeStyle = "#3a3a46"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, py - 52); c.lineTo(W, py - 52); c.stroke();
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i], sx = o.wx - this.off, lx = sx + Math.sin(o.ph) * 110; c.strokeStyle = "#5d4630"; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, this.pt + 20); c.lineTo(lx, py - 10); c.stroke(); c.save(); c.translate(lx, py - 10); c.rotate(-Math.sin(o.ph) * 0.4); brick(c, "ph_wood_beam", 0, 0, 40, 70); c.restore(); art(c, "rc_tree_large", sx, this.pt + 20, 80); }
      c.save(); c.translate(this.px, py - 52); dot(c, 0, 0, 6, "#5d6570"); c.strokeStyle = "#5d6570"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 18); c.stroke(); c.globalAlpha = this.fadeA(); art(c, "tn_m_hang", 0, 46, 62); c.restore(); c.globalAlpha = 1;
      this.ghostHold(this.cx, H - this.pb - 60, now);
    }
  }), "forest", ["Mantené para frenar", "Pasá entre los troncos", "Perdés si te pega uno"]);

  /* D5. Grafitis: aparecen grafitis en la pared; arrastrá el rodillo encima para tapar cada uno */
  RG("grafitis", "Grafitis", "Aparecen grafitis en la pared: arrastrá el rodillo encima de cada uno hasta taparlo.", "#ff9f1c", G("Grafitis", { jz: true, real: true, ctl: "drag",
    init: function () { this.n = 5; this.pw = (this.W - 70) / this.n; this.gs = []; for (var i = 0; i < this.n; i++) this.gs.push({ d: 0, p: 0, c: 0 }); this.rx = this.cx - 25; this.sp = 1; this.ry = this.H * 0.5; },
    drag: function (x) { this.rx = clamp(x, 20, this.W - 70); },
    step: function (dt) {
      var k = 1 + Math.min(1.4, this.t * 0.014), i; this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.8, 1.4) / k; var cand = []; for (i = 0; i < this.n; i++) if (!this.gs[i].d) cand.push(i); if (cand.length) { var g = this.gs[cand[Math.floor(Math.random() * cand.length)]]; g.d = 1; g.p = 0; g.c = Math.floor(Math.random() * 4); g.t = 0; syn("sizzle", 0.3, 1.5); } }
      var cur = clamp(Math.floor((this.rx - 10) / this.pw), 0, this.n - 1);
      for (i = 0; i < this.n; i++) { var q = this.gs[i]; if (!q.d) continue; q.t += dt; if (i === cur) { q.p += dt * 2.6; if (Math.random() < dt * 10) syn("slurp", 0.08, 2); if (q.p >= 1) { q.d = 0; smp("select", 0.35, 1.3); this.good(1, 10 + (i + 0.5) * this.pw, this.ry - 120, false); } } if (q.t > 4.2 / Math.sqrt(k) && q.d) { q.d = 0; smp("error", 0.4); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, top = this.pt + 80, bot = H - this.pb - 120; c.fillStyle = "#8a8f99"; c.fillRect(0, 0, W, H); c.fillStyle = "#5d6570"; c.fillRect(0, bot, W, H);
      rtile(c, "pr_brickBrown", 0, top, W, bot - top, 40);
      var COL = ["#ff4d6d", "#3ddc84", "#c77dff", "#ffd23f"];
      for (i = 0; i < this.n; i++) { var g = this.gs[i], x = 10 + i * this.pw; if (g.d) { c.save(); c.beginPath(); c.rect(x, top, this.pw, (bot - top) * (1 - g.p)); c.clip(); c.strokeStyle = COL[g.c]; c.lineWidth = 9; c.lineCap = "round"; c.beginPath(); c.moveTo(x + 10, top + 80); c.bezierCurveTo(x + this.pw, top + 30, x, top + 160, x + this.pw - 10, top + 140); c.moveTo(x + 14, top + 200); c.lineTo(x + this.pw - 14, top + 230); c.stroke(); c.fillStyle = COL[(g.c + 1) % 4]; c.beginPath(); c.arc(x + this.pw / 2, top + 280, 18, 0, TAU); c.fill(); c.restore();
          var warn = g.t / (4.2 / Math.sqrt(1 + Math.min(1.4, this.t * 0.014))); c.fillStyle = warn > 0.7 ? "#ff4d6d" : "#ffd23f"; c.fillRect(x + 6, bot + 8, (this.pw - 12) * (1 - warn), 6); } }
      var rx = this.rx; c.fillStyle = "#8a5a33"; c.fillRect(rx - 3, this.ry, 6, 140); c.fillStyle = "#3a3a46"; c.fillRect(rx - 3, this.ry + 110, 6, 40); c.fillStyle = "#ffffff"; c.fillRect(rx - 34, this.ry - 14, 68, 28); c.fillStyle = "#e8e8e8"; c.fillRect(rx - 34, this.ry - 14, 68, 6);
      this.ghostDrag(bot + 50, now);
    }
  }), "city", ["Arrastrá el rodillo", "Tapá los grafitis", "Perdés si uno queda mucho"]);

  /* D6. Guerra de nieve: mantené para agacharte detrás del muro; soltá para pararte y tirar */
  RG("guerranieve", "Guerra de nieve", "Mantené apretado para esconderte detrás del muro. Soltá para pararte y tirar bolas de nieve.", "#9fe3ff", G("GuerraNieve", { jz: true, real: true, ctl: "hold",
    init: function () { this.en = [{ x: this.W * 0.2, up: 0, cd: 1.5 }, { x: this.W * 0.5, up: 0, cd: 2.4 }, { x: this.W * 0.75, up: 0, cd: 3.2 }]; this.ey = this.pt + 230; this.py = this.H - this.pb - 130; this.bs = []; this.mine = []; this.fire = 0.4; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, hide = this.holding; this.fire -= dt;
      if (!hide && this.fire <= 0) { var t = null, bd = 1e9; for (i = 0; i < this.en.length; i++) if (this.en[i].up > 0.6 && !this.en[i].hit) { t = this.en[i]; break; } if (t) { this.fire = 0.55; this.mine.push({ x: this.cx - 25, y: this.py - 40, tx: t.x, ty: this.ey - 20, t: 0, tg: t }); syn("whoosh", 0.25, 1.3); } }
      for (i = 0; i < this.en.length; i++) { var e = this.en[i]; e.cd -= dt; if (e.hit > 0) { e.hit -= dt; e.up = Math.max(0, e.up - dt * 4); continue; } if (e.cd <= 0 && e.up < 1) e.up = Math.min(1, e.up + dt * 4); if (e.up >= 1 && !e.thrown) { e.thrown = 1; e.st = 0.5 / k; } if (e.thrown) { e.st -= dt; if (e.st <= 0 && !e.shot) { e.shot = 1; this.bs.push({ x: e.x, y: this.ey - 20, tx: this.cx - 25 + rnd(-30, 30), ty: this.py - 40, t: 0, T: 0.9 / Math.sqrt(k) }); syn("whoosh", 0.2, 0.9); } if (e.shot && e.st < -0.6) { e.up = 0; e.thrown = 0; e.shot = 0; e.cd = rnd(0.8, 2.2) / k; } } }
      for (i = this.bs.length - 1; i >= 0; i--) { var b = this.bs[i]; b.t += dt / b.T; if (b.t >= 1) { this.bs.splice(i, 1); if (!this.holding && this.invuln <= 0) { syn("crack", 0.5, 0.7); syn("thud", 0.4); this.hurt(); if (this.state !== "play") return; } else syn("thud", 0.3, 1.3); } }
      for (i = this.mine.length - 1; i >= 0; i--) { var m = this.mine[i]; m.t += dt / 0.45; if (m.t >= 1) { this.mine.splice(i, 1); if (m.tg.up > 0.4 && !(m.tg.hit > 0)) { m.tg.hit = 0.6; m.tg.thrown = 0; m.tg.shot = 0; m.tg.cd = rnd(0.8, 2) / k; syn("crack", 0.4, 1.4); this.good(1, m.tx, m.ty - 30, false); } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "jp_bg_layer1", W, H, 0, "#d8f0fb"); rbg(c, "jp_bg_layer2", W, H, 0); c.fillStyle = "#f4fbff"; c.fillRect(0, this.ey, W, H);
      for (i = 0; i < this.en.length; i++) { var e = this.en[i]; c.save(); c.beginPath(); c.rect(e.x - 50, this.ey - 120, 100, 120); c.clip(); c.globalAlpha = e.hit > 0 ? 0.5 : 1; art(c, e.thrown && !e.shot ? "tn_f_hold" : "tn_f_idle", e.x, this.ey - 30 + (1 - e.up) * 70, 70); c.restore(); c.globalAlpha = 1; c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(e.x, this.ey, 48, 20, 0, Math.PI, TAU); c.fill(); c.fillRect(e.x - 48, this.ey, 96, 6); }
      function arc(b, h) { var x = b.x + (b.tx - b.x) * b.t, y = b.y + (b.ty - b.y) * b.t - Math.sin(b.t * Math.PI) * h; return [x, y]; }
      for (i = 0; i < this.bs.length; i++) { var p = arc(this.bs[i], 90); dot(c, p[0], p[1], 6 + this.bs[i].t * 10, "#ffffff"); }
      for (i = 0; i < this.mine.length; i++) { var q = arc(this.mine[i], 70); dot(c, q[0], q[1], 14 - this.mine[i].t * 8, "#ffffff"); }
      var hide = this.holding; c.globalAlpha = this.fadeA(); art(c, hide ? "tn_m_duck" : "tn_m_hold", this.cx - 25, this.py - (hide ? 20 : 50), 100); c.globalAlpha = 1;
      c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(this.cx - 25, this.py + 10, 120, 40, 0, Math.PI, TAU); c.fill(); c.fillRect(this.cx - 145, this.py + 10, 240, H); c.fillStyle = "#d6ecf7"; for (i = 0; i < 4; i++) c.fillRect(this.cx - 115 + i * 55, this.py + 14, 40, 4);
      this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "snow", ["Mantené: te escondés", "Soltá: te parás y tirás", "Perdés si te pega una bola"]);

  /* D7. Cuchillas: mantené para caminar; soltá para frenar antes de que pase la cuchilla */
  RG("cuchillas", "Cuchillas", "Mantené apretado para caminar y soltá para frenar antes de que pase la cuchilla.", "#c77dff", G("Cuchillas", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = 60; this.cam = 0; this.bl = []; for (var i = 0; i < 8; i++) this.mk(260 + i * 200); this.ph = 0; },
    mk: function (x) { this.bl.push({ x: x, ph: rnd(0, TAU), w: rnd(1.8, 2.6) * (1 + Math.min(0.5, this.bl.length * 0.02)) }); },
    step: function (dt) {
      var i; if (this.holding) { this.x += 130 * dt; this.ph += dt * 10; if (Math.floor(this.ph) % 4 === 0 && Math.random() < 0.2) syn("thud", 0.06, 2); }
      var want = this.x - this.W * 0.3; if (want > this.cam) this.cam += (want - this.cam) * Math.min(1, dt * 6);
      var gy = this.H - this.pb - 100;
      for (i = 0; i < this.bl.length; i++) { var b = this.bl[i]; var pa = b.ph; b.ph += b.w * dt; var sw = Math.sin(b.ph); if (Math.sign(Math.sin(pa)) !== Math.sign(sw) && Math.abs(b.x - this.cam - this.W / 2) < this.W) syn("whoosh", 0.25, 1.1); var bx = b.x + sw * 70;
        if (!b.hit && Math.abs(bx - this.x) < 26 && this.invuln <= 0 && Math.abs(Math.cos(b.ph)) > 0.25) { b.hit = 1; syn("crack", 0.5, 0.7); smp("metal", 0.5, 0.8); this.hurt(); if (this.state !== "play") return; this.x = b.x - 120; }
        if (!b.ok && this.x > b.x + 80) { b.ok = 1; if (!b.hit) this.add(1); } }
      while (this.bl[this.bl.length - 1].x < this.cam + this.W + 300) this.mk(this.bl[this.bl.length - 1].x + rnd(170, 230));
      while (this.bl.length && this.bl[0].x < this.cam - 200) this.bl.shift();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, gy = this.H - this.pb - 100; c.fillStyle = "#2b2233"; c.fillRect(0, 0, W, H); rtile(c, "pr_brickGrey", 0, 0, W, gy, 48, 0); c.fillStyle = "rgba(20,10,30,0.45)"; c.fillRect(0, 0, W, gy);
      c.save(); c.translate(-this.cam, 0); for (var x = Math.floor(this.cam / 64) * 64; x < this.cam + W + 64; x += 64) { art(c, "pr_brickGrey", x + 32, gy + 32, 65); art(c, "pr_brickGrey", x + 32, gy + 96, 65); }
      for (i = 0; i < 20; i++) { var tx = Math.floor(this.cam / 300) * 300 + i * 300; c.fillStyle = "#5d4630"; c.fillRect(tx, gy - 220, 6, 30); dot(c, tx + 3, gy - 226, 9 + Math.sin(now / 80 + i) * 2, "#ff9f1c"); dot(c, tx + 3, gy - 228, 5, "#ffd23f"); }
      for (i = 0; i < this.bl.length; i++) { var b = this.bl[i], sw = Math.sin(b.ph), bx = b.x + sw * 70, by = gy - 30; c.strokeStyle = "#5d6570"; c.lineWidth = 4; c.beginPath(); c.moveTo(b.x, this.pt + 40); c.lineTo(bx, by - 30); c.stroke(); c.save(); c.translate(bx, by); c.rotate(-sw * 0.5); c.fillStyle = "#d9dee6"; c.beginPath(); c.arc(0, -30, 40, 0.15 * Math.PI, 0.85 * Math.PI); c.closePath(); c.fill(); c.fillStyle = "#aab3bf"; c.fillRect(-4, -40, 8, 14); c.restore(); }
      c.globalAlpha = this.fadeA(); art(c, this.holding ? "tn_m_walk" + (Math.floor(this.ph) % 4) : "tn_m_idle", this.x, gy - 34, 66); c.globalAlpha = 1; c.restore();
      this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "cave", ["Mantené para caminar", "Frená antes de la cuchilla", "Perdés si te corta"]);

  /* D8. Platos chinos: los platos se frenan y tambalean; tocá cada plato para hacerlo girar de nuevo */
  RG("platoschinos", "Platos chinos", "Los platos se frenan y tambalean: tocá cada plato para hacerlo girar de nuevo antes de que se caiga.", "#ff5fd2", G("PlatosChinos", { jz: true, real: true,
    init: function () { this.ps = []; var n = 4; for (var i = 0; i < n; i++) this.ps.push({ x: 30 + (i + 0.5) * (this.W - 110) / n, h: 200 + (i % 2) * 70, s: rnd(0.7, 1), a: 0, fall: 0 }); this.dc = 0.14; },
    act: function (x) { var best = null, bd = 1e9; for (var i = 0; i < this.ps.length; i++) { var p = this.ps[i], d = Math.abs(p.x - x); if (d < bd && !p.fall) { bd = d; best = p; } } if (!best || bd > 60) return; var low = best.s < 0.45; best.s = 1; syn("zap", 0.15, 2.2); smp("plate", 0.35, 1.4); if (low) this.good(1, best.x, this.ty(best) - 40, best.s < 0.25); },
    ty: function (p) { return this.H - this.pb - 60 - p.h; },
    step: function (dt) {
      var k = 1 + Math.min(1.4, this.t * 0.014), i; for (i = 0; i < this.ps.length; i++) { var p = this.ps[i]; if (p.fall) { p.fall += dt; if (p.fall > 1) { p.fall = 0; p.s = 1; } continue; } p.s -= this.dc * k * dt * rnd(0.8, 1.2); p.a += p.s * 18 * dt; if (p.s <= 0) { p.fall = 0.001; syn("crack", 0.6, 1.1); smp("glass", 0.6, 0.8); this.hurt(); if (this.state !== "play") return; } }
      this.tk = (this.tk || 0) + dt; if (this.tk > 4) { this.tk = 0; this.add(1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#3a1d4a"; c.fillRect(0, 0, W, H); for (i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#ffd23f" : "#ff4d6d"; c.beginPath(); c.moveTo(W / 2 - 30, 0); c.lineTo(i * W / 6 - W * 0.5, this.pt + 60); c.lineTo((i + 1) * W / 6 - W * 0.5, this.pt + 60); c.fill(); }
      var gy = H - this.pb - 60; c.fillStyle = "#c2185b"; c.fillRect(0, gy, W, H); c.fillStyle = "#ffd23f"; c.fillRect(0, gy, W, 6);
      for (i = 0; i < this.ps.length; i++) { var p = this.ps[i], ty = this.ty(p); var wob = (1 - p.s) * 0.5 * Math.sin(now / (60 + p.s * 80)); c.save(); c.translate(p.x, gy); c.rotate(wob * 0.3); c.fillStyle = "#c98a4b"; c.fillRect(-2, -p.h, 4, p.h); c.restore();
        var px = p.x + Math.sin(wob * 0.3) * p.h * -1, py = ty; if (p.fall) { px += p.fall * 60; py += p.fall * p.fall * 600; } c.save(); c.translate(px, py); c.rotate(wob + (p.fall ? p.fall * 6 : 0)); c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(0, 0, 34, 9, 0, 0, TAU); c.fill(); c.fillStyle = p.s < 0.35 ? "#ff4d6d" : "#4a90d9"; c.beginPath(); c.ellipse(0, 0, 26, 6, 0, 0, TAU); c.fill(); c.fillStyle = "#ffffff"; c.fillRect(Math.cos(p.a) * 22 - 3, -2, 6, 4); c.restore(); }
      art(c, "tn_m_cheer0", W * 0.5 - 25, gy - 46, 80);
      var w = null; for (i = 0; i < this.ps.length; i++) if (!this.ps[i].fall && (!w || this.ps[i].s < w.s)) w = this.ps[i]; if (w && w.s < 0.5) this.ghost(w.x, this.ty(w) + 50, now);
    }
  }), "circus", ["Tocá un plato", "Hacelo girar de nuevo", "Perdés si se cae uno"]);

  /* D9. Martillo olímpico: el atleta gira; tocá para soltar el martillo hacia la cancha */
  RG("martillo2", "Martillo olímpico", "El atleta gira con el martillo: tocá para soltarlo cuando apunta para adelante, adentro de las líneas.", "#ffd23f", G("Martillo2", { jz: true, real: true, noRamp: true,
    init: function () { this.ox = this.cx - 25; this.oy = this.H - this.pb - 140; this.a = 0; this.av = 6; this.fly = null; this.wait = 0; },
    act: function () { if (this.fly || this.wait > 0) return; var R = 46, x = this.ox + Math.cos(this.a) * R, y = this.oy + Math.sin(this.a) * R, v = 520; this.fly = { x: x, y: y, vx: -Math.sin(this.a) * v * Math.sign(this.av), vy: Math.cos(this.a) * v * Math.sign(this.av), t: 0, z: 0 }; syn("whoosh", 0.5, 0.8); },
    step: function (dt) {
      var lvl = 1 + Math.min(1, this.t * 0.01); this.a += this.av * lvl * dt; if (this.wait > 0) { this.wait -= dt; return; }
      if (Math.floor(this.a / TAU) !== Math.floor((this.a - this.av * lvl * dt) / TAU)) syn("whoosh", 0.12, 1.3);
      if (this.fly) { var f = this.fly; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t > 0.9) { var dx = f.x - this.ox, dy = this.oy - f.y, ang = Math.atan2(dx, dy); var inside = Math.abs(ang) < 0.45 && dy > 0; syn("thud", 0.5, 0.7); if (inside) { var d = Math.hypot(dx, dy), pts = d > 380 ? 3 : (d > 260 ? 2 : 1); syn("crowd", 0.15 + pts * 0.05); this.good(pts, f.x, f.y - 30, pts === 3); } else { smp("error", 0.4); this.hurt(); } this.fl2 = { x: f.x, y: f.y, t: 0 }; this.fly = null; this.wait = 0.8; } }
      if (this.fl2) { this.fl2.t += dt; if (this.fl2.t > 0.8) this.fl2 = null; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#4cbf5a"; c.fillRect(0, 0, W, H); c.fillStyle = "#3fae4d"; for (var y = 0; y < H; y += 60) c.fillRect(0, y, W, 30);
      c.strokeStyle = "#ffffff"; c.lineWidth = 4; c.beginPath(); c.moveTo(this.ox, this.oy); c.lineTo(this.ox - Math.sin(0.45) * 900, this.oy - Math.cos(0.45) * 900); c.moveTo(this.ox, this.oy); c.lineTo(this.ox + Math.sin(0.45) * 900, this.oy - Math.cos(0.45) * 900); c.stroke();
      c.lineWidth = 2; [260, 380].forEach(function (r) { c.beginPath(); c.arc(this.ox, this.oy, r, -Math.PI / 2 - 0.45, -Math.PI / 2 + 0.45); c.stroke(); }, this);
      c.fillStyle = "#c98a4b"; c.beginPath(); c.arc(this.ox, this.oy, 60, 0, TAU); c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.stroke();
      if (this.fl2) { c.globalAlpha = 1 - this.fl2.t / 0.8; dot(c, this.fl2.x, this.fl2.y, 20 + this.fl2.t * 30, "#c98a4b"); c.globalAlpha = 1; }
      var R = 46, hx = this.fly ? this.fly.x : this.ox + Math.cos(this.a) * R, hy = this.fly ? this.fly.y : this.oy + Math.sin(this.a) * R; if (!this.fly && this.wait <= 0) { c.strokeStyle = "#5d6570"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.ox, this.oy); c.lineTo(hx, hy); c.stroke(); }
      person(c, "tn_m_hold", this.ox, this.oy - 6, 66, false, this.a + Math.PI / 2);
      if (this.fly || this.wait <= 0) { dot(c, hx, hy, 9, "#3a3a46"); dot(c, hx - 3, hy - 3, 3, "#9aa3ad"); }
      this.ghost(this.cx, H - this.pb - 30, now);
    }
  }), "court", ["Tocá para soltar", "Que caiga entre las líneas", "Perdés si cae afuera"]);

  /* D10. Cañonazos: el barco avanza; tocá a la izquierda o a la derecha para disparar de ese lado */
  RG("canonazos", "Cañonazos", "Tu barco avanza: tocá a la izquierda o a la derecha para disparar los cañones de ese lado y hundir a los piratas.", "#c98a4b", G("Canonazos", { jz: true, real: true,
    init: function () { this.bx = this.cx - 25; this.by = this.H * 0.62; this.off = 0; this.en = []; this.sh = []; this.ex = []; this.sp = 1; this.cd = 0; },
    act: function (x) { if (this.cd > 0) return; this.cd = 0.3; var s = x < this.bx ? -1 : 1; this.sh.push({ x: this.bx + s * 20, y: this.by - 10, vx: s * 520, t: 0 }); this.sh.push({ x: this.bx + s * 20, y: this.by + 20, vx: s * 520, t: 0 }); smp("boom", 0.4, 1.3); syn("thud", 0.4, 0.8); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.off += 80 * k * dt; if (this.cd > 0) this.cd -= dt; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(1.2, 2) / k; var s = Math.random() < 0.5 ? -1 : 1; this.en.push({ x: s < 0 ? rnd(40, this.bx - 90) : rnd(this.bx + 90, this.W - 100), y: this.pt - 50, s: s, hp: 2, k: "pi_ship" + [2, 3, 6, 8][Math.floor(Math.random() * 4)] }); }
      for (i = this.en.length - 1; i >= 0; i--) { var e = this.en[i]; e.y += 80 * k * dt; if (e.sink) { e.sink += dt; if (e.sink > 1) this.en.splice(i, 1); continue; } if (e.y > this.H + 60) { this.en.splice(i, 1); smp("error", 0.4); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.sh.length - 1; i >= 0; i--) { var b = this.sh[i]; b.t += dt; b.x += b.vx * dt; if (b.x < -20 || b.x > this.W + 20) { this.sh.splice(i, 1); continue; } for (j = 0; j < this.en.length; j++) { var e2 = this.en[j]; if (!e2.sink && Math.abs(b.x - e2.x) < 30 && Math.abs(b.y - e2.y) < 50) { this.sh.splice(i, 1); this.ex.push({ x: b.x, y: b.y, t: 0 }); e2.hp--; syn("crack", 0.4, 0.9); if (e2.hp <= 0) { e2.sink = 0.001; syn("splash", 0.6, 0.7); this.good(1, e2.x, e2.y - 40, false); } break; } } }
      for (i = this.ex.length - 1; i >= 0; i--) { this.ex[i].t += dt; if (this.ex[i].t > 0.4) this.ex.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; seaBg(c, W, H, this.off, "#2f8fc4");
      for (i = 0; i < this.en.length; i++) { var e = this.en[i]; c.save(); c.translate(e.x, e.y); c.rotate(Math.PI); if (e.sink) { c.globalAlpha = 1 - e.sink; c.scale(1 - e.sink * 0.4, 1 - e.sink * 0.4); c.rotate(e.sink); } art(c, e.k, 0, 0, 64); c.restore(); c.globalAlpha = 1; }
      for (i = 0; i < this.sh.length; i++) art(c, "pi_ball", this.sh[i].x, this.sh[i].y, 14);
      for (i = 0; i < this.ex.length; i++) { var x = this.ex[i]; c.globalAlpha = 1 - x.t / 0.4; art(c, "pi_expl" + (1 + Math.floor(x.t / 0.14) % 3), x.x, x.y, 60); c.globalAlpha = 1; }
      c.globalAlpha = this.fadeA(); art(c, "pi_ship2", this.bx, this.by, 72); c.globalAlpha = 1;
      if (this.en[0]) this.ghost(this.en[0].x < this.bx ? this.W * 0.2 : this.W * 0.7, this.by + 80, now);
    }
  }), "sea", ["Tocá a un lado", "Disparale a los piratas", "Perdés si se escapa uno"]);
