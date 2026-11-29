  /* ---------- 150 juegos nuevos, tanda K ---------- */

  /* K1. Piano: bajan teclas negras por cuatro carriles; tocalas antes de que lleguen abajo y suena la melodía */
  var PIANO_SONG = [330, 330, 349, 392, 392, 349, 330, 294, 262, 262, 294, 330, 330, 294, 294, 330, 330, 349, 392, 392, 349, 330, 294, 262, 262, 294, 330, 294, 262, 262, 294, 294, 330, 262, 294, 330, 349, 330, 262, 294, 330, 349, 330, 294, 262, 294, 196];
  RG("piano", "Piano", "Bajan teclas negras: tocalas antes de que lleguen abajo. Cada una toca una nota de la canción. No toques lo blanco.", "#2b2d33", G("Piano", { jz: true, real: true, noRamp: true,
    init: function () { this.lw = (this.W - 80) / 4; this.th2 = 150; this.ts = []; this.ni = 0; this.lastL = -1; var y = this.pt + 40; for (var i = 0; i < 4; i++) { this.addT(y - i * this.th2); } },
    addT: function (y) { var l; do { l = Math.floor(Math.random() * 4); } while (l === this.lastL); this.lastL = l; this.ts.push({ l: l, y: y, hit: 0 }); },
    act: function (x, y) {
      var l = clamp(Math.floor((x - 10) / this.lw), 0, 3), best2 = null; for (var i = 0; i < this.ts.length; i++) { var t = this.ts[i]; if (t.l === l && !t.hit && t.y + this.th2 > this.pt && t.y < this.H) { if (!best2 || t.y > best2.y) best2 = t; } }
      if (best2) { best2.hit = 1; syn("piano", 0.6, PIANO_SONG[this.ni % PIANO_SONG.length]); this.ni++; this.good(1, 10 + this.lw * (l + 0.5), best2.y + this.th2 / 2, false); }
      else { syn("piano", 0.5, 92); syn("piano", 0.4, 98); this.hurt(); }
    },
    step: function (dt) {
      var v = 280 * (1 + Math.min(1.2, this.t * 0.015)), i; for (i = 0; i < this.ts.length; i++) this.ts[i].y += v * dt;
      var top = Infinity; for (i = 0; i < this.ts.length; i++) top = Math.min(top, this.ts[i].y); if (top > this.pt - this.th2 + 10) this.addT(top - this.th2);
      for (i = this.ts.length - 1; i >= 0; i--) { var t = this.ts[i]; if (t.y > this.H - this.pb - 20 && !t.hit) { t.hit = 2; syn("piano", 0.5, 87); this.hurt(); if (this.state !== "play") return; } if (t.y > this.H + 20) this.ts.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#f6f3ee"; c.fillRect(0, 0, W, H); c.fillStyle = "#d9d4cc"; for (i = 0; i <= 4; i++) c.fillRect(10 + this.lw * i - 1, 0, 2, H);
      for (i = 0; i < this.ts.length; i++) { var t = this.ts[i], x = 10 + this.lw * t.l; c.fillStyle = t.hit === 1 ? "#d9d4cc" : (t.hit === 2 ? "#ff4d6d" : "#1f2026"); c.fillRect(x + 3, t.y + 2, this.lw - 6, this.th2 - 4); if (!t.hit) { c.fillStyle = "#3a3c44"; c.fillRect(x + 3, t.y + this.th2 - 18, this.lw - 6, 14); } }
      c.fillStyle = "rgba(255,77,109,0.18)"; c.fillRect(0, H - this.pb - 20, W, 4);
      var lo = null; for (i = 0; i < this.ts.length; i++) { var t2 = this.ts[i]; if (!t2.hit && (!lo || t2.y > lo.y)) lo = t2; } if (lo) this.ghost(10 + this.lw * (lo.l + 0.5), lo.y + this.th2 / 2, now);
    }
  }), "arcade", ["Tocá las teclas negras", "Antes de que lleguen abajo", "Perdés si tocás lo blanco"]);

  /* K2. Cañón a la torre: mantené para disparar contra la torre; soltá cuando pasa la barrera que gira */
  RG("torrecanon", "Cañón a la torre", "Mantené apretado para disparar contra la torre y romperla piso por piso. Cuando la barrera que gira pasa por adelante, soltá.", "#ff9f1c", G("TorreCanon", { jz: true, real: true, ctl: "hold",
    init: function () { this.lv = 0; this.newT(); this.bs = []; this.fr = 0; this.cy2 = this.H - this.pb - 70; },
    newT: function () { this.ty = this.H * 0.4; this.fl = []; var n = 8 + Math.min(4, this.lv); for (var i = 0; i < n; i++) this.fl.push({ hp: 2, c: ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84", "#c77dff"][i % 5] }); this.ba = rnd(0, 6); this.bw = 1.4 + this.lv * 0.18; this.drop = 0; },
    step: function (dt) {
      var i; this.ba += this.bw * dt; this.fr -= dt; var front = Math.sin(this.ba) > 0.25, bx = this.cx - 25 + Math.cos(this.ba) * 70;
      if (this.holding && this.fr <= 0 && this.fl.length) { this.fr = 0.1; this.bs.push({ x: this.cx - 25, y: this.cy2 - 40, vy: -900, back: 0 }); syn("thud", 0.18, 2); smp("click", 0.12, 0.6); }
      var baseY = this.ty + 40 + this.drop;
      for (i = this.bs.length - 1; i >= 0; i--) { var b = this.bs[i]; b.y += b.vy * dt;
        if (!b.back && b.vy < 0 && b.y < baseY + 60 && front && Math.abs(bx - (this.cx - 25)) < 60) { b.back = 1; b.vy = 700; smp("metal", 0.4, 1.4); }
        if (!b.back && b.y < baseY + 18 && this.fl.length) { this.bs.splice(i, 1); var f = this.fl[0]; f.hp--; smp("wood", 0.25, 1.3); if (f.hp <= 0) { this.fl.shift(); this.burst(this.cx - 25, baseY, f.c, 10); syn("crack", 0.35, 1.1); this.good(1, this.cx - 25, baseY - 30, false); this.drop += 34; } continue; }
        if (b.back && b.y > this.cy2 - 30) { this.bs.splice(i, 1); syn("thud", 0.5, 0.7); smp("boom", 0.4, 1.4); this.hurt(); if (this.state !== "play") return; this.bs = []; break; }
        if (b.y < -20 || b.y > this.H + 20) this.bs.splice(i, 1); }
      this.drop = Math.max(0, this.drop - 120 * dt);
      if (!this.fl.length && !this.bs.length) { this.lv++; syn("cheer", 0.3); this.good(3, this.cx - 25, this.ty, true); this.newT(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, x = this.cx - 25; c.fillStyle = "#9fd3e8"; c.fillRect(0, 0, W, H); rbg(c, "bge_mountains", W, H * 0.6, 0, "#9fd3e8"); c.fillStyle = "#6fb24e"; c.fillRect(0, H * 0.6, W, H);
      var baseY = this.ty + 40 + this.drop, bx = x + Math.cos(this.ba) * 70, by = baseY + 54 + Math.sin(this.ba) * 16, front = Math.sin(this.ba) > 0.25;
      c.strokeStyle = "rgba(0,0,0,0.15)"; c.lineWidth = 2; c.beginPath(); c.ellipse(x, baseY + 54, 70, 16, 0, 0, TAU); c.stroke();
      function bar() { c.fillStyle = "#3a4048"; c.fillRect(bx - 30, by - 8, 60, 16); c.fillStyle = "#ff4d6d"; for (var q = 0; q < 4; q++) { c.beginPath(); c.moveTo(bx - 26 + q * 16, by + 8); c.lineTo(bx - 18 + q * 16, by + 20); c.lineTo(bx - 10 + q * 16, by + 8); c.fill(); } }
      if (!front) bar();
      c.fillStyle = "#8a8f98"; c.fillRect(x - 60, baseY + 40, 120, 16); for (i = 0; i < this.fl.length; i++) { var f = this.fl[i], fy = baseY - i * 34; c.fillStyle = f.c; c.fillRect(x - 46, fy, 92, 32); c.fillStyle = "rgba(0,0,0,0.15)"; c.fillRect(x + 22, fy, 24, 32); c.fillStyle = "rgba(255,255,255,0.3)"; c.fillRect(x - 46, fy, 92, 5); if (f.hp < 2) { c.strokeStyle = "rgba(0,0,0,0.4)"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 20, fy + 4); c.lineTo(x - 8, fy + 18); c.lineTo(x - 16, fy + 30); c.stroke(); } }
      if (this.fl.length) { var ty = baseY - this.fl.length * 34 + 34; c.fillStyle = "#b3322f"; c.beginPath(); c.moveTo(x - 54, ty); c.lineTo(x, ty - 50); c.lineTo(x + 54, ty); c.fill(); }
      if (front) bar();
      for (i = 0; i < this.bs.length; i++) dot(c, this.bs[i].x + (this.bs[i].back ? Math.sin(this.bs[i].y / 20) * 6 : 0), this.bs[i].y, 9, "#2b2d33");
      var cy = this.cy2; c.fillStyle = "#3a4048"; c.fillRect(x - 14, cy - 60, 28, 50); c.fillStyle = "#2b2d33"; c.fillRect(x - 17, cy - 64, 34, 10); dot(c, x - 26, cy, 18, "#8a5a33"); dot(c, x + 26, cy, 18, "#8a5a33"); dot(c, x - 26, cy, 6, "#5d3a1e"); dot(c, x + 26, cy, 6, "#5d3a1e"); c.fillStyle = "#4a5058"; c.fillRect(x - 30, cy - 20, 60, 18);
      if (front && Math.abs(bx - x) < 70) { if (this.holding) this.ghost(x + 80, cy - 20, now); } else this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "build", ["Mantené para disparar", "Soltá cuando pasa la barrera", "Perdés si la bala vuelve"]);

  /* K3. Burbujas gigantes: arrastrá el arpón de costado; dispara solo y parte las burbujas */
  RG("pang", "Burbujas gigantes", "Arrastrá de costado: el arpón dispara solo para arriba y parte las burbujas en dos más chicas. Que no te toquen.", "#c77dff", G("Pang", { jz: true, real: true, ctl: "drag",
    init: function () { this.x = this.cx - 25; this.tx = this.x; this.gy = this.H - this.pb - 70; this.bb = []; this.hp2 = null; this.fr = 0.4; this.sp = 0; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
    mk: function (x, y, r, d) { var cols = ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84", "#c77dff"]; this.bb.push({ x: x, y: y, r: r, vx: d * (55 + (40 - r)), vy: -200, c: cols[Math.floor(Math.random() * 5)] }); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01), i; this.x += (this.tx - this.x) * Math.min(1, dt * 14); this.fr -= dt;
      if (this.bb.length < 1 || (this.bb.length < 2 && this.t > 15 && Math.random() < dt * 0.1)) { this.mk(rnd(60, this.W - 130), this.pt + 120, 40, Math.random() < 0.5 ? -1 : 1); }
      if (!this.hp2 && this.fr <= 0) { this.hp2 = { x: this.x, y: this.gy - 20 }; this.fr = 0.7; syn("zap", 0.12, 1.4); }
      if (this.hp2) { this.hp2.y -= 560 * dt; if (this.hp2.y < this.pt + 40) this.hp2 = null; }
      for (i = this.bb.length - 1; i >= 0; i--) { var b = this.bb[i]; b.vy += 520 * dt; b.x += b.vx * k * dt; b.y += b.vy * dt;
        var floor = this.gy - b.r; if (b.y > floor) { b.y = floor; b.vy = -Math.sqrt(2 * 520 * (160 + b.r * 7)); syn("boing", 0.06, 0.6 + 20 / b.r); }
        if (b.x < b.r + 10) { b.x = b.r + 10; b.vx = Math.abs(b.vx); } if (b.x > this.W - 75 - b.r) { b.x = this.W - 75 - b.r; b.vx = -Math.abs(b.vx); }
        if (this.hp2 && Math.abs(b.x - this.hp2.x) < b.r + 3 && b.y + b.r > this.hp2.y) { this.bb.splice(i, 1); this.hp2 = null; smp("pop", 0.5, 1.6 - b.r / 50); this.burst(b.x, b.y, b.c, 8); this.good(1, b.x, b.y - b.r - 10, b.r < 16); if (b.r > 14) { this.mk(b.x - 6, b.y, b.r * 0.66, -1); this.mk(b.x + 6, b.y, b.r * 0.66, 1); } continue; }
        if (Math.hypot(b.x - this.x, b.y - (this.gy - 30)) < b.r + 18 && this.invuln <= 0) { syn("thud", 0.4); smp("hurt", 0.4); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_castles", W, H, 0, "#a6d8f0"); c.fillStyle = "rgba(255,255,255,0.15)"; c.fillRect(0, 0, W, H);
      rtile(c, "jp_ground_stone", 0, this.gy, W, H - this.gy, 120);
      if (this.hp2) { c.strokeStyle = "#5d6570"; c.lineWidth = 2; c.beginPath(); for (var y = this.gy - 20; y > this.hp2.y; y -= 8) c.lineTo(this.hp2.x + ((y / 8) % 2 ? 3 : -3), y); c.stroke(); c.fillStyle = "#3a4048"; c.beginPath(); c.moveTo(this.hp2.x - 7, this.hp2.y + 10); c.lineTo(this.hp2.x, this.hp2.y - 6); c.lineTo(this.hp2.x + 7, this.hp2.y + 10); c.fill(); }
      for (i = 0; i < this.bb.length; i++) { var b = this.bb[i]; dot(c, b.x, b.y, b.r, b.c); c.fillStyle = "rgba(255,255,255,0.45)"; c.beginPath(); c.ellipse(b.x - b.r * 0.35, b.y - b.r * 0.4, b.r * 0.28, b.r * 0.18, -0.6, 0, TAU); c.fill(); c.fillStyle = "rgba(0,0,0,0.12)"; c.beginPath(); c.ellipse(b.x, this.gy - 2, b.r * 0.7, 4, 0, 0, TAU); c.fill(); }
      c.globalAlpha = this.fadeA(); person(c, "tn_m_hold", this.x, this.gy - 46, 92, false); c.globalAlpha = 1;
      this.ghostDrag(H - this.pb - 30, now);
    }
  }), "build", ["Arrastrá de costado", "El arpón parte las burbujas", "Perdés si te tocan"]);

  /* K4. Cortá la torta: la torta pasa por la cinta; tocá cuando la raya está debajo del cuchillo */
  RG("torta", "Cortá la torta", "La torta larga pasa por la cinta: tocá para bajar el cuchillo justo cuando una raya pasa por debajo.", "#ff9fbf", G("Torta", { jz: true, real: true,
    init: function () { this.kx = this.cx - 25; this.ty = this.H * 0.56; this.ms = []; this.nx = this.W + 40; this.off = 0; this.ch = 0; this.sl = []; this.cl = ["#ff9fbf", "#ffd23f", "#c98a4b"][Math.floor(Math.random() * 3)]; },
    act: function () { if (this.ch > 0.05) return; this.ch = 0.16; var b = null, bd = 99; for (var i = 0; i < this.ms.length; i++) { var d = Math.abs(this.ms[i].x - this.kx); if (!this.ms[i].cut && d < bd) { bd = d; b = this.ms[i]; } }
      if (b && bd < 16) { b.cut = 1; smp("soft", 0.5, 1.2); syn("thud", 0.2, 1.6); this.good(1, this.kx, this.ty - 110, bd < 5); this.sl.push({ x: this.kx, tm: 0 }); } else { smp("plate", 0.35, 0.8); syn("squeak", 0.2, 0.6); this.hurt(); } },
    step: function (dt) {
      var v = 95 * (1 + Math.min(1.2, this.t * 0.013)), i; this.off += v * dt; this.ch = Math.max(0, this.ch - dt);
      this.nx -= v * dt; if (this.nx < this.W + 40) { this.ms.push({ x: this.nx + 0, cut: 0 }); this.nx += rnd(85, 140); }
      for (i = this.ms.length - 1; i >= 0; i--) { var m = this.ms[i]; m.x -= v * dt; if (!m.cut && !m.miss && m.x < this.kx - 18) { m.miss = 1; syn("squeak", 0.3, 0.5); this.hurt(); if (this.state !== "play") return; } if (m.x < -40) this.ms.splice(i, 1); }
      for (i = this.sl.length - 1; i >= 0; i--) { this.sl[i].x -= v * dt; this.sl[i].tm += dt; if (this.sl[i].x < -40) this.sl.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, ty = this.ty; c.fillStyle = "#fbe7d0"; c.fillRect(0, 0, W, H); c.fillStyle = "#f3d6b4"; for (i = 0; i < W; i += 40) for (var y = 0; y < ty - 60; y += 40) if (((i + y) / 40) % 2) c.fillRect(i, y, 40, 40);
      c.fillStyle = "#5d6570"; c.fillRect(0, ty + 30, W, 30); c.fillStyle = "#3a4048"; for (i = -((this.off) % 30); i < W; i += 30) c.fillRect(i, ty + 32, 14, 26); dot(c, 20, ty + 45, 14, "#8f98a3"); c.fillStyle = "#8f98a3"; c.fillRect(0, ty + 60, W, 8); c.fillStyle = "#c98a4b"; c.fillRect(0, ty + 68, W, H);
      c.fillStyle = "#c98a4b"; c.fillRect(0, ty - 34, W, 64); c.fillStyle = this.cl; c.fillRect(0, ty - 34, W, 14); c.fillStyle = "#ffffff"; c.fillRect(0, ty - 40, W, 8); c.fillStyle = "#6b3f22"; c.fillRect(0, ty - 8, W, 8); c.fillStyle = "#f2e2c4"; c.fillRect(0, ty + 8, W, 6);
      for (i = 0; i < 30; i++) { var px = ((i * 37 - this.off) % (W + 40) + W + 40) % (W + 40) - 20; dot(c, px, ty - 40, 6, i % 3 ? "#ffffff" : "#ff4d6d"); }
      for (i = 0; i < this.ms.length; i++) { var m = this.ms[i]; if (m.cut) continue; c.strokeStyle = m.miss ? "rgba(255,77,109,0.8)" : "rgba(60,30,10,0.65)"; c.setLineDash([6, 5]); c.lineWidth = 3; c.beginPath(); c.moveTo(m.x, ty - 46); c.lineTo(m.x, ty + 30); c.stroke(); c.setLineDash([]); }
      for (i = 0; i < this.sl.length; i++) { var s = this.sl[i]; c.fillStyle = "#fbe7d0"; c.fillRect(s.x - 2 - Math.min(6, s.tm * 30), ty - 42, 4 + Math.min(12, s.tm * 60), 74); }
      var kd = this.ch > 0 ? 60 * Math.sin((1 - this.ch / 0.16) * PI) : 0, kx = this.kx, kyy = ty - 150 + kd; c.fillStyle = "#d9dde2"; c.beginPath(); c.moveTo(kx - 3, kyy); c.lineTo(kx + 3, kyy); c.lineTo(kx + 3, kyy + 100); c.lineTo(kx - 6, kyy + 92); c.fill(); c.fillStyle = "#3a2516"; c.fillRect(kx - 6, kyy - 50, 12, 52); c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(kx - 1, kyy + 6, 2, 80);
      var nx = null; for (i = 0; i < this.ms.length; i++) if (!this.ms[i].cut && !this.ms[i].miss && this.ms[i].x > kx - 16 && (!nx || this.ms[i].x < nx.x)) nx = this.ms[i]; if (nx && nx.x - kx < 50) this.ghost(this.cx + 60, ty + 120, now);
    }
  }), "kitchen", ["Tocá la pantalla", "Cuando la raya pasa por el cuchillo", "Perdés si cortás mal o se pasa"]);

  /* K5. Hachas: el hacha gira en la mano; tocá para tirarla cuando el filo va a llegar para adelante */
  RG("hachas", "Hachas", "El hacha gira: tocá para tirarla al tronco cuando el filo apunta para arriba, así se clava.", "#8a5a33", G("Hachas", { jz: true, real: true, noRamp: true,
    init: function () { this.a = 0; this.w = 5; this.fly = null; this.tx2 = this.cx - 25; this.ty2 = this.pt + 170; this.stk = []; this.hy = this.H - this.pb - 120; },
    act: function () { if (this.fly) return; this.fly = { y: this.hy - 40, a: this.a, tm: 0 }; syn("whoosh", 0.4, 0.9); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01), i; if (!this.fly) this.a += this.w * k * dt;
      if (this.fly) { var f = this.fly; f.tm += dt; f.a += this.w * k * dt; f.y = this.hy - 40 - (this.hy - 40 - this.ty2) * Math.min(1, f.tm / 0.4); if (Math.random() < dt * 20) syn("whoosh", 0.05, 2);
        if (f.tm >= 0.4) { var ang = ((f.a % TAU) + TAU) % TAU, d = Math.min(ang, TAU - ang); if (d < 0.6) { smp("wood", 0.6, 0.9); syn("thud", 0.4, 1.1); this.stk.push({ dx: rnd(-30, 30), a: ang > PI ? ang - TAU : ang }); if (this.stk.length > 5) this.stk.shift(); this.good(d < 0.22 ? 2 : 1, this.tx2, this.ty2 - 80, d < 0.22); this.w = rnd(4, 6.5); }
          else { smp("metal", 0.5, 1.2); syn("crack", 0.3); this.hurt(); if (this.state !== "play") return; } this.fly = null; } }
    },
    axe: function (c, x, y, a, s) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); c.fillStyle = "#8a5a33"; c.fillRect(-4, -10, 8, 60); c.fillStyle = "#6b3f22"; c.fillRect(-4, 40, 8, 10); c.fillStyle = "#b8c2cc"; c.beginPath(); c.moveTo(-4, -12); c.lineTo(-4, 8); c.lineTo(-24, 14); c.quadraticCurveTo(-30, -4, -24, -26); c.lineTo(-4, -12); c.fill(); c.fillStyle = "#e8eef2"; c.beginPath(); c.moveTo(-24, -26); c.quadraticCurveTo(-30, -4, -24, 14); c.lineTo(-20, 12); c.quadraticCurveTo(-25, -4, -20, -23); c.fill(); c.restore(); },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#3d6b4a"; c.fillRect(0, 0, W, H); rbg(c, "bg_forest", W, H * 0.7, 0, "#3d6b4a"); c.fillStyle = "#5c4a32"; c.fillRect(0, H * 0.68, W, H);
      var tx = this.tx2, ty = this.ty2; c.fillStyle = "#8a5a33"; c.fillRect(tx - 10, ty, 20, H * 0.68 - ty); c.fillStyle = "#c98a4b"; c.beginPath(); c.arc(tx, ty, 70, 0, TAU); c.fill(); c.strokeStyle = "#a8743f"; c.lineWidth = 3; for (var r = 14; r < 70; r += 14) { c.beginPath(); c.arc(tx, ty, r, 0, TAU); c.stroke(); } c.strokeStyle = "#6b3f22"; c.lineWidth = 6; c.beginPath(); c.arc(tx, ty, 70, 0, TAU); c.stroke(); dot(c, tx, ty, 10, "#ff4d6d");
      for (i = 0; i < this.stk.length; i++) { var s = this.stk[i]; this.axe(c, tx + s.dx, ty + 30, s.a, 0.8); }
      if (this.fly) this.axe(c, tx, this.fly.y, this.fly.a, 1 - 0.2 * Math.min(1, this.fly.tm / 0.4));
      c.globalAlpha = this.fadeA(); person(c, "tn_m_hold", tx, this.hy + 30, 120, false); c.globalAlpha = 1; if (!this.fly) this.axe(c, tx, this.hy - 40, this.a, 1);
      var ang = ((this.a % TAU) + TAU) % TAU; if (!this.fly && ang > TAU - 1.1 && ang < TAU - 0.4) this.ghost(this.cx + 60, H - this.pb - 40, now);
    }
  }), "forest", ["Tocá para tirar", "Cuando el filo mira para arriba", "Perdés si rebota"]);

  /* K6. Barrera: mantené para bajar la barrera cuando viene el tren; soltá para que pasen los autos */
  RG("barrera", "Barrera", "Mantené apretado para bajar la barrera cuando viene el tren. Soltá para que pasen los autos: si esperan mucho, se enojan.", "#ff4d6d", G("Barrera", { jz: true, real: true, ctl: "hold",
    init: function () { this.ry = this.H * 0.42; this.rx = this.cx - 25; this.cars = []; this.sp = 0.2; this.tr = null; this.tw = rnd(3, 5); this.ang = 0; this.imp = 0; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.ang += ((this.holding ? 1 : 0) - this.ang) * Math.min(1, dt * 8); var down = this.ang > 0.6;
      this.tw -= dt; if (!this.tr && this.tw <= 0) { this.tr = { x: -420, v: rnd(380, 480) * Math.sqrt(k), ok: 1 }; syn("honk", 0.3, 0.55); }
      if (this.tr) { this.tr.x += this.tr.v * dt; if (Math.random() < dt * 8) syn("rumble", 0.06); if (this.tr.x > this.W + 40) { if (this.tr.ok) { this.good(1, this.rx, this.ry - 70, true); syn("ding", 0.2); } this.tr = null; this.tw = rnd(2.5, 5) / k; } }
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.6) / k; this.cars.push({ y: this.H + 50, v: 0, k: ["ck_sedan", "ck_taxi", "ck_van", "ck_suv", "ck_police"][Math.floor(Math.random() * 5)] }); }
      var stopY = this.ry + 60, waiting = false;
      for (i = 0; i < this.cars.length; i++) { var c2 = this.cars[i], ahead = i > 0 ? this.cars[i - 1].y + 80 : -999, lim = Math.max(ahead, (down && c2.y > stopY - 2) ? stopY : -999); var tv = 160 * k; if (c2.y - tv * dt < lim) { c2.y = Math.max(c2.y - 60 * dt, lim); if (lim === stopY) waiting = true; } else c2.y -= tv * dt; }
      if (this.tr) { var tx0 = this.tr.x, tx1 = this.tr.x + 400; if (tx1 > this.rx - 40 && tx0 < this.rx + 40) for (i = 0; i < this.cars.length; i++) { var cy = this.cars[i].y; if (cy < this.ry + 40 && cy > this.ry - 40 && !this.cars[i].hit) { this.cars[i].hit = 1; this.tr.ok = 0; smp("boom", 0.5); syn("crack", 0.5); this.burst(this.rx, cy, "#ff9f1c", 12); this.hurt(); if (this.state !== "play") return; } } }
      for (i = this.cars.length - 1; i >= 0; i--) { var c3 = this.cars[i]; if (c3.hit) { c3.y -= 0; c3.ht = (c3.ht || 0) + dt; if (c3.ht > 0.6) { this.cars.splice(i, 1); continue; } } if (c3.y < this.ry - 60 && !c3.pass) { c3.pass = 1; this.good(1, this.rx + 50, this.ry - 50, false); } if (c3.y < -80) this.cars.splice(i, 1); }
      var trainNear = this.tr && this.tr.x > -420 && this.tr.x < this.W; if (waiting && !trainNear) { this.imp += dt; if (Math.random() < dt * this.imp) syn("honk", 0.15, rnd(0.9, 1.2)); if (this.imp > 3) { this.imp = 0; smp("error", 0.3); this.hurt(); } } else this.imp = Math.max(0, this.imp - dt);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, rx = this.rx, ry = this.ry; c.fillStyle = "#7cbf5a"; c.fillRect(0, 0, W, H); for (i = 0; i < 8; i++) art(c, "rc_tree_small", (i * 97) % (W - 80) + 20, (i * 143) % (H - 100) + 60, 56);
      c.fillStyle = "#5d6570"; c.fillRect(rx - 50, 0, 100, H); c.fillStyle = "#ffffff"; for (var y = 0; y < H; y += 50) c.fillRect(rx - 2, y, 4, 26);
      c.fillStyle = "#8a6a4a"; c.fillRect(0, ry - 30, W, 60); c.fillStyle = "#6b4f33"; for (i = 0; i < W; i += 22) c.fillRect(i, ry - 26, 10, 52); c.fillStyle = "#b8c2cc"; c.fillRect(0, ry - 16, W, 5); c.fillRect(0, ry + 11, W, 5);
      for (i = 0; i < this.cars.length; i++) { var c2 = this.cars[i]; c.save(); c.translate(rx + 18, c2.y); c.rotate(-PI / 2); c.globalAlpha = c2.hit ? 0.5 : 1; art(c, c2.k, 0, 0, 90); c.restore(); } c.globalAlpha = 1;
      if (this.tr) { var tx = this.tr.x; c.fillStyle = "#c23b32"; c.fillRect(tx, ry - 26, 400, 44); c.fillStyle = "#ffd23f"; c.fillRect(tx, ry - 4, 400, 6); c.fillStyle = "#9fe3ff"; for (i = 0; i < 6; i++) c.fillRect(tx + 20 + i * 64, ry - 20, 40, 14); c.fillStyle = "#8f2522"; c.beginPath(); c.moveTo(tx + 400, ry - 26); c.lineTo(tx + 440, ry - 4); c.lineTo(tx + 400, ry + 18); c.fill(); }
      var px = rx + 60, py = ry + 44; c.fillStyle = "#3a4048"; c.fillRect(px - 5, py - 60, 10, 70); var lit = this.tr && this.tr.x > -420; dot(c, px - 10, py - 70, 8, lit && Math.floor(now / 300) % 2 ? "#ff4d6d" : "#5a2a30"); dot(c, px + 10, py - 70, 8, lit && !(Math.floor(now / 300) % 2) ? "#ff4d6d" : "#5a2a30");
      c.save(); c.translate(px, py - 20); c.rotate(PI + PI / 2 * (1 - this.ang)); for (i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#ff4d6d"; c.fillRect(i * 20, -5, 20, 10); } c.restore();
      if (this.imp > 0.5) { c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 24, W - 110, 8); c.fillStyle = "#ff4d6d"; c.fillRect(20, this.pt + 24, (W - 110) * Math.min(1, this.imp / 3), 8); }
      if (this.tr && this.tr.x > -420 && this.tr.x < rx && !this.holding) this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "road", ["Mantené: baja la barrera", "Bajala cuando viene el tren", "Perdés si choca o se enojan"]);

  /* K7. Defensa: caen misiles sobre la ciudad; tocá delante de ellos para explotarlos en el aire */
  RG("defensa", "Defensa", "Caen misiles sobre la ciudad: tocá un poco adelante de cada uno y sale un cohete que explota ahí.", "#4dc3ff", G("Defensa", { jz: true, real: true,
    init: function () { this.gy = this.H - this.pb - 70; this.ms = []; this.sp = 0.8; this.ic = []; this.ex = []; this.bd = []; for (var i = 0; i < 6; i++) this.bd.push({ x: 20 + i * (this.W - 110) / 5, h: rnd(50, 110), dmg: 0 }); },
    act: function (x, y) { if (this.ic.length >= 1) return; var tx = clamp(x, 10, this.W - 70), ty = clamp(y, this.pt + 40, this.gy - 60); this.ic.push({ x: this.cx - 25, y: this.gy - 20, tx: tx, ty: ty }); syn("zap", 0.2, 0.9); syn("whoosh", 0.2, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(1.0, 1.7) / k; var b = this.bd[Math.floor(Math.random() * 6)], sx = rnd(10, this.W - 80); this.ms.push({ x: sx, y: this.pt, sx: sx, sy: this.pt, tx: b.x, ty: this.gy - b.h, v: rnd(55, 85) * k, b: b }); }
      for (i = this.ms.length - 1; i >= 0; i--) { var m = this.ms[i], dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy); if (d < 4) { this.ms.splice(i, 1); m.b.dmg = 1; smp("boom", 0.5, 0.8); syn("rumble", 0.4); this.ex.push({ x: m.x, y: m.y, r: 0, t: 0, bad: 1 }); this.hurt(); if (this.state !== "play") return; continue; } m.x += dx / d * m.v * dt; m.y += dy / d * m.v * dt; }
      for (i = this.ic.length - 1; i >= 0; i--) { var q = this.ic[i], qx = q.tx - q.x, qy = q.ty - q.y, qd = Math.hypot(qx, qy); if (qd < 14) { this.ic.splice(i, 1); this.ex.push({ x: q.tx, y: q.ty, r: 0, t: 0 }); smp("boom", 0.35, 1.5); continue; } q.x += qx / qd * 900 * dt; q.y += qy / qd * 900 * dt; }
      for (i = this.ex.length - 1; i >= 0; i--) { var e = this.ex[i]; e.t += dt; e.r = 62 * Math.min(1, e.t / 0.25); if (!e.bad) for (j = this.ms.length - 1; j >= 0; j--) { var m2 = this.ms[j]; if (Math.hypot(m2.x - e.x, m2.y - e.y) < e.r + 6) { this.ms.splice(j, 1); this.good(1, m2.x, m2.y - 20, e.t < 0.3); syn("crack", 0.3, 1.3); } } if (e.t > 0.7) this.ex.splice(i, 1); }
      for (i = 0; i < this.bd.length; i++) this.bd[i].dmg = Math.max(0, this.bd[i].dmg - dt * 0.3);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#121a33"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffffff"; for (i = 0; i < 50; i++) c.fillRect((i * 97) % W, (i * 61) % (this.gy - 100), 2, 2); dot(c, 70, this.pt + 70, 24, "#e8e4d0");
      for (i = 0; i < this.bd.length; i++) { var b = this.bd[i]; c.fillStyle = b.dmg > 0.1 ? "#4a3a3a" : "#2c3a5e"; c.fillRect(b.x - 28, this.gy - b.h, 56, b.h); c.fillStyle = "#ffe066"; for (var wy = this.gy - b.h + 10; wy < this.gy - 10; wy += 18) for (var wx = -20; wx < 20; wx += 14) if (((wx + wy) / 2) % 3) c.fillRect(b.x + wx, wy, 8, 8); if (b.dmg > 0.1) { for (var s = 0; s < 3; s++) dot(c, b.x + Math.sin(now / 300 + s) * 10, this.gy - b.h - 10 - s * 16 - (now / 30) % 16, 10 + s * 3, "rgba(120,120,130," + (b.dmg * 0.6) + ")"); } }
      c.fillStyle = "#2a2f3a"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#3a4048"; c.fillRect(this.cx - 45, this.gy - 24, 40, 24); c.fillStyle = "#5d6570"; c.save(); c.translate(this.cx - 25, this.gy - 24); c.rotate(-0.3); c.fillRect(-5, -30, 10, 30); c.restore();
      for (i = 0; i < this.ms.length; i++) { var m = this.ms[i]; c.strokeStyle = "rgba(255,120,80,0.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(m.sx, m.sy); c.lineTo(m.x, m.y); c.stroke(); var a = Math.atan2(m.ty - m.sy, m.tx - m.sx) + PI / 2; art(c, "sx_mis001", m.x, m.y, 18, null, a); }
      for (i = 0; i < this.ic.length; i++) { var q = this.ic[i]; c.strokeStyle = "rgba(160,230,255,0.7)"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.cx - 25, this.gy - 40); c.lineTo(q.x, q.y); c.stroke(); dot(c, q.x, q.y, 4, "#ffffff"); c.strokeStyle = "rgba(255,255,255,0.6)"; c.beginPath(); c.moveTo(q.tx - 8, q.ty); c.lineTo(q.tx + 8, q.ty); c.moveTo(q.tx, q.ty - 8); c.lineTo(q.tx, q.ty + 8); c.stroke(); }
      for (i = 0; i < this.ex.length; i++) { var e = this.ex[i], al = 1 - e.t / 0.7; dot(c, e.x, e.y, e.r, e.bad ? "rgba(255,90,40," + al + ")" : "rgba(255,159,28," + al + ")"); dot(c, e.x, e.y, e.r * 0.65, "rgba(255,210,63," + al + ")"); dot(c, e.x, e.y, e.r * 0.3, "rgba(255,255,255," + al + ")"); }
      var w = null; for (i = 0; i < this.ms.length; i++) if (!w || this.ms[i].y > w.y) w = this.ms[i]; if (w) { var dx = w.tx - w.sx, dy = w.ty - w.sy, dd = Math.hypot(dx, dy); this.ghost(w.x + dx / dd * 50, w.y + dy / dd * 50, now); }
    }
  }), "city", ["Tocá adelante del misil", "Explotalo en el aire", "Perdés si cae en la ciudad"]);

  /* K8. Justa: tocá para aletear; chocá a los otros jinetes desde arriba */
  RG("justa", "Justa en el aire", "Tocá para aletear y subir. Chocá a los otros jinetes desde más arriba que ellos para tirarlos; si están más arriba, te tiran a vos.", "#c77dff", G("Justa", { jz: true, real: true,
    init: function () { this.x = this.cx - 25; this.y = this.H * 0.5; this.vy = 0; this.vx = 140; this.es = []; this.sp = 1; this.gy = this.H - this.pb - 80; },
    act: function () { this.vy = Math.min(this.vy, 0) - 300; this.vy = Math.max(this.vy, -420); syn("flap", 0.4, 0.9); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01), i; this.vy += 800 * dt; this.y += this.vy * dt; this.x += this.vx * dt; if (this.y > this.gy - 20) { this.y = this.gy - 20; this.vy = 0; } if (this.y < this.pt + 50) { this.y = this.pt + 50; this.vy = 60; }
      if (this.x < 30) { this.x = 30; this.vx = Math.abs(this.vx); } if (this.x > this.W - 90) { this.x = this.W - 90; this.vx = -Math.abs(this.vx); }
      this.sp -= dt; if (this.sp <= 0 && this.es.length < 2 + Math.floor(this.t / 20)) { this.sp = rnd(1.2, 2.2); var d = Math.random() < 0.5 ? 1 : -1; this.es.push({ x: d > 0 ? -30 : this.W + 30, y: rnd(this.pt + 100, this.gy - 120), vx: d * rnd(80, 120) * k, vy: 0, fl: rnd(0.3, 0.8), dead: 0, c: ["#ff4d6d", "#3ddc84", "#ffd23f"][Math.floor(Math.random() * 3)] }); }
      for (i = this.es.length - 1; i >= 0; i--) { var e = this.es[i]; if (e.dead) { e.vy += 900 * dt; e.y += e.vy * dt; e.x += e.vx * 0.3 * dt; if (e.y > this.H + 40) this.es.splice(i, 1); continue; }
        e.vy += 700 * dt; e.fl -= dt; if (e.fl <= 0 || e.y > this.gy - 60) { e.fl = rnd(0.25, 0.7); e.vy = -260; } e.y += e.vy * dt; e.x += e.vx * dt; if (e.y < this.pt + 60) { e.y = this.pt + 60; e.vy = 50; }
        if (e.x < -60 || e.x > this.W + 60) { e.vx = -e.vx; }
        if (Math.hypot(e.x - this.x, e.y - this.y) < 50) { if (this.y < e.y - 8) { e.dead = 1; e.vy = -100; this.vy = -280; smp("punch", 0.5); syn("squeak", 0.3, 0.8); this.good(1, e.x, e.y - 40, this.y < e.y - 30); this.burst(e.x, e.y, e.c, 10); } else if (e.y < this.y - 8) { if (this.invuln <= 0) { smp("punch", 0.5, 0.7); syn("thud", 0.4); this.vy = 200; this.hurt(); if (this.state !== "play") return; } } else { this.vx = -this.vx; e.vx = -e.vx; this.vy = -150; smp("metal", 0.3, 1.5); } } }
    },
    rider: function (c, x, y, d, col, now, fl, a) {
      c.save(); c.translate(x, y); c.scale(d, 1); c.globalAlpha = a; var w = Math.sin(now / (fl ? 50 : 140)) * 0.8;
      c.strokeStyle = "#ff9f1c"; c.lineWidth = 4; c.beginPath(); c.moveTo(-4, 14); c.lineTo(-8, 30); c.moveTo(6, 14); c.lineTo(10, 30); c.stroke();
      c.fillStyle = "#f4efe4"; c.beginPath(); c.ellipse(0, 6, 24, 14, 0, 0, TAU); c.fill(); c.save(); c.translate(-4, 0); c.rotate(-w); c.fillStyle = "#e0d8c8"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-26, -30, -36, -10); c.quadraticCurveTo(-20, 0, 0, 6); c.fill(); c.restore();
      c.strokeStyle = "#f4efe4"; c.lineWidth = 7; c.beginPath(); c.moveTo(18, 0); c.quadraticCurveTo(28, -14, 26, -24); c.stroke(); dot(c, 28, -26, 8, "#f4efe4"); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(34, -28); c.lineTo(44, -24); c.lineTo(34, -22); c.fill(); dot(c, 30, -28, 2, "#1b1e24");
      c.fillStyle = col; c.fillRect(-8, -24, 16, 22); dot(c, 0, -30, 8, "#f0c8a0"); c.fillStyle = "#8f98a3"; c.beginPath(); c.arc(0, -32, 9, PI, 0); c.fill(); c.strokeStyle = "#c98a4b"; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, -12); c.lineTo(40, -18); c.stroke(); c.restore(); c.globalAlpha = 1;
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#f7b56b"; c.fillRect(0, 0, W, H); c.fillStyle = "#f9cf8e"; c.fillRect(0, H * 0.4, W, H); art(c, "jp_cloud", W * 0.25, this.pt + 120, 100); art(c, "jp_cloud", W * 0.7, this.pt + 220, 80);
      c.fillStyle = "#8a6a7a"; c.fillRect(30, this.gy - 160, 60, 160); c.fillRect(W - 170, this.gy - 200, 70, 200); for (i = 0; i < 3; i++) { c.fillRect(30 + i * 22, this.gy - 172, 14, 14); c.fillRect(W - 170 + i * 26, this.gy - 212, 16, 14); }
      c.fillStyle = "#6a8a4a"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#5a7a3a"; c.fillRect(0, this.gy, W, 6);
      for (i = 0; i < this.es.length; i++) { var e = this.es[i]; this.rider(c, e.x, e.y, e.vx > 0 ? 1 : -1, e.c, now, e.vy < 0, e.dead ? 0.5 : 1); }
      this.rider(c, this.x, this.y, this.vx > 0 ? 1 : -1, "#4dc3ff", now, this.vy < 0, this.fadeA());
      var n = null; for (i = 0; i < this.es.length; i++) if (!this.es[i].dead) n = this.es[i]; if (n && this.y > n.y - 20) this.ghost(this.cx, H - this.pb - 40, now);
    }
  }), "sky", ["Tocá para aletear", "Chocalos desde arriba", "Perdés si te chocan desde arriba"]);

  /* K8b. Barman: los clientes avanzan por las barras; tocá una barra para mandarle un vaso */
  RG("barman", "Barman", "Los clientes se acercan por las cuatro barras: tocá una barra para deslizar un vaso y que se vayan contentos.", "#c98a4b", G("Barman", { jz: true, real: true,
    init: function () { this.n = 4; this.cs = []; this.gl = []; this.sp = 0.6; this.bl = 0; this.top = this.pt + 120; this.gap = (this.H - this.pb - 80 - this.top) / this.n; this.ex = this.W - 100; },
    by: function (i) { return this.top + this.gap * (i + 0.6); },
    act: function (x, y) { var l = clamp(Math.floor((y - this.top) / this.gap), 0, this.n - 1); this.bl = l; this.gl.push({ l: l, x: this.ex - 30 }); syn("glassslide", 0.3); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.6) / k; this.cs.push({ l: Math.floor(Math.random() * this.n), x: -30, v: rnd(30, 50) * k, k: ["tn_m", "tn_f", "tn_a"][Math.floor(Math.random() * 3)], back: 0 }); }
      for (i = this.cs.length - 1; i >= 0; i--) { var c2 = this.cs[i]; if (c2.back) { c2.x -= 260 * dt; if (c2.x < -60) this.cs.splice(i, 1); continue; } c2.x += c2.v * dt; if (c2.x > this.ex - 40) { this.cs.splice(i, 1); syn("squeak", 0.3, 0.5); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.gl.length - 1; i >= 0; i--) { var g = this.gl[i]; g.x -= 460 * dt; var hit = null; for (j = 0; j < this.cs.length; j++) { var c3 = this.cs[j]; if (!c3.back && c3.l === g.l && Math.abs(c3.x - g.x) < 22) { if (!hit || c3.x > hit.x) hit = c3; } }
        if (hit) { hit.back = 1; this.gl.splice(i, 1); smp("glass", 0.3, 1.5); syn("slurp", 0.2, 1.2); this.good(1, hit.x, this.by(hit.l) - 70, false); continue; }
        if (g.x < 16) { this.gl.splice(i, 1); smp("glass", 0.6, 0.8); syn("crack", 0.4, 1.4); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#4a2f2a"; c.fillRect(0, 0, W, H); c.fillStyle = "#5a3a33"; for (i = 0; i < W; i += 50) c.fillRect(i, 0, 24, H);
      c.fillStyle = "#3a2516"; c.fillRect(20, this.pt + 20, W - 110, 80); for (i = 0; i < 8; i++) { var bx = 40 + i * (W - 150) / 7; c.fillStyle = ["#3e9b4f", "#b5543b", "#3b6fb5", "#ffd23f"][i % 4]; c.fillRect(bx - 6, this.pt + 40, 12, 40); c.fillRect(bx - 3, this.pt + 28, 6, 14); }
      for (i = 0; i < this.n; i++) { var y = this.by(i); c.fillStyle = "#8a5a33"; c.fillRect(10, y, this.ex - 10, 18); c.fillStyle = "#a8743f"; c.fillRect(10, y, this.ex - 10, 5); c.fillStyle = "#5d3a1e"; c.fillRect(10, y + 18, this.ex - 10, 24); }
      for (i = 0; i < this.cs.length; i++) { var c2 = this.cs[i], k2 = c2.k + (c2.k === "tn_a" ? "_walk" + (Math.floor(now / 160) % 4) : "_walk" + (Math.floor(now / 160) % 4)); if (c2.back) k2 = c2.k + "_cheer0"; person(c, k2, c2.x, this.by(c2.l) - 34, 74, !!c2.back); }
      for (i = 0; i < this.gl.length; i++) { var g = this.gl[i], gy = this.by(g.l); c.fillStyle = "rgba(220,240,255,0.8)"; c.fillRect(g.x - 8, gy - 22, 16, 22); c.fillStyle = "#ffb000"; c.fillRect(g.x - 7, gy - 16, 14, 15); c.fillStyle = "#ffffff"; c.fillRect(g.x - 7, gy - 20, 14, 5); }
      person(c, "tn_m_hold", this.ex + 20, this.by(this.bl) - 30, 84, true);
      var w = null; for (i = 0; i < this.cs.length; i++) if (!this.cs[i].back && (!w || this.cs[i].x > w.x)) w = this.cs[i]; if (w && w.x > this.W * 0.3) this.ghost(this.ex - 60, this.by(w.l) - 10, now);
    }
  }), "city", ["Tocá una barra", "Mandale un vaso al cliente", "Perdés si llega o se rompe"]);

  /* K10. Lobos en globos: mantené para subir la canasta, soltá para bajar; la flecha sale sola y pincha los globos */
  RG("lobos", "Lobos en globos", "Los lobos bajan colgados de globos. Mantené apretado para subir la canasta y soltá para bajar: la flecha sale sola y les pincha el globo.", "#8a5a33", G("Lobos", { jz: true, real: true, ctl: "hold",
    init: function () { this.bxp = this.W - 105; this.y = this.H * 0.5; this.vy = 0; this.ws = []; this.ar = []; this.fr = 0.7; this.sp = 0.6; this.gy = this.H - this.pb - 60; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.vy += (this.holding ? -500 : 500) * dt; this.vy = clamp(this.vy, -230, 230); this.y += this.vy * dt; var top = this.pt + 80, bot = this.gy - 50; if (this.y < top) { this.y = top; this.vy = 0; } if (this.y > bot) { this.y = bot; this.vy = 0; }
      this.fr -= dt; if (this.fr <= 0) { this.fr = 0.55; this.ar.push({ x: this.bxp - 30, y: this.y - 10 }); syn("whoosh", 0.12, 1.8); smp("pluck", 0.2, 1.4); }
      for (i = this.ar.length - 1; i >= 0; i--) { this.ar[i].x -= 520 * dt; if (this.ar[i].x < -30) this.ar.splice(i, 1); }
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.0, 1.8) / k; this.ws.push({ x: rnd(40, this.W - 200), y: this.pt - 40, v: rnd(30, 50) * k, pop: 0, vy: 0, c: ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84", "#c77dff"][Math.floor(Math.random() * 5)], sw: rnd(0, 6) }); }
      for (i = this.ws.length - 1; i >= 0; i--) { var w = this.ws[i]; w.sw += dt * 2; if (w.pop) { w.vy += 900 * dt; w.y += w.vy * dt; if (w.y > this.H + 60) this.ws.splice(i, 1); continue; } w.y += w.v * dt;
        for (j = this.ar.length - 1; j >= 0; j--) { var a = this.ar[j]; if (Math.abs(a.x - w.x) < 22 && Math.abs(a.y - (w.y - 40)) < 26) { w.pop = 1; this.ar.splice(j, 1); smp("pop", 0.5, 1.2); syn("squeak", 0.25, 0.7); this.burst(w.x, w.y - 40, w.c, 8); this.good(1, w.x, w.y - 70, Math.abs(a.y - (w.y - 40)) < 8); break; } }
        if (!w.pop && w.y > this.gy - 30) { this.ws.splice(i, 1); syn("bark", 0.4, 0.8); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colorforest", W, H, 0, "#a6e3c9"); c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(0, 0, W, H); c.fillStyle = "#5e8a3a"; c.fillRect(0, this.gy, W, H);
      c.fillStyle = "#8a7a6a"; c.fillRect(W - 70, this.pt + 40, 70, this.gy - this.pt - 40); c.fillStyle = "#6f6355"; for (i = 0; i < 8; i++) c.fillRect(W - 70, this.pt + 60 + i * 60, 70, 4);
      c.strokeStyle = "#5d3a1e"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.bxp, this.pt + 40); c.lineTo(this.bxp, this.y - 30); c.stroke(); c.fillStyle = "#6f747c"; dot(c, this.bxp, this.pt + 40, 10, "#6f747c");
      for (i = 0; i < this.ar.length; i++) { var a = this.ar[i]; c.strokeStyle = "#5d3a1e"; c.lineWidth = 3; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(a.x + 30, a.y); c.stroke(); c.fillStyle = "#8f98a3"; c.beginPath(); c.moveTo(a.x - 8, a.y); c.lineTo(a.x + 2, a.y - 5); c.lineTo(a.x + 2, a.y + 5); c.fill(); c.fillStyle = "#ff4d6d"; c.fillRect(a.x + 26, a.y - 4, 6, 8); }
      for (i = 0; i < this.ws.length; i++) { var w = this.ws[i], sx = Math.sin(w.sw) * 6; if (!w.pop) { c.strokeStyle = "#5d6570"; c.lineWidth = 1; c.beginPath(); c.moveTo(w.x + sx, w.y - 20); c.lineTo(w.x, w.y - 4); c.stroke(); c.fillStyle = w.c; c.beginPath(); c.ellipse(w.x + sx, w.y - 42, 20, 24, 0, 0, TAU); c.fill(); dot(c, w.x + sx - 7, w.y - 50, 5, "rgba(255,255,255,0.5)"); }
        c.save(); c.translate(w.x, w.y + 12); if (w.pop) c.rotate(Math.sin(now / 80) * 0.5); c.fillStyle = "#7a7f88"; c.beginPath(); c.ellipse(0, 6, 14, 18, 0, 0, TAU); c.fill(); dot(c, 0, -14, 12, "#7a7f88"); c.beginPath(); c.moveTo(-10, -20); c.lineTo(-6, -32); c.lineTo(-2, -22); c.moveTo(10, -20); c.lineTo(6, -32); c.lineTo(2, -22); c.fill(); c.fillStyle = "#e8e4d8"; c.beginPath(); c.ellipse(0, -8, 7, 5, 0, 0, TAU); c.fill(); dot(c, 0, -10, 2.5, "#1b1e24"); dot(c, -5, -17, 2, "#ffd23f"); dot(c, 5, -17, 2, "#ffd23f"); c.restore(); }
      c.save(); c.translate(this.bxp, this.y); c.fillStyle = "#c98a4b"; c.fillRect(-26, -10, 52, 34); c.strokeStyle = "#8a5a33"; c.lineWidth = 2; for (i = -20; i < 26; i += 10) { c.beginPath(); c.moveTo(i, -10); c.lineTo(i, 24); c.stroke(); } c.restore();
      c.globalAlpha = this.fadeA(); dot(c, this.bxp, this.y - 24, 16, "#ffb3c6"); dot(c, this.bxp - 12, this.y - 22, 6, "#ff8fab"); dot(c, this.bxp - 4, this.y - 30, 2.5, "#1b1e24"); c.fillStyle = "#ffb3c6"; c.beginPath(); c.moveTo(this.bxp + 4, this.y - 38); c.lineTo(this.bxp + 10, this.y - 48); c.lineTo(this.bxp + 12, this.y - 36); c.fill(); c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.beginPath(); c.arc(this.bxp - 22, this.y - 14, 16, -1.2, 1.2); c.stroke(); c.globalAlpha = 1;
      var lo = null; for (i = 0; i < this.ws.length; i++) if (!this.ws[i].pop && (!lo || this.ws[i].y > lo.y)) lo = this.ws[i]; if (lo) { if (lo.y - 40 < this.y - 30) this.ghostHold(this.cx, H - this.pb - 20, now); }
    }
  }), "forest", ["Mantené: sube. Soltá: baja", "La flecha pincha los globos", "Perdés si un lobo llega abajo"]);
