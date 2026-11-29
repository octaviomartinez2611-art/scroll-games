  /* ---------- 150 juegos nuevos, tanda B ---------- */
  function seaBg(c, W, H, off, col) { col = col || "#3fa7d6"; c.fillStyle = col; c.fillRect(0, 0, W, H); var tt = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000, i;
    c.fillStyle = "rgba(0,30,70,0.1)"; for (i = 0; i < 6; i++) { var py = ((hsh(i) * (H + 300) + off * 0.6) % (H + 300)) - 150; c.beginPath(); c.ellipse(hsh(i * 3) * W, py, 120 + hsh(i) * 90, 50 + hsh(i * 2) * 40, hsh(i * 5), 0, TAU); c.fill(); }
    c.strokeStyle = "rgba(255,255,255,0.28)"; c.lineWidth = 2; c.lineCap = "round"; for (i = 0; i < 26; i++) { var x = hsh(i * 1.7) * W, y = ((hsh(i * 2.9) * (H + 60) + off) % (H + 60)) - 30, w = 10 + hsh(i) * 18, ph = Math.sin(tt * 2 + i) * 3; c.beginPath(); c.moveTo(x - w, y + ph); c.quadraticCurveTo(x, y - 5 + ph, x + w, y + ph); c.stroke(); }
    c.fillStyle = "rgba(255,255,255,0.7)"; for (i = 0; i < 12; i++) { var sx = hsh(i * 4.3) * W, sy = ((hsh(i * 6.1) * (H + 40) + off) % (H + 40)) - 20, a = Math.max(0, Math.sin(tt * 3 + i * 1.7)); if (a > 0.6) { c.globalAlpha = (a - 0.6) * 2.5; c.fillRect(sx - 3, sy, 7, 1.5); c.fillRect(sx, sy - 3, 1.5, 7); } } c.globalAlpha = 1; }
  function basket(c, x, y, r, a) { c.save(); c.translate(x, y); c.rotate(a || 0); dot(c, 0, 0, r, "#ff8a2a"); c.strokeStyle = "#3a1f0e"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.moveTo(-r, 0); c.lineTo(r, 0); c.moveTo(0, -r); c.lineTo(0, r); c.stroke(); c.beginPath(); c.arc(-r * 1.3, 0, r, -0.9, 0.9); c.stroke(); c.beginPath(); c.arc(r * 1.3, 0, r, Math.PI - 0.9, Math.PI + 0.9); c.stroke(); c.restore(); }

  /* B1. Lancha: mantené para doblar a la izquierda, soltá para doblar a la derecha; pasá entre las boyas */
  RG("lancha", "Lancha", "Mantené apretado para doblar a la izquierda y soltá para doblar a la derecha. Pasá entre las boyas.", "#3fa7d6", G("Lancha", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = this.cx - 25; this.a = 0; this.py = this.H * 0.7; this.off = 0; this.gt = []; this.ny = 200; this.wk = []; this.lp = synLoop("engine"); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), v = 210 * k, i; this.a += (this.holding ? -2.4 : 2.4) * dt; this.a = clamp(this.a, -1.0, 1.0); this.x += Math.sin(this.a) * v * dt; this.off += Math.cos(this.a) * v * dt; this.lp.set(0.05, 1.4 + Math.abs(this.a) * 0.3);
      if (Math.random() < dt * 20) this.wk.push({ x: this.x, wy: this.off, t: 0 }); for (i = this.wk.length - 1; i >= 0; i--) { this.wk[i].t += dt; if (this.wk[i].t > 1) this.wk.splice(i, 1); }
      if ((this.x < 20 || this.x > this.W - 70) && this.invuln <= 0) { syn("splash", 0.5, 0.8); this.hurt(); if (this.state !== "play") return; this.x = this.cx - 25; this.a = 0; }
      while (this.ny < this.off + this.H) { var gw = Math.max(110, 170 - this.t), gx = rnd(40 + gw / 2, this.W - 90 - gw / 2); this.gt.push({ wy: this.ny, x: gx, w: gw }); this.ny += rnd(210, 260); }
      for (i = this.gt.length - 1; i >= 0; i--) { var g = this.gt[i], sy = this.py - (g.wy - this.off); if (!g.ok && sy > this.py) { g.ok = 1; if (Math.abs(this.x - g.x) < g.w / 2) { smp("bell", 0.25, 1.6); this.good(1, g.x, this.py - 30, Math.abs(this.x - g.x) < 12); } else { syn("splash", 0.4); this.hurt(); if (this.state !== "play") return; } } if (sy > this.H + 40) this.gt.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; seaBg(c, W, H, this.off, "#2f95c9");
      for (i = 0; i < this.wk.length; i++) { var w = this.wk[i], sy = this.py - (w.wy - this.off) + 30; c.fillStyle = "rgba(255,255,255," + (0.6 * (1 - w.t)) + ")"; c.beginPath(); c.arc(w.x, sy, 4 + w.t * 14, 0, TAU); c.fill(); }
      for (i = 0; i < this.gt.length; i++) { var g = this.gt[i], gy = this.py - (g.wy - this.off), bob = Math.sin(now / 300 + i) * 2; for (var s = -1; s <= 1; s += 2) { var bx = g.x + s * g.w / 2; dot(c, bx, gy + bob, 13, s < 0 ? "#ff4d6d" : "#3ddc84"); c.fillStyle = "#ffffff"; c.fillRect(bx - 13, gy + bob - 3, 26, 5); c.fillStyle = "#3a3a46"; c.fillRect(bx - 2, gy + bob - 26, 4, 14); } }
      c.save(); c.translate(this.x, this.py); c.rotate(this.a); c.globalAlpha = this.fadeA(); c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(0, -32); c.quadraticCurveTo(18, -10, 15, 26); c.lineTo(-15, 26); c.quadraticCurveTo(-18, -10, 0, -32); c.fill(); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(0, -24); c.quadraticCurveTo(10, -8, 9, 4); c.lineTo(-9, 4); c.quadraticCurveTo(-10, -8, 0, -24); c.fill(); c.fillStyle = "#4dc3ff"; c.fillRect(-8, 6, 16, 8); c.fillStyle = "#3a3a46"; c.fillRect(-5, 24, 10, 6); c.restore(); c.globalAlpha = 1;
      this.ghostHold(this.cx, this.py + 80, now);
    }
  }), "sea", ["Mantené: izquierda. Soltá: derecha", "Pasá entre las boyas", "Perdés si pasás por afuera"]);

  /* B2. Derrape: el auto va derecho; mantené para derrapar alrededor del poste y doblar */
  RG("derrape", "Derrape", "El auto va derecho: mantené apretado para derrapar alrededor del poste y doblar. Quedate en la pista.", "#ffd23f", G("Derrape", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = this.cx - 25; this.y = this.H - this.pb - 120; this.a = -Math.PI / 2; this.v = 230; this.cam = 0; this.pp = []; var px = this.cx - 25, py = this.y - 200, d = 1; for (var i = 0; i < 30; i++) { this.pp.push({ x: px, y: py, d: d }); py -= rnd(170, 230); px = clamp(px + d * rnd(60, 120), 70, this.W - 120); d = -d; } this.pv = null; this.sk = []; this.idx = 0; this.lp = synLoop("engine"); },
    step: function (dt) {
      var i; this.v = 230 * (1 + Math.min(0.6, this.t * 0.008)); this.lp.set(0.05, 1.6);
      if (this.holding && !this.pv) { var best = null, bd = 1e9; for (i = this.idx; i < Math.min(this.pp.length, this.idx + 3); i++) { var p = this.pp[i], d = Math.hypot(p.x - this.x, p.y - this.y); if (d < bd) { bd = d; best = p; } } if (best && bd < 220) { this.pv = { p: best, r: bd, s: ((this.x - best.x) * Math.sin(this.a) - (this.y - best.y) * Math.cos(this.a)) > 0 ? -1 : 1 }; syn("sizzle", 0.4); } }
      if (!this.holding && this.pv) { var pi = this.pp.indexOf(this.pv.p); if (pi >= this.idx) { this.idx = pi + 1; this.add(1); } this.pv = null; }
      if (this.pv) { var P2 = this.pv.p, ang = Math.atan2(this.y - P2.y, this.x - P2.x); ang += this.pv.s * this.v / this.pv.r * dt; this.x = P2.x + Math.cos(ang) * this.pv.r; this.y = P2.y + Math.sin(ang) * this.pv.r; this.a = ang + this.pv.s * Math.PI / 2; if (Math.random() < dt * 30) this.sk.push({ x: this.x, y: this.y, t: 0 }); }
      else { this.x += Math.cos(this.a) * this.v * dt; this.y += Math.sin(this.a) * this.v * dt; }
      for (i = this.sk.length - 1; i >= 0; i--) { this.sk[i].t += dt; if (this.sk[i].t > 2) this.sk.splice(i, 1); }
      var want = this.y - (this.H - this.pb - 180); if (want < this.cam) this.cam += (want - this.cam) * Math.min(1, dt * 4);
      var sy = this.y - this.cam; if ((this.x < 10 || this.x > this.W - 60 || sy > this.H + 30 || sy < -30) && this.invuln <= 0) { syn("crack", 0.5, 0.6); smp("metal", 0.5); this.hurt(); if (this.state !== "play") return; var np = this.pp[this.idx]; this.x = np.x; this.y = np.y + 160; this.a = -Math.PI / 2; this.pv = null; this.cam = this.y - (this.H - this.pb - 180); }
      while (this.pp.length < this.idx + 12) { var lp = this.pp[this.pp.length - 1]; this.pp.push({ x: clamp(lp.x - lp.d * rnd(60, 120), 70, this.W - 120), y: lp.y - rnd(170, 230), d: -lp.d }); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#5d6570"; c.fillRect(0, 0, W, H); rtile(c, "rc_grass", 0, 0, 14, H, 64, -this.cam); rtile(c, "rc_grass", W - 64, 0, 64, H, 64, -this.cam);
      c.fillStyle = "rgba(255,255,255,0.1)"; for (var y = (-this.cam % 60) - 60; y < H; y += 60) c.fillRect(W / 2 - 30, y, 4, 30);
      c.save(); c.translate(0, -this.cam);
      for (i = 0; i < this.sk.length; i++) { c.fillStyle = "rgba(20,20,20," + (0.35 * (1 - this.sk[i].t / 2)) + ")"; c.fillRect(this.sk[i].x - 3, this.sk[i].y - 3, 6, 6); }
      for (i = Math.max(0, this.idx - 2); i < Math.min(this.pp.length, this.idx + 8); i++) { var p = this.pp[i]; art(c, "rc_tires_red", p.x, p.y, 40); if (i === this.idx) { c.strokeStyle = "rgba(255,210,63,0.6)"; c.lineWidth = 3; c.setLineDash([5, 6]); c.beginPath(); c.arc(p.x, p.y, 34, 0, TAU); c.stroke(); c.setLineDash([]); } }
      if (this.pv) { c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.pv.p.x, this.pv.p.y); c.lineTo(this.x, this.y); c.stroke(); }
      c.globalAlpha = this.fadeA(); art(c, "rc_car_yellow_1", this.x, this.y, 50, null, this.a + Math.PI / 2 + (this.pv ? this.pv.s * 0.4 : 0)); c.globalAlpha = 1; c.restore();
      this.ghostHold(this.cx, H - this.pb - 40, now);
    }
  }), "road", ["Mantené apretado", "Derrapá alrededor del poste", "Perdés si te salís"]);

  /* B3. Canoa: tocá a la izquierda o a la derecha para remar de ese lado; esquivá las piedras */
  RG("canoa", "Canoa", "Tocá a la izquierda o a la derecha para remar de ese lado. Esquivá las piedras del río.", "#3ddc84", G("Canoa", { jz: true, real: true,
    init: function () { this.x = this.cx - 25; this.vx = 0; this.py = this.H * 0.7; this.off = 0; this.rk = []; this.ny = 300; this.pd = 0; this.ps = 1; this.lg = []; },
    act: function (x) { var s = x < this.x ? -1 : 1; this.vx += -s * 120; this.ps = s; this.pd = 0.25; syn("splash", 0.25, 1.6); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), v = 150 * k, i; this.off += v * dt; this.x += this.vx * dt; this.vx *= Math.pow(0.25, dt); if (this.pd > 0) this.pd -= dt;
      var bw = 50; if ((this.x < bw + 10 || this.x > this.W - 60 - bw) && this.invuln <= 0) { syn("thud", 0.5); this.hurt(); if (this.state !== "play") return; this.x = this.cx - 25; this.vx = 0; }
      while (this.ny < this.off + this.H + 100) { this.rk.push({ wy: this.ny, x: rnd(bw + 30, this.W - 90 - bw), r: rnd(20, 30), k: Math.random() < 0.5 ? "fs_rock" : "fs_rock2" }); if (Math.random() < 0.4) this.lg.push({ wy: this.ny + 120, x: rnd(bw + 30, this.W - 90 - bw) }); this.ny += rnd(140, 200) / Math.sqrt(k); }
      for (i = this.rk.length - 1; i >= 0; i--) { var r = this.rk[i], sy = this.py - (r.wy - this.off); if (!r.hit && Math.hypot(r.x - this.x, sy - this.py) < r.r + 16 && this.invuln <= 0) { r.hit = 1; syn("thud", 0.6, 0.8); smp("wood", 0.4, 0.6); this.hurt(); if (this.state !== "play") return; } if (!r.ok && sy > this.py + 30) { r.ok = 1; if (!r.hit) this.add(1); } if (sy > this.H + 50) this.rk.splice(i, 1); }
      for (i = this.lg.length - 1; i >= 0; i--) { var l = this.lg[i], ly = this.py - (l.wy - this.off); if (Math.hypot(l.x - this.x, ly - this.py) < 34) { this.lg.splice(i, 1); smp("select", 0.35, 1.3); this.good(1, l.x, ly - 20, false); } else if (ly > this.H + 40) this.lg.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, bw = 50; seaBg(c, W, H, this.off * 1.2, "#3b9fd1"); rtile(c, "rc_grass", 0, 0, bw, H, 64, this.off); rtile(c, "rc_grass", W - 60 - bw, 0, bw + 60, H, 64, this.off);
      c.fillStyle = "#e9d9a8"; c.fillRect(bw, 0, 8, H); c.fillRect(W - 60 - bw - 8, 0, 8, H);
      for (i = 0; i < 6; i++) { var ty = ((i * 160 + this.off) % (H + 100)) - 50; art(c, "rc_tree_small", 26, ty, 44); art(c, "rc_tree_large", W - 60 - bw / 2 + 10, ty + 60, 56); }
      for (i = 0; i < this.rk.length; i++) { var r = this.rk[i], sy = this.py - (r.wy - this.off); c.fillStyle = "rgba(255,255,255,0.5)"; c.beginPath(); c.ellipse(r.x, sy + 4, r.r * 1.3, r.r * 0.6, 0, 0, TAU); c.fill(); art(c, r.k, r.x, sy, r.r * 2.4); }
      for (i = 0; i < this.lg.length; i++) art(c, "pr_star", this.lg[i].x, this.py - (this.lg[i].wy - this.off), 30, null, Math.sin(now / 200) * 0.3);
      c.save(); c.translate(this.x, this.py); c.rotate(this.vx * 0.002); c.globalAlpha = this.fadeA(); c.fillStyle = "#b5693a"; c.beginPath(); c.ellipse(0, 0, 13, 36, 0, 0, TAU); c.fill(); c.fillStyle = "#8a4b26"; c.beginPath(); c.ellipse(0, 0, 8, 28, 0, 0, TAU); c.fill(); art(c, "an_bear", 0, 0, 32);
      var pa = this.pd > 0 ? this.ps * (0.4 + this.pd * 3) : 0.3 * this.ps; c.rotate(pa); c.fillStyle = "#c98a4b"; c.fillRect(-34, -2, 68, 4); c.fillStyle = "#ffd23f"; c.fillRect(this.ps > 0 ? 24 : -34, -6, 10, 12); c.restore(); c.globalAlpha = 1;
      this.ghost(this.x + 80, this.py + 30, now);
    }
  }), "sea", ["Tocá a un lado", "Remá y esquivá las piedras", "Perdés si chocás"]);

  /* B4. Bandeja: arrastrá para inclinar la bandeja; que la pelota no se caiga y junte estrellas */
  RG("bandeja", "Bandeja", "Arrastrá de costado para inclinar la bandeja: que la pelota no se caiga y junte las estrellas.", "#ff5fd2", G("Bandeja", { jz: true, real: true, ctl: "drag",
    init: function () { this.tx5 = this.cx - 25; this.ty5 = this.H * 0.62; this.L = 260; this.ang = 0; this.ta = 0; this.bp = 0; this.bv = 0; this.stp = rnd(-100, 100); this.fall = null; },
    drag: function (x) { this.ta = clamp((x - this.tx5) / 140, -1, 1) * 0.5; },
    step: function (dt) {
      this.ang += (this.ta - this.ang) * Math.min(1, dt * 8); var g = 900 * (1 + Math.min(0.6, this.t * 0.01)); if (this.fall) { this.fall.vy += 1200 * dt; this.fall.x += this.fall.vx * dt; this.fall.y += this.fall.vy * dt; if (this.fall.y > this.H + 40) { this.fall = null; this.bp = 0; this.bv = 0; } return; }
      this.bv += Math.sin(this.ang) * g * dt + Math.sin(this.t * 1.7) * 60 * dt * Math.min(1, this.t * 0.05); this.bv *= Math.pow(0.7, dt); this.bp += this.bv * dt; this.rot = (this.rot || 0) + this.bv * dt / 16;
      if (Math.abs(this.bp) > this.L / 2) { var x = this.tx5 + Math.cos(this.ang) * this.bp, y = this.ty5 + Math.sin(this.ang) * this.bp - 18; this.fall = { x: x, y: y, vx: this.bv * Math.cos(this.ang), vy: 0 }; syn("whoosh", 0.4, 0.7); this.hurt(); return; }
      if (Math.abs(this.bp - this.stp) < 18) { smp("star", 0.4, 1.2); this.good(1, this.tx5 + this.stp, this.ty5 - 60, false); var n; do { n = rnd(-this.L / 2 + 20, this.L / 2 - 20); } while (Math.abs(n - this.bp) < 70); this.stp = n; }
      if (Math.abs(this.bv) > 30 && Math.random() < dt * 4) syn("thud", 0.05, 2);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; var i; SC(c, W, H, now / 1000, "circus", { gy: H - this.pb - 50, pt: this.pt }); c.fillStyle = "rgba(0,0,0,0.2)"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#8a5a33"; c.fillRect(0, H - this.pb - 60, W, H);
      art(c, "tn_f_hold", this.tx5, this.ty5 + 60, 90);
      c.save(); c.translate(this.tx5, this.ty5); c.rotate(this.ang); c.fillStyle = "#d9dee6"; c.fillRect(-this.L / 2, -4, this.L, 10); c.fillStyle = "#aab3bf"; c.fillRect(-this.L / 2, 6, this.L, 4); c.fillRect(-this.L / 2 - 4, -12, 6, 22); c.fillRect(this.L / 2 - 2, -12, 6, 22);
      art(c, "pr_star", this.stp, -24, 32, null, Math.sin(now / 200) * 0.3);
      if (!this.fall) basket(c, this.bp, -18, 16, this.rot); c.restore();
      if (this.fall) basket(c, this.fall.x, this.fall.y, 16, 0);
      this.ghostDrag(this.ty5 + 130, now);
    }
  }), "circus", ["Arrastrá de costado", "Inclinala y juntá estrellas", "Perdés si se cae la pelota"]);

  /* B5. Pluma: arrastrá el ventilador debajo de la pluma para que no toque el piso */
  RG("pluma", "Pluma", "Arrastrá el ventilador debajo de la pluma para soplarla: que no toque el piso.", "#ffd23f", G("Pluma", { jz: true, real: true, ctl: "drag",
    init: function () { this.fx3 = this.cx - 25; this.fy3 = this.H - this.pb - 70; this.px = this.cx - 25; this.py = this.pt + 120; this.vx = 0; this.vy = 0; this.a = 0; this.lp = synLoop("wind"); this.it = null; this.sp = 2; },
    drag: function (x) { this.fx3 = clamp(x, 40, this.W - 90); },
    step: function (dt) {
      var k = 1 + Math.min(0.8, this.t * 0.01), d = this.px - this.fx3, under = Math.abs(d) < 46 && this.py < this.fy3;
      this.vy += 160 * k * dt; if (under) { var s = clamp(1 - (this.fy3 - this.py) / 520, 0.25, 1); this.vy -= 520 * s * dt; this.vx += -d * 0.8 * dt; } this.vx += Math.sin(this.t * 0.9) * 50 * dt; this.vx *= Math.pow(0.6, dt); this.vy = clamp(this.vy, -200, 120);
      this.px += this.vx * dt + Math.sin(this.t * 3) * 20 * dt; this.py += this.vy * dt; this.a = Math.sin(this.t * 2.5) * 0.5 + this.vx * 0.004; this.lp.set(under ? 0.1 : 0.04, under ? 1.5 : 1);
      if (this.px < 20) { this.px = 20; this.vx = Math.abs(this.vx); } if (this.px > this.W - 70) { this.px = this.W - 70; this.vx = -Math.abs(this.vx); } if (this.py < this.pt + 30) { this.py = this.pt + 30; this.vy = 20; }
      if (this.py > this.fy3 + 10) { syn("thud", 0.3, 1.5); this.hurt(); if (this.state !== "play") return; this.px = this.fx3; this.py = this.pt + 120; this.vy = 0; }
      this.sp -= dt; if (!this.it && this.sp <= 0) this.it = { x: rnd(40, this.W - 100), y: rnd(this.pt + 60, this.H * 0.5) }; if (this.it && Math.hypot(this.it.x - this.px, this.it.y - this.py) < 36) { smp("star", 0.4, 1.3); this.good(1, this.it.x, this.it.y - 20, false); this.it = null; this.sp = rnd(0.5, 1.5); }
      this.tk = (this.tk || 0) + dt; if (this.tk > 3) { this.tk = 0; this.add(1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rbg(c, "bg_colorfall", W, H, 0, "#f7c98b"); c.fillStyle = "#b5693a"; c.fillRect(0, this.fy3 + 30, W, H); for (var x = 0; x < W; x += 70) art(c, "pr_fence", x + 35, this.fy3 + 4, 70);
      if (this.it) art(c, "pr_star", this.it.x, this.it.y, 32, null, Math.sin(now / 200) * 0.3);
      c.fillStyle = "rgba(255,255,255,0.25)"; for (var q = 0; q < 4; q++) { var yy = this.fy3 - 20 - ((now / 4 + q * 60) % 240); c.fillRect(this.fx3 - 30 + q * 18, yy, 3, 20); }
      c.save(); c.translate(this.px, this.py); c.rotate(this.a); c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(14, -6, 2, 30); c.quadraticCurveTo(-14, -6, 0, -30); c.fill(); c.strokeStyle = "#c9ccd4"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -24); c.lineTo(1, 34); c.stroke(); c.restore();
      var x0 = this.fx3, y0 = this.fy3; c.fillStyle = "#5d6570"; c.fillRect(x0 - 4, y0, 8, 30); c.fillRect(x0 - 22, y0 + 26, 44, 8); dot(c, x0, y0, 26, "#aab3bf"); c.save(); c.translate(x0, y0); c.rotate(now / 40); c.fillStyle = "#4dc3ff"; for (var b = 0; b < 3; b++) { c.rotate(TAU / 3); c.beginPath(); c.ellipse(0, -12, 7, 12, 0, 0, TAU); c.fill(); } c.restore(); dot(c, x0, y0, 5, "#3a3a46");
      this.ghostDrag(this.fy3 + 50, now);
    }
  }), "farm", ["Arrastrá el ventilador", "Soplá la pluma", "Perdés si toca el piso"]);

  /* B6. Aro volador: la pelota avanza sola; tocá para picarla y pasala por los aros */
  RG("arovolador", "Aro volador", "La pelota avanza sola: tocá para picarla y pasala por adentro de los aros.", "#ff9f1c", G("AroVolador", { jz: true, real: true,
    init: function () { this.x = this.W * 0.28; this.y = this.cy; this.vy = 0; this.off = 0; this.hp = []; this.nx = this.W + 60; this.rot = 0; },
    act: function () { this.vy = -470; smp("plate", 0.25, 0.6); syn("thud", 0.25, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(0.6, this.t * 0.007), v = 170 * k, i; this.off += v * dt; this.vy += 1250 * dt; this.y += this.vy * dt; this.rot += dt * 4;
      var top = this.pt + 30, bot = this.H - this.pb - 60; if (this.y > bot - 16) { this.y = bot - 16; this.vy = -420; syn("thud", 0.3, 1.2); } if (this.y < top) { this.y = top; this.vy = 60; }
      while (this.nx - this.off < this.W + 100) { this.hp.push({ wx: this.nx, y: rnd(top + 70, bot - 90) }); this.nx += rnd(230, 290); }
      for (i = this.hp.length - 1; i >= 0; i--) { var h = this.hp[i], sx = h.wx - this.off; if (!h.done && sx < this.x) { h.done = 1; if (Math.abs(this.y - h.y) < 30) { syn("cheer", 0.25); smp("confirm", 0.3, 1.2); this.good(Math.abs(this.y - h.y) < 10 ? 2 : 1, sx, h.y - 40, Math.abs(this.y - h.y) < 10); } else { smp("error", 0.35); this.hurt(); if (this.state !== "play") return; } } if (sx < -80) this.hp.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#e8b77e"; c.fillRect(0, 0, W, H); c.fillStyle = "#d9a066"; for (var x = -(this.off * 0.5 % 80); x < W; x += 80) c.fillRect(x, 0, 40, H);
      c.fillStyle = "#3a3a46"; c.fillRect(0, 0, W, this.pt + 20); var gy = H - this.pb - 60; c.fillStyle = "#c98a4b"; c.fillRect(0, gy, W, H); c.fillStyle = "#ffffff"; c.fillRect(0, gy, W, 4);
      for (i = 0; i < this.hp.length; i++) { var h = this.hp[i], sx = h.wx - this.off; c.fillStyle = "#ffffff"; c.fillRect(sx + 34, h.y - 70, 8, 70); c.fillRect(sx + 30, h.y - 74, 16, 6);
        c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 1.5; for (var q = 0; q < 5; q++) { c.beginPath(); c.moveTo(sx - 30 + q * 15, h.y); c.lineTo(sx - 22 + q * 11, h.y + 34); c.stroke(); } c.strokeStyle = "#ff4d6d"; c.lineWidth = 5; c.beginPath(); c.ellipse(sx, h.y, 32, 8, 0, Math.PI, TAU); c.stroke(); }
      basket(c, this.x, this.y, 16, this.rot);
      for (i = 0; i < this.hp.length; i++) { var h2 = this.hp[i], s2 = h2.wx - this.off; c.strokeStyle = "#ff4d6d"; c.lineWidth = 5; c.beginPath(); c.ellipse(s2, h2.y, 32, 8, 0, 0, Math.PI); c.stroke(); }
      this.ghost(this.x + 60, this.y + 60, now);
    }
  }), "court", ["Tocá para picar", "Pasala por los aros", "Perdés si no entra"]);

  /* B7. Escudo: el globo sube solo; arrastrá el escudo para apartar lo que cae */
  RG("escudo", "Escudo", "El globo sube solo: arrastrá el escudo para empujar las cajas y piedras que caen.", "#ff4d6d", G("Escudo", { jz: true, real: true, ctl: "drag",
    init: function () { var M = Matter; this.eng = M.Engine.create(); this.eng.gravity.y = 0.6; this.sx = this.cx - 25; this.bx = this.cx - 25; this.by = this.H - this.pb - 110; this.sh = M.Bodies.circle(this.sx, this.by - 120, 30, { isStatic: true }); M.Composite.add(this.eng.world, this.sh); this.ob = []; this.sp = 1; this.off = 0; },
    drag: function (x) { this.sx = clamp(x, 30, this.W - 80); },
    step: function (dt) {
      var M = Matter, i, k = 1 + Math.min(1, this.t * 0.012); this.off += 60 * dt; var cur = this.sh.position.x, nx = cur + clamp(this.sx - cur, -900 * dt, 900 * dt); M.Body.setVelocity(this.sh, { x: (nx - cur), y: 0 }); M.Body.setPosition(this.sh, { x: nx, y: this.by - 120 });
      var n = Math.max(1, Math.round(dt * 60)); for (var q = 0; q < n; q++) M.Engine.update(this.eng, 1000 / 60);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.2) / k; var w = rnd(30, 50), K = ["ph_wood_box", "ph_stone_box", "ph_glass_beam"], kk = K[Math.floor(Math.random() * 3)]; var b = M.Bodies.rectangle(rnd(40, this.W - 90), this.pt - 30, w, kk === "ph_glass_beam" ? w * 0.5 : w, { frictionAir: 0.02, restitution: 0.3 }); b.k = kk; b.w = w; b.h = kk === "ph_glass_beam" ? w * 0.5 : w; M.Composite.add(this.eng.world, b); this.ob.push(b); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], p = o.position; if (!o.hit && Math.abs(p.x - this.bx) < 34 + o.w / 2 && Math.abs(p.y - this.by) < 46 + o.h / 2 && this.invuln <= 0) { o.hit = 1; syn("crack", 0.6, 0.8); smp("pop", 0.5, 0.6); this.burst(this.bx, this.by, "#ff4d6d", 12); this.hurt(); if (this.state !== "play") return; }
        if (!o.tch && M.Collision.collides(o, this.sh)) { o.tch = 1; syn("thud", 0.3, 1.3); }
        if (p.y > this.H + 60 || p.x < -80 || p.x > this.W + 80) { M.Composite.remove(this.eng.world, o); this.ob.splice(i, 1); if (!o.hit) this.add(1); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_empty", W, H, 0, "#cfeaf7"); rbg(c, "bge_cloudLayer1", W, H, this.off * 0.3); c.save(); c.translate(0, (this.off * 0.6) % 200); rbg(c, "bge_cloudLayerB1", W, H * 0.6, 0); c.restore();
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i]; c.save(); c.translate(o.position.x, o.position.y); c.rotate(o.angle); art(c, o.k, 0, 0, o.w + 2, o.h + 2); c.restore(); }
      c.strokeStyle = "#ffffff"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.bx, this.by + 36); c.quadraticCurveTo(this.bx + 6, this.by + 60, this.bx, this.by + 80); c.stroke(); c.globalAlpha = this.fadeA(); dot(c, this.bx, this.by, 36, "#ff4d6d"); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(this.bx - 6, this.by + 34); c.lineTo(this.bx + 6, this.by + 34); c.lineTo(this.bx, this.by + 42); c.fill(); dot(c, this.bx - 12, this.by - 12, 8, "rgba(255,255,255,0.5)"); c.globalAlpha = 1;
      var sp = this.sh.position; dot(c, sp.x, sp.y, 30, "#5d6570"); dot(c, sp.x, sp.y, 24, "#aab3bf"); dot(c, sp.x, sp.y, 9, "#5d6570");
      this.ghostDrag(this.by + 90, now);
    }
  }), "sky", ["Arrastrá el escudo", "Empujá lo que cae", "Perdés si le pega al globo"]);

  /* B8. Botella: la botella gira en el aire; tocá cuando está derecha para que caiga parada */
  RG("botella", "Botella", "La botella gira en el aire: tocá cuando está derecha para que caiga parada en la mesa.", "#3ddc84", G("Botella", { jz: true, real: true, noRamp: true,
    init: function () { this.ty6 = this.H * 0.62; this.bx = this.cx - 25; this.toss(); this.lvl = 0; },
    toss: function () { this.by = this.ty6 - 50; this.vy = -rnd(700, 800); this.a = 0; this.av = (7 + this.lvl * 0.4) * (Math.random() < 0.5 ? -1 : 1); this.st8 = "air"; this.tm = 0; syn("whoosh", 0.3, 1.2); },
    act: function () { if (this.st8 !== "air" || this.vy < -200) return; var a = ((this.a % TAU) + TAU) % TAU, d = Math.min(a, TAU - a); this.st8 = d < 0.42 ? "ok" : "bad"; this.tm = 0; this.land = this.by; },
    step: function (dt) {
      this.tm += dt;
      if (this.st8 === "air") { this.vy += 1100 * dt; this.by += this.vy * dt; this.a += this.av * dt; if (this.by > this.ty6 - 50 && this.vy > 0) { this.st8 = "bad"; this.tm = 0; } return; }
      if (this.st8 === "ok") { this.by += (this.ty6 - 50 - this.by) * Math.min(1, dt * 18); this.a += (Math.round(this.a / TAU) * TAU - this.a) * Math.min(1, dt * 20); if (this.tm > 0.06 && !this.sc) { this.sc = 1; smp("glass", 0.5, 1.3); syn("ding", 0.3); var aa = ((this.a % TAU) + TAU) % TAU; this.good(1, this.bx, this.ty6 - 140, false); this.lvl++; } if (this.tm > 0.7) { this.sc = 0; this.toss(); } return; }
      if (this.st8 === "bad") { if (!this.sc) { this.sc = 1; syn("thud", 0.4); smp("glass", 0.4, 0.7); this.hurt(); if (this.state !== "play") return; } this.by = Math.min(this.ty6 - 20, this.by + 600 * dt); this.a += (Math.PI / 2 * Math.sign(this.av) - (this.a % TAU)) * Math.min(1, dt * 4); if (this.tm > 0.8) { this.sc = 0; this.toss(); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; SC(c, W, H, now / 1000, "room", { gy: H * 0.62, pt: this.pt, win: false, ground: false });
      c.fillStyle = "#ffffff"; c.fillRect(30, this.pt + 60, 90, 70); c.fillStyle = "#9fd6f5"; c.fillRect(36, this.pt + 66, 37, 58); c.fillRect(77, this.pt + 66, 37, 58);
      c.fillStyle = "#8a4b26"; c.fillRect(0, this.ty6, W, 20); c.fillStyle = "#6b3a1d"; c.fillRect(0, this.ty6 + 20, W, H);
      art(c, "fd_cup", 50, this.ty6 - 24, 44); art(c, "fd_bottleKetchup", W - 110, this.ty6 - 34, 32);
      c.save(); c.translate(this.bx, this.by); c.rotate(this.a); art(c, "fd_sodaBottle", 0, 0, 40, 100); c.restore();
      if (this.st8 === "air" && this.vy > -200) this.ghost(this.cx, this.ty6 + 80, now);
    }
  }), "kitchen", ["Tocá cuando está derecha", "Que caiga parada", "Perdés si cae acostada"]);

  /* B9. Pozo: la bola está en un piso que se mueve; tocá cuando el hueco pasa por debajo para bajar */
  RG("pozo", "Pozo de la mina", "Tocá cuando el hueco del piso pasa por debajo de la bola para bajar al piso siguiente.", "#c98a4b", G("Pozo", { jz: true, real: true,
    init: function () { this.bx = this.cx - 25; this.fh = 120; this.fl = []; for (var i = 0; i < 12; i++) this.mk(i); this.cur = 0; this.cam = 0; this.dr = 0; },
    mk: function (i) { var k = 1 + Math.min(1.2, i * 0.04); this.fl[i] = { gx: rnd(60, this.W - 110), gw: Math.max(54, 80 - i * 0.8), v: rnd(90, 140) * k * (Math.random() < 0.5 ? -1 : 1) }; },
    act: function () { if (this.dr > 0) return; var f = this.fl[this.cur]; if (Math.abs(f.gx - this.bx) < f.gw / 2 - 10) { this.dr = 0.3; syn("whoosh", 0.3, 0.9); } else { syn("thud", 0.4, 1.4); smp("error", 0.3); this.hurt(); } },
    step: function (dt) {
      var i; for (i = Math.max(0, this.cur - 1); i < this.cur + 6; i++) { var f = this.fl[i]; if (!f) continue; f.gx += f.v * dt; if (f.gx < 50 + f.gw / 2 || f.gx > this.W - 60 - f.gw / 2) f.v = -f.v; }
      if (this.dr > 0) { this.dr -= dt; if (this.dr <= 0) { this.cur++; if (!this.fl[this.cur + 8]) this.mk(this.cur + 8); syn("thud", 0.5, 0.9); smp("tin", 0.3, 1.2); this.add(1); } }
      var want = this.cur + (this.dr > 0 ? 1 - this.dr / 0.3 : 0); this.cam += (want - this.cam) * Math.min(1, dt * 10);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, top = this.pt + 170; SC(c, W, H, now / 1000, "cave", {}); rtile(c, "pr_brickBrown", 0, 0, 30, H, 30, -this.cam * this.fh); rtile(c, "pr_brickBrown", W - 80, 0, 80, H, 30, -this.cam * this.fh);
      for (i = Math.max(0, Math.floor(this.cam) - 1); i < this.cam + 7; i++) { var f = this.fl[i]; if (!f) continue; var y = top + (i - this.cam) * this.fh + 26, l = f.gx - f.gw / 2, r = f.gx + f.gw / 2; if (l > 30) brick(c, "ph_wood_plank", (30 + l) / 2, y, l - 30, 20); if (r < W - 80) brick(c, "ph_wood_plank", (r + W - 80) / 2, y, W - 80 - r, 20);
        c.fillStyle = "rgba(255,210,63,0.15)"; c.beginPath(); c.moveTo(60 + (i % 3) * 90, y - 90); c.lineTo(40 + (i % 3) * 90, y - 10); c.lineTo(80 + (i % 3) * 90, y - 10); c.fill(); dot(c, 60 + (i % 3) * 90, y - 92, 6, "#ffd23f"); }
      var by = top + ((this.dr > 0 ? this.cur + (1 - this.dr / 0.3) : this.cur) - this.cam) * this.fh; c.globalAlpha = this.fadeA(); dot(c, this.bx, by, 14, "#5d6570"); dot(c, this.bx - 4, by - 4, 5, "#9aa3ad"); c.globalAlpha = 1;
      art(c, "pr_gemRed", this.bx, by, 14);
      this.ghost(this.bx, by + 70, now);
    }
  }), "cave", ["Tocá cuando pasa el hueco", "Bajá piso por piso", "Perdés si tocás sin hueco"]);

  /* B10. Zombis: tocá el carril para disparar; que no lleguen a la casa */
  RG("zombis", "Zombis", "Tocá el carril para disparar por ahí. Que ningún zombi llegue a la casa.", "#3ddc84", G("Zombis", { jz: true, real: true,
    init: function () { this.lw = (this.W - 70) / 3; this.hy = this.H - this.pb - 90; this.zs = []; this.sh = []; this.sp = 1.2; this.cd = [0, 0, 0]; },
    lx: function (l) { return 10 + this.lw * (l + 0.5); },
    act: function (x) { var l = clamp(Math.floor((x - 10) / this.lw), 0, 2); if (this.cd[l] > 0) return; this.cd[l] = 0.22; this.sh.push({ l: l, y: this.hy - 30 }); syn("crack", 0.35, 1.6); },
    step: function (dt) {
      var k = 1 + Math.min(1.4, this.t * 0.014), i, j; for (i = 0; i < 3; i++) this.cd[i] -= dt; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / k; this.zs.push({ l: Math.floor(Math.random() * 3), y: this.pt + 20, hp: Math.random() < 0.25 ? 2 : 1, v: rnd(40, 55) * k, ph: rnd(0, 6) }); }
      for (i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i]; s.y -= 700 * dt; if (s.y < this.pt) { this.sh.splice(i, 1); continue; } for (j = 0; j < this.zs.length; j++) { var z = this.zs[j]; if (z.l === s.l && Math.abs(z.y - s.y) < 30 && !z.dead) { this.sh.splice(i, 1); z.hp--; z.hitT = 0.12; syn("thud", 0.3, 1.5); if (z.hp <= 0) { z.dead = 0.5; smp("punch", 0.4, 0.8); this.good(1, this.lx(z.l), z.y - 30, false); this.burst(this.lx(z.l), z.y, "#3ddc84", 8); } break; } } }
      for (i = this.zs.length - 1; i >= 0; i--) { var z2 = this.zs[i]; z2.ph += dt; if (z2.hitT > 0) z2.hitT -= dt; if (z2.dead) { z2.dead -= dt; if (z2.dead <= 0) this.zs.splice(i, 1); continue; } z2.y += z2.v * dt; if (z2.y > this.hy - 20) { this.zs.splice(i, 1); syn("rumble", 0.4); smp("hurt", 0.5); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#4e7a3f"; c.fillRect(0, 0, W, H); for (i = 0; i < 3; i++) { c.fillStyle = i % 2 ? "#5b8a48" : "#527f40"; c.fillRect(10 + i * this.lw, 0, this.lw, H); }
      c.fillStyle = "rgba(20,10,40,0.35)"; c.fillRect(0, 0, W, H); dot(c, W - 100, this.pt + 60, 30, "#fff6c9");
      for (i = 0; i < 5; i++) { var tx = 24 + (i * 83) % (W - 100), ty = this.pt + 60 + (i * 47) % 140; c.fillStyle = "#8a8f99"; c.beginPath(); c.arc(tx, ty, 14, Math.PI, 0); c.fill(); c.fillRect(tx - 14, ty, 28, 18); c.fillStyle = "#5d6570"; c.fillRect(tx - 1, ty - 6, 2, 12); c.fillRect(tx - 5, ty - 2, 10, 2); }
      for (i = 0; i < this.zs.length; i++) { var z = this.zs[i]; c.save(); c.translate(this.lx(z.l), z.y); if (z.dead) { c.globalAlpha = z.dead * 2; c.rotate((0.5 - z.dead) * 3); } if (z.hitT > 0) c.globalAlpha = 0.5; art(c, z.dead ? "zb_hurt" : (Math.floor(z.ph * 4) % 2 ? "zb_walk1" : "zb_walk2"), 0, 0, z.hp > 1 ? 70 : 56); c.restore(); }
      for (i = 0; i < this.sh.length; i++) { dot(c, this.lx(this.sh[i].l), this.sh[i].y, 7, "#9cff57"); dot(c, this.lx(this.sh[i].l) - 2, this.sh[i].y - 2, 3, "#e7ffd0"); }
      c.fillStyle = "#b5693a"; c.fillRect(0, this.hy, W, H); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(0, this.hy); c.lineTo(W / 2, this.hy - 40); c.lineTo(W, this.hy); c.fill();
      for (i = 0; i < 3; i++) art(c, "pr_plantPurple", this.lx(i), this.hy - 14, 40);
      this.ghost(this.lx(1), this.hy + 50, now);
    }
  }), "cave", ["Tocá un carril", "Dispará a los zombis", "Perdés si llegan a la casa"]);
