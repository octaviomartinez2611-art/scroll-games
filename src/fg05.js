  /* ---------- 150 juegos nuevos, tanda E ---------- */

  /* E1. Escoba: equilibrá la escoba parada en la mano moviéndote de costado */
  RG("escoba", "Escoba", "La escoba está parada en tu mano: arrastrá de costado para que no se caiga.", "#c98a4b", G("Escoba", { jz: true, real: true, ctl: "drag",
    init: function () { this.hx = this.cx - 25; this.tx = this.hx; this.hy = this.H - this.pb - 150; this.a = rnd(-0.05, 0.05); this.av = 0; this.L = 200; this.tk = 0; this.vx = 0; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 80); },
    step: function (dt) {
      var k = 1 + Math.min(0.8, this.t * 0.01), ox = this.hx; this.hx += clamp(this.tx - this.hx, -900 * dt, 900 * dt); var ax = (this.hx - ox) / dt - this.vx; this.vx = (this.hx - ox) / dt;
      this.av += (Math.sin(this.a) * 9 * k - Math.cos(this.a) * ax * 0.012 + Math.sin(this.t * 1.3) * 0.4 * k) * dt; this.av *= Math.pow(0.85, dt); this.a += this.av * dt;
      if (this.hx <= 30 || this.hx >= this.W - 80) { this.av *= 0.98; }
      if (Math.abs(this.a) > 1.1) { syn("thud", 0.5, 0.8); smp("wood", 0.5, 0.6); this.hurt(); if (this.state !== "play") return; this.a = rnd(-0.05, 0.05); this.av = 0; }
      this.tk += dt; if (this.tk > 1.5) { this.tk = 0; this.add(1); smp("click", 0.15, 1.6); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#f2e0c9"; c.fillRect(0, 0, W, H); c.fillStyle = "#e5ccb0"; for (var x = 0; x < W; x += 50) c.fillRect(x, 0, 2, H * 0.7); c.fillStyle = "#b5693a"; c.fillRect(0, H * 0.7, W, H); c.fillStyle = "#9fd6f5"; c.fillRect(W * 0.55, this.pt + 70, 90, 100); c.fillStyle = "#ffffff"; c.fillRect(W * 0.55 + 43, this.pt + 70, 4, 100); art(c, "rc_tree_small" in ART ? "pr_bush" : "pr_bush", 60, H * 0.7 - 20, 60);
      var tipx = this.hx + Math.sin(this.a) * this.L, tipy = this.hy - Math.cos(this.a) * this.L; c.strokeStyle = "#c98a4b"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(this.hx, this.hy); c.lineTo(tipx, tipy); c.stroke();
      c.save(); c.translate(tipx, tipy); c.rotate(this.a); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(-8, 0); c.lineTo(8, 0); c.lineTo(26, -50); c.lineTo(-26, -50); c.fill(); c.fillStyle = "#e0a800"; for (var i = -3; i <= 3; i++) c.fillRect(i * 7 - 1, -48, 2, 40); c.fillStyle = "#ff4d6d"; c.fillRect(-10, -4, 20, 8); c.restore();
      c.fillStyle = "#ffd9b3"; c.beginPath(); c.ellipse(this.hx, this.hy + 14, 20, 16, 0, 0, TAU); c.fill(); c.fillStyle = "#4a90d9"; c.fillRect(this.hx - 16, this.hy + 26, 32, 120);
      var lim = Math.abs(this.a) / 1.1; c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(20, this.pt + 20, W - 110, 10); c.fillStyle = lim > 0.7 ? "#ff4d6d" : "#3ddc84"; c.fillRect(20 + (W - 110) / 2, this.pt + 20, (W - 110) / 2 * Math.sin(this.a) / Math.sin(1.1), 10);
      this.ghostDrag(this.hy + 150, now);
    }
  }), "build", ["Arrastrá de costado", "Que la escoba no se caiga", "Perdés si se cae"]);

  /* E2. Abducción: el ovni pasa solo; mantené el rayo cuando está arriba de una vaca para llevártela */
  RG("abduccion", "Abducción", "El ovni pasa solo: mantené apretado el rayo cuando está arriba de una vaca hasta llevártela.", "#3ddc84", G("Abduccion", { jz: true, real: true, ctl: "hold",
    init: function () { this.ux = 60; this.ud = 1; this.uy = this.pt + 110; this.gy = this.H - this.pb - 90; this.cows = []; this.sp = 0.3; this.lp = synLoop("wind"); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), i; this.ux += this.ud * 110 * k * dt; if (this.ux > this.W - 90) this.ud = -1; if (this.ux < 40) this.ud = 1; this.sp -= dt;
      if (this.sp <= 0 && this.cows.length < 3) { this.sp = rnd(1.2, 2) / k; var d = Math.random() < 0.5 ? 1 : -1; this.cows.push({ x: d > 0 ? -40 : this.W + 40, d: d, v: rnd(30, 50) * k, up: 0, ph: 0 }); }
      if (this.holding) { this.lp.set(0.1, 2.4); if (Math.random() < dt * 6) syn("zap", 0.06, 3); }
      for (i = this.cows.length - 1; i >= 0; i--) { var cw = this.cows[i]; cw.ph += dt; var under = this.holding && Math.abs(cw.x - this.ux) < 40;
        if (under) { cw.up += dt * 0.9; if (Math.random() < dt * 3) syn("boing", 0.15, 0.6 + cw.up); } else { cw.up = Math.max(0, cw.up - dt * 1.6); cw.x += cw.d * cw.v * dt; }
        if (cw.up >= 1) { this.cows.splice(i, 1); syn("slurp", 0.4, 0.8); smp("power", 0.4); this.good(1, this.ux, this.uy + 40, false); continue; }
        if (cw.x < -60 || cw.x > this.W + 60) { this.cows.splice(i, 1); syn("honk", 0.2, 0.6); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#1e2a4a"; c.fillRect(0, 0, W, H); for (i = 0; i < 30; i++) c.fillRect((i * 97) % W, (i * 41) % (this.gy * 0.7), 2, 2); dot(c, W - 90, this.pt + 60, 24, "#fff6c9");
      c.fillStyle = "#2f6b3a"; c.fillRect(0, this.gy, W, H); for (var x = 0; x < W; x += 70) art(c, "pr_fence", x + 35, this.gy - 22, 70);
      if (this.holding) { c.fillStyle = "rgba(160,255,140,0.28)"; c.beginPath(); c.moveTo(this.ux - 18, this.uy + 20); c.lineTo(this.ux + 18, this.uy + 20); c.lineTo(this.ux + 60, this.gy + 10); c.lineTo(this.ux - 60, this.gy + 10); c.fill(); }
      for (i = 0; i < this.cows.length; i++) { var cw = this.cows[i], cy = this.gy - 24 - cw.up * (this.gy - this.uy - 60); c.save(); c.translate(cw.x, cy); c.rotate(cw.up * Math.sin(now / 150) * 0.5); c.scale(cw.d, 1); c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(0, 6, 30, 18, 0, 0, TAU); c.fill(); c.fillStyle = "#2b2d33"; dot(c, -8, 2, 7, "#2b2d33"); dot(c, 12, 10, 6, "#2b2d33"); c.fillStyle = "#2b2d33"; if (!cw.up) { var l = Math.sin(cw.ph * 8) * 3; c.fillRect(-20 + l, 18, 5, 14); c.fillRect(14 - l, 18, 5, 14); } c.restore(); art(c, "an_cow", cw.x + cw.d * 26, cy - 6, 34); }
      art(c, "uf_green", this.ux, this.uy, 100);
      var w = null; for (i = 0; i < this.cows.length; i++) if (Math.abs(this.cows[i].x - this.ux) < 60) w = this.cows[i]; if (w) this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "farm", ["Mantené el rayo", "Llevate las vacas", "Perdés si una vaca se escapa"]);

  /* E3. Balanza: caen pesas al medio; tocá a la izquierda o a la derecha para mandarlas a ese lado y que no se vuelque */
  RG("balanza", "Balanza", "Caen pesas: tocá a la izquierda o a la derecha para mandarlas a ese lado y que la balanza no se vuelque.", "#ffd23f", G("Balanza", { jz: true, real: true,
    init: function () { this.bx = this.cx - 25; this.by = this.H * 0.62; this.L = 280; this.w = [0, 0]; this.ang = 0; this.cur = null; this.sp = 0.5; this.st11 = []; },
    act: function (x) { if (!this.cur || this.cur.side) return; this.cur.side = x < this.bx ? -1 : 1; syn("whoosh", 0.25, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), i; if (!this.cur) { this.sp -= dt; if (this.sp <= 0) this.cur = { x: this.bx, y: this.pt + 40, vy: 0, m: Math.random() < 0.3 ? 2 : 1, side: 0 }; }
      else { var c2 = this.cur; c2.vy += 500 * k * dt; c2.y += c2.vy * dt; if (c2.side) c2.x += (this.bx + c2.side * this.L * 0.4 - c2.x) * Math.min(1, dt * 8);
        var ly = this.by - 30 + Math.sin(this.ang) * (c2.x - this.bx); if (c2.y > ly) { if (!c2.side) { syn("thud", 0.5, 0.7); this.hurt(); if (this.state !== "play") return; } else { var s = c2.side > 0 ? 1 : 0; this.w[s] += c2.m; this.st11.push({ s: c2.side, m: c2.m, o: this.st11.filter(function (q) { return q.s === c2.side; }).length }); syn("thud", 0.4, 1.2); smp("metal", 0.3, 1.4); this.good(1, c2.x, ly - 40, false); } this.cur = null; this.sp = rnd(0.3, 0.6) / k; } }
      var target = clamp((this.w[1] - this.w[0]) * 0.09, -0.6, 0.6); this.ang += (target - this.ang) * Math.min(1, dt * 3);
      if (Math.abs(this.w[1] - this.w[0]) >= 7) { syn("crack", 0.6, 0.6); smp("error", 0.4); this.hurt(); if (this.state !== "play") return; this.w = [0, 0]; this.st11 = []; }
      if (this.st11.length >= 16) { syn("cheer", 0.3); this.add(3); this.w = [0, 0]; this.st11 = []; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "sg_bg_wood", 0, 0, W, H, 128); c.fillStyle = "rgba(255,240,210,0.3)"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#5d6570"; c.beginPath(); c.moveTo(this.bx, this.by - 20); c.lineTo(this.bx - 36, this.by + 70); c.lineTo(this.bx + 36, this.by + 70); c.fill(); c.fillStyle = "#3a3a46"; c.fillRect(0, this.by + 70, W, H);
      c.save(); c.translate(this.bx, this.by - 20); c.rotate(this.ang); brick(c, "ph_wood_plank", 0, 0, this.L, 20);
      for (i = 0; i < this.st11.length; i++) { var q = this.st11[i]; var x = q.s * (this.L * 0.4 - (q.o % 3) * 24), y = -18 - Math.floor(q.o / 3) * 26; c.fillStyle = q.m > 1 ? "#3a3a46" : "#5d6570"; c.fillRect(x - 12, y - (q.m > 1 ? 14 : 10), 24, q.m > 1 ? 28 : 20); c.fillStyle = "#aab3bf"; c.fillRect(x - 4, y - (q.m > 1 ? 18 : 14), 8, 6); }
      c.restore(); dot(c, this.bx, this.by - 20, 7, "#ffd23f");
      if (this.cur) { var cu = this.cur; c.fillStyle = cu.m > 1 ? "#3a3a46" : "#5d6570"; c.fillRect(cu.x - 14, cu.y - (cu.m > 1 ? 16 : 12), 28, cu.m > 1 ? 32 : 24); c.fillStyle = "#aab3bf"; c.fillRect(cu.x - 5, cu.y - (cu.m > 1 ? 21 : 17), 10, 6); }
      var d = this.w[1] - this.w[0]; c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 20, W - 110, 10); c.fillStyle = Math.abs(d) > 4 ? "#ff4d6d" : "#3ddc84"; c.fillRect(20 + (W - 110) / 2, this.pt + 20, (W - 110) / 2 * d / 7, 10);
      if (this.cur && !this.cur.side) this.ghost(d > 0 ? W * 0.2 : W * 0.7, H - this.pb - 40, now);
    }
  }), "workshop", ["Tocá a un lado", "Mandá la pesa a ese lado", "Perdés si se vuelca"]);

  /* E4. Témpanos: tocá el témpano al que querés saltar; se van hundiendo */
  RG("tempanos", "Témpanos", "Tocá el témpano al que querés saltar con el pingüino. Se van hundiendo: no te quedes quieto.", "#9fe3ff", G("Tempanos", { jz: true, real: true,
    init: function () { this.fs = []; this.cam = 0; this.cur = null; var f0 = { x: this.cx - 25, y: this.H - this.pb - 120, w: 110, s: 1, sink: 0 }; this.fs.push(f0); this.cur = f0; this.top = f0.y; for (var i = 0; i < 8; i++) this.mk(); this.jump = null; },
    mk: function () { this.top -= rnd(90, 130); for (var q = 0; q < (Math.random() < 0.6 ? 2 : 1); q++) this.fs.push({ x: rnd(50, this.W - 110), y: this.top + rnd(-14, 14), w: rnd(70, 100), s: 1, sink: 0 }); },
    act: function (x, y) { if (this.jump) return; var best = null, bd = 1e9; for (var i = 0; i < this.fs.length; i++) { var f = this.fs[i]; if (f === this.cur || f.s <= 0) continue; var d = Math.hypot(f.x - x, f.y - this.cam - y); if (d < f.w && d < bd) { bd = d; best = f; } } if (!best) return; var reach = Math.hypot(best.x - this.cur.x, best.y - this.cur.y); if (reach > 230) { syn("whoosh", 0.2, 0.6); return; } this.jump = { from: this.cur, to: best, t: 0 }; syn("whoosh", 0.3, 1.2); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; for (i = 0; i < this.fs.length; i++) { var f = this.fs[i]; if (f === this.cur && !this.jump) { f.sink += dt * 0.32 * k; } f.s = 1 - f.sink; }
      if (this.jump) { this.jump.t += dt / 0.35; if (this.jump.t >= 1) { var to = this.jump.to; this.cur = to; this.jump = null; syn("splash", 0.2, 1.6); syn("ice", 0.2); if (!to.visited) { to.visited = 1; this.add(1); } while (this.top > this.cur.y - this.H) this.mk(); } }
      else if (this.cur.s <= 0.05) { syn("splash", 0.6, 0.7); this.hurt(); if (this.state !== "play") return; this.cur.sink = 0; }
      var want = Math.min(0, this.cur.y - (this.H - this.pb - 120)); this.cam += (want - this.cam) * Math.min(1, dt * 4);
      for (i = this.fs.length - 1; i >= 0; i--) if (this.fs[i].y - this.cam > this.H + 80) this.fs.splice(i, 1);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; seaBg(c, W, H, -this.cam * 0.5 + now / 30, "#2a7fb8");
      for (i = 0; i < this.fs.length; i++) { var f = this.fs[i], sy = f.y - this.cam, w = f.w * (0.5 + 0.5 * Math.max(0, f.s)); if (f.s <= 0) continue; c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(f.x, sy + 8, w * 0.6, w * 0.25, 0, 0, TAU); c.fill(); c.fillStyle = f.s < 0.35 ? "#bfe3f2" : "#f4fbff"; c.beginPath(); c.ellipse(f.x, sy, w * 0.5, w * 0.22, 0, 0, TAU); c.fill(); c.fillStyle = "#d6ecf7"; c.beginPath(); c.ellipse(f.x, sy + 4, w * 0.5, w * 0.12, 0, 0, Math.PI); c.fill(); }
      var px, py; if (this.jump) { var j = this.jump; px = j.from.x + (j.to.x - j.from.x) * j.t; py = j.from.y + (j.to.y - j.from.y) * j.t - Math.sin(j.t * Math.PI) * 50; } else { px = this.cur.x; py = this.cur.y + (1 - this.cur.s) * 14; }
      c.globalAlpha = this.fadeA(); art(c, "an_penguin", px, py - this.cam - 22, 48); c.globalAlpha = 1;
      if (!this.jump) { var nb = null; for (i = 0; i < this.fs.length; i++) { var g = this.fs[i]; if (g !== this.cur && g.y < this.cur.y && Math.hypot(g.x - this.cur.x, g.y - this.cur.y) < 230) { nb = g; break; } } if (nb) this.ghost(nb.x, nb.y - this.cam + 30, now); }
    }
  }), "snow", ["Tocá un témpano cercano", "Saltá antes de que se hunda", "Perdés si te hundís"]);

  /* E5. Bolita: arrastrá de costado para inclinar los pisos y que la bolita caiga por los agujeros */
  RG("bolita", "Bolita", "Arrastrá de costado para inclinar los pisos: que la bolita ruede hasta el agujero y baje. Ojo con los pinchos.", "#c77dff", G("Bolita", { jz: true, real: true, ctl: "drag",
    init: function () { this.tilt = 0; this.fl = []; for (var i = 0; i < 12; i++) this.mk(i); this.cur = 0; this.bx = this.cx - 25; this.bv = 0; this.cam = 0; this.drop = 0; },
    mk: function (i) { var L = 20, R = this.W - 70, hx = rnd(L + 40, R - 40), sp = []; if (i > 1 && Math.random() < 0.6) { var sx = rnd(L + 30, R - 30); if (Math.abs(sx - hx) > 70) sp.push(sx); } this.fl[i] = { hx: hx, sp: sp }; },
    drag: function (x) { this.tilt = clamp((x - (this.cx - 25)) / 140, -1, 1) * 0.4; },
    step: function (dt) {
      var f = this.fl[this.cur], fy = 130; this.bv += Math.sin(this.tilt) * 900 * dt; this.bv *= Math.pow(0.6, dt); this.bx += this.bv * dt; this.rot = (this.rot || 0) + this.bv * dt / 12;
      if (this.bx < 30) { this.bx = 30; this.bv = Math.abs(this.bv) * 0.4; } if (this.bx > this.W - 80) { this.bx = this.W - 80; this.bv = -Math.abs(this.bv) * 0.4; }
      if (this.drop > 0) { this.drop -= dt; if (this.drop <= 0) { this.cur++; if (!this.fl[this.cur + 8]) this.mk(this.cur + 8); syn("thud", 0.4, 1.1); this.add(1); } }
      else { if (Math.abs(this.bx - f.hx) < 22) { this.drop = 0.25; this.bx = f.hx; syn("whoosh", 0.25, 1.2); } for (var i = 0; i < f.sp.length; i++) if (Math.abs(this.bx - f.sp[i]) < 22 && this.invuln <= 0) { syn("crack", 0.5, 1.2); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; this.bv = (this.bx < f.sp[i] ? -1 : 1) * 260; } }
      if (Math.abs(this.bv) > 40 && Math.random() < dt * 6) syn("thud", 0.05, 2.2);
      var want = this.cur + (this.drop > 0 ? 1 - this.drop / 0.25 : 0); this.cam += (want - this.cam) * Math.min(1, dt * 8);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, top = this.pt + 170, fh = 130; rbg(c, "pr_bg_colored_shroom", W, H, 0, "#d9c2f0");
      for (i = Math.max(0, Math.floor(this.cam) - 1); i < this.cam + 6; i++) { var f = this.fl[i]; if (!f) continue; var y = top + (i - this.cam) * fh + 20; c.save(); c.translate(this.cx - 25, y); c.rotate(this.tilt); var l = 20 - (this.cx - 25), hl = f.hx - (this.cx - 25); brick(c, "ph_stone_plank", (l + hl - 22) / 2, 0, hl - 22 - l, 18); var r = this.W - 70 - (this.cx - 25); brick(c, "ph_stone_plank", (hl + 22 + r) / 2, 0, r - hl - 22, 18);
        for (var q = 0; q < f.sp.length; q++) { var sx = f.sp[q] - (this.cx - 25); art(c, "pr_spikes", sx, -18, 34); } c.restore(); }
      var by = top + ((this.drop > 0 ? this.cur + (1 - this.drop / 0.25) : this.cur) - this.cam) * fh + 20 - 20 + Math.sin(this.tilt) * (this.bx - (this.cx - 25)); c.globalAlpha = this.fadeA(); basket(c, this.bx, by, 13, this.rot); c.globalAlpha = 1;
      this.ghostDrag(H - this.pb - 40, now);
    }
  }), "garden", ["Arrastrá para inclinar", "Llevá la bolita al agujero", "Perdés si tocás un pincho"]);

  /* E6. Batería: tocá cada tambor cuando la nota llega al aro */
  RG("bateria", "Batería", "Las notas bajan a los tambores: tocá cada tambor justo cuando la nota llega al aro.", "#ff4d6d", G("Bateria", { jz: true, real: true,
    init: function () { this.n = 3; this.lw = (this.W - 70) / 3; this.hy = this.H - this.pb - 130; this.nt = []; this.sp = 0.8; this.fl = [0, 0, 0]; this.bpm = 0; },
    lx: function (l) { return 10 + this.lw * (l + 0.5); },
    act: function (x) { var l = clamp(Math.floor((x - 10) / this.lw), 0, 2); this.fl[l] = 0.12; var best = null, bd = 1e9; for (var i = 0; i < this.nt.length; i++) { var n = this.nt[i]; if (n.l === l && !n.done) { var d = Math.abs(n.y - this.hy); if (d < bd) { bd = d; best = n; } } }
      if (l === 0) syn("thud", 0.7, 0.9); else if (l === 1) { syn("crack", 0.5, 1.2); syn("thud", 0.3, 1.6); } else syn("sizzle", 0.4);
      if (best && bd < 40) { best.done = 1; this.good(bd < 14 ? 2 : 1, this.lx(l), this.hy - 50, bd < 14); } else { smp("error", 0.2); } },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.45, 0.8) / k; this.nt.push({ l: Math.floor(Math.random() * 3), y: this.pt - 10 }); } for (i = 0; i < 3; i++) this.fl[i] = Math.max(0, this.fl[i] - dt);
      for (i = this.nt.length - 1; i >= 0; i--) { var n = this.nt[i]; n.y += 260 * k * dt; if (n.done) { this.nt.splice(i, 1); continue; } if (n.y > this.hy + 50) { this.nt.splice(i, 1); smp("error", 0.4); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#1c1430"; c.fillRect(0, 0, W, H); for (i = 0; i < 6; i++) { c.fillStyle = ["rgba(255,77,109,0.12)", "rgba(77,195,255,0.12)", "rgba(255,210,63,0.12)"][i % 3]; c.beginPath(); c.moveTo(W * (i / 5), 0); c.lineTo(W * (i / 5) - 80, H); c.lineTo(W * (i / 5) + 80, H); c.fill(); }
      for (i = 0; i < 3; i++) { c.fillStyle = "rgba(255,255,255,0.05)"; c.fillRect(10 + i * this.lw + 4, 0, this.lw - 8, this.hy); }
      var DC = ["#ff4d6d", "#ffd23f", "#4dc3ff"];
      for (i = 0; i < 3; i++) { var x = this.lx(i), s = 1 + this.fl[i] * 1.5; c.fillStyle = "#5d6570"; c.fillRect(x - 3, this.hy + 30, 6, 80); c.save(); c.translate(x, this.hy); c.scale(s, s); if (i === 2) { c.fillStyle = "#ffd23f"; c.beginPath(); c.ellipse(0, 0, 40, 10, 0, 0, TAU); c.fill(); c.fillStyle = "#e0a800"; c.beginPath(); c.ellipse(0, 0, 10, 3, 0, 0, TAU); c.fill(); } else { c.fillStyle = DC[i]; c.fillRect(-38, 0, 76, 34); c.fillStyle = "#f4f4f4"; c.beginPath(); c.ellipse(0, 0, 38, 12, 0, 0, TAU); c.fill(); c.strokeStyle = "#aab3bf"; c.lineWidth = 3; c.stroke(); } c.restore(); c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, this.hy, 44, 14, 0, 0, TAU); c.stroke(); }
      for (i = 0; i < this.nt.length; i++) { var n = this.nt[i]; dot(c, this.lx(n.l), n.y, 18, DC[n.l]); dot(c, this.lx(n.l) - 5, n.y - 5, 6, "rgba(255,255,255,0.6)"); }
      var w = null; for (i = 0; i < this.nt.length; i++) if (!w || this.nt[i].y > w.y) w = this.nt[i]; if (w && w.y > this.hy - 120) this.ghost(this.lx(w.l), this.hy + 60, now);
    }
  }), "arcade", ["Tocá el tambor", "Cuando la nota llega al aro", "Perdés si se pasa una"]);

  /* E7. Molinos: el pájaro espera; tocá para que pase volando entre las aspas que giran */
  RG("molinos", "Molinos", "El pájaro espera: tocá para que pase volando cuando las aspas del molino dejan lugar.", "#ff9f1c", G("Molinos", { jz: true, real: true,
    init: function () { this.cam = 0; this.ms = []; for (var i = 0; i < 10; i++) this.ms.push({ x: 260 + i * 220, a: rnd(0, TAU), w: rnd(1.4, 2.2) * (1 + i * 0.03) * (i % 2 ? -1 : 1) }); this.bx = 80; this.fly = null; this.cur = 0; this.by = this.H * 0.5; },
    act: function () { if (this.fly) return; this.fly = { x0: this.bx, x1: this.ms[this.cur].x + 110, t: 0 }; syn("flap", 0.5, 1); smp("flap", 0.3, 1.2); },
    step: function (dt) {
      var i; for (i = 0; i < this.ms.length; i++) this.ms[i].a += this.ms[i].w * dt;
      if (this.fly) { var f = this.fly; f.t += dt / 0.5; this.bx = f.x0 + (f.x1 - f.x0) * Math.min(1, f.t); var m = this.ms[this.cur];
        if (!f.chk && Math.abs(this.bx - m.x) < 16) { f.chk = 1; var hit = false; for (var q = 0; q < 4; q++) { var a = ((m.a + q * Math.PI / 2) % TAU + TAU) % TAU; var d = Math.abs(((a - Math.PI / 2) + Math.PI * 3) % TAU - Math.PI); if (d < 0.32) hit = true; } if (hit && this.invuln <= 0) { syn("crack", 0.5, 0.8); syn("chirp", 0.4, 0.7); this.hurt(); if (this.state !== "play") return; this.fly = null; this.bx = this.ms[this.cur].x - 110; return; } }
        if (f.t >= 1) { this.fly = null; this.cur++; this.add(1); syn("chirp", 0.3, 1.2); if (this.cur + 6 > this.ms.length) { var l = this.ms[this.ms.length - 1]; this.ms.push({ x: l.x + 220, a: rnd(0, TAU), w: rnd(1.4, 2.2) * (1 + this.ms.length * 0.03) * (this.ms.length % 2 ? -1 : 1) }); } } }
      var want = this.bx - this.W * 0.25; this.cam += (want - this.cam) * Math.min(1, dt * 5);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, gy = this.H - this.pb - 60; rbg(c, "bg_colorgrass", W, H, this.cam * 0.2, "#7fd36b");
      c.save(); c.translate(-this.cam, 0);
      for (i = 0; i < this.ms.length; i++) { var m = this.ms[i]; if (m.x - this.cam < -200 || m.x - this.cam > W + 200) continue; c.fillStyle = "#e8dcc8"; c.beginPath(); c.moveTo(m.x - 26, gy); c.lineTo(m.x - 14, this.by + 10); c.lineTo(m.x + 14, this.by + 10); c.lineTo(m.x + 26, gy); c.fill(); c.fillStyle = "#c2185b"; c.beginPath(); c.moveTo(m.x - 20, this.by + 14); c.lineTo(m.x, this.by - 14 + 0); c.lineTo(m.x + 20, this.by + 14); c.fill();
        c.save(); c.translate(m.x, this.by); c.rotate(m.a); for (var q = 0; q < 4; q++) { c.rotate(Math.PI / 2); c.fillStyle = "#8a5a33"; c.fillRect(-3, 0, 6, 100); c.fillStyle = "#f4f4f4"; c.fillRect(3, 20, 18, 80); c.strokeStyle = "#c9ccd4"; c.lineWidth = 1; for (var z = 30; z < 100; z += 14) { c.beginPath(); c.moveTo(3, z); c.lineTo(21, z); c.stroke(); } } c.restore(); dot(c, m.x, this.by, 8, "#3a3a46"); }
      var by = this.by + (this.fly ? -Math.sin(this.fly.t * Math.PI) * 6 : Math.sin(now / 200) * 4); c.save(); c.translate(this.bx, by); c.scale(-1, 1); c.globalAlpha = this.fadeA(); art(c, Math.floor(now / 90) % 2 ? "jp_wingMan1" : "jp_wingMan3", 0, 0, 46); c.restore(); c.globalAlpha = 1; c.restore();
      if (!this.fly) this.ghost(this.cx, H - this.pb - 40, now);
    }
  }), "farm", ["Tocá para volar", "Pasá cuando las aspas dejan lugar", "Perdés si te pega un aspa"]);

  /* E8. Sumo: tocá rapidísimo para empujar al otro luchador afuera del círculo */
  function sumoMan(c, x, y, skin, belt, fl, sq, now) { c.save(); c.translate(x, y); c.scale(fl * sq, 1 / sq);
    c.fillStyle = skin; c.beginPath(); c.ellipse(-20, 52, 16, 22, 0.2, 0, TAU); c.fill(); c.beginPath(); c.ellipse(20, 52, 16, 22, -0.2, 0, TAU); c.fill();
    c.beginPath(); c.ellipse(0, 8, 46, 54, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(0,0,0,0.08)"; c.beginPath(); c.ellipse(10, 18, 30, 36, 0, 0, TAU); c.fill();
    c.fillStyle = belt; c.fillRect(-46, 28, 92, 18); c.fillRect(-9, 40, 18, 24);
    c.strokeStyle = skin; c.lineWidth = 18; c.lineCap = "round"; c.beginPath(); c.moveTo(22, -16); c.lineTo(52, -8); c.stroke(); dot(c, 56, -8, 11, skin);
    dot(c, 14, -50, 22, skin); c.fillStyle = "#1b1e24"; c.beginPath(); c.arc(14, -54, 22, PI, TAU); c.fill(); dot(c, 8, -78, 8, "#1b1e24"); dot(c, 24, -50, 3, "#1b1e24"); c.fillStyle = "#1b1e24"; c.fillRect(20, -58, 10, 3); c.fillStyle = "#c9784f"; c.fillRect(22, -40, 8, 3); c.restore(); }
  RG("sumo", "Sumo", "Tocá rapidísimo para empujar al otro luchador afuera del círculo antes de que te saque a vos.", "#ff9f1c", G("Sumo", { jz: true, real: true,
    init: function () { this.rd = 0; this.newR(); },
    newR: function () { this.rd++; this.pos = 0; this.v = 0; this.go = 0.8; this.done = 0; this.cpu = 3.4 + this.rd * 0.35; },
    act: function () { if (this.go > 0 || this.done) return; this.v += 32; smp("punch", 0.25, 0.9 + Math.random() * 0.3); this.sq = 0.08; },
    step: function (dt) {
      if (this.sq > 0) this.sq -= dt; if (this.done > 0) { this.done -= dt; if (this.done <= 0) this.newR(); return; } if (this.go > 0) { this.go -= dt; if (this.go <= 0) { syn("bong" in SNDD ? "ding" : "ding", 0.4); smp("bong", 0.4); } return; }
      this.v -= this.cpu * 30 * dt * (1 + Math.sin(this.t * 3) * 0.3); this.v *= Math.pow(0.4, dt); this.pos += this.v * dt;
      if (this.pos > 110) { this.done = 1; syn("cheer", 0.35); syn("thud", 0.6, 0.6); this.add(3); } if (this.pos < -110) { this.done = 1; syn("thud", 0.6, 0.6); this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#3a2a20"; c.fillRect(0, 0, W, H); for (var i = 0; i < 24; i++) dot(c, (i * 47) % W, this.pt + 40 + (i * 29) % 100, 10, "#4d3a2c");
      var cx = this.cx - 25, cy = H * 0.58; c.fillStyle = "#e9d9a8"; c.beginPath(); c.ellipse(cx, cy, 170, 70, 0, 0, TAU); c.fill(); c.strokeStyle = "#ffffff"; c.lineWidth = 6; c.beginPath(); c.ellipse(cx, cy, 150, 58, 0, 0, TAU); c.stroke();
      var mx = cx + this.pos * 0.9; var sq = this.sq > 0 ? 1.06 : 1;
      sumoMan(c, mx - 50, cy - 40, "#f2c49b", "#ff4d6d", 1, sq, now); sumoMan(c, mx + 50, cy - 40, "#d9a27a", "#3a78bf", -1, 1, now);
      if (this.go <= 0 && !this.done) this.ghost(cx, H - this.pb - 40, now);
    }
  }), "arcade", ["Tocá rapidísimo", "Sacalo del círculo", "Perdés si te saca a vos"]);

  /* E9. Frisbee: el disco vuela; arrastrá al perro para que esté donde cae su sombra */
  RG("frisbee", "Frisbee", "El disco vuela: arrastrá al perro para que esté donde cae la sombra y lo atrape.", "#3ddc84", G("Frisbee", { jz: true, real: true, ctl: "drag",
    init: function () { this.dx = this.cx - 25; this.tx = this.dx; this.gy = this.H - this.pb - 100; this.fr = null; this.wait = 0.6; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 80); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012); this.dx += clamp(this.tx - this.dx, -520 * dt, 520 * dt);
      if (!this.fr) { this.wait -= dt; if (this.wait <= 0) { var x0 = Math.random() < 0.5 ? 20 : this.W - 80; this.fr = { x0: x0, x1: rnd(40, this.W - 90), t: 0, T: rnd(1.2, 1.7) / Math.sqrt(k), h: rnd(150, 260) }; syn("whoosh", 0.3, 0.9); } return; }
      var f = this.fr; f.t += dt / f.T; if (f.t >= 1) { if (Math.abs(this.dx - f.x1) < 40) { syn("squeak", 0.3, 1.2); smp("select", 0.4, 1.2); this.good(1, f.x1, this.gy - 90, Math.abs(this.dx - f.x1) < 12); } else { syn("thud", 0.3, 1.5); this.hurt(); } this.fr = null; this.wait = rnd(0.3, 0.7); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rbg(c, "pr_bg_colored_grass", W, H, 0, "#cfeaf7"); c.fillStyle = "#6cc75f"; c.fillRect(0, this.gy - 10, W, H); art(c, "rc_tree_large", 40, this.gy - 50, 90); art(c, "rc_tree_small", W - 110, this.gy - 30, 60);
      if (this.fr) { var f = this.fr, x = f.x0 + (f.x1 - f.x0) * f.t, sh = 1 - Math.sin(f.t * Math.PI) * 0.6; c.fillStyle = "rgba(0,0,0," + (0.15 + 0.25 * (1 - sh)) + ")"; c.beginPath(); c.ellipse(x, this.gy + 20, 22 * sh, 7 * sh, 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(255,255,255,0.5)"; c.setLineDash([3, 6]); c.beginPath(); c.moveTo(f.x1 - 20, this.gy + 20); c.lineTo(f.x1 + 20, this.gy + 20); c.stroke(); c.setLineDash([]);
        var y = this.gy - 20 - Math.sin(f.t * Math.PI) * f.h; c.save(); c.translate(x, y); c.rotate(Math.sin(now / 60) * 0.1); c.fillStyle = "#ff4d6d"; c.beginPath(); c.ellipse(0, 0, 24, 8, 0, 0, TAU); c.fill(); c.fillStyle = "#ff9fb2"; c.beginPath(); c.ellipse(0, -2, 14, 4, 0, 0, TAU); c.fill(); c.restore(); }
      c.save(); c.translate(this.dx, this.gy); c.scale(this.tx < this.dx ? -1 : 1, 1); c.globalAlpha = this.fadeA(); c.fillStyle = "#b5693a"; c.beginPath(); c.ellipse(-4, 4, 28, 14, 0, 0, TAU); c.fill(); c.fillRect(-26, 10, 6, 16); c.fillRect(14, 10, 6, 16); art(c, "an_dog", 22, -12, 44); c.restore(); c.globalAlpha = 1;
      this.ghostDrag(this.gy + 60, now);
    }
  }), "garden", ["Arrastrá al perro", "Donde cae la sombra", "Perdés si cae al pasto"]);

  /* E10. Láser: mantené para girar el láser para un lado y soltá para el otro; tocá meteoritos con el rayo */
  RG("laser", "Láser", "Mantené apretado para girar el láser para un lado y soltá para girarlo al otro. Rompé los meteoritos con el rayo.", "#c77dff", G("Laser", { jz: true, real: true, ctl: "hold",
    init: function () { this.ox = this.cx - 25; this.oy = this.H - this.pb - 90; this.a = -Math.PI / 2; this.ms = []; this.sp = 0.8; this.scr = 0; this.bm = []; this.lp = synLoop("engine"); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.scr += 20 * dt; this.a += (this.holding ? -1.6 : 1.6) * dt; this.a = clamp(this.a, -Math.PI + 0.15, -0.15); this.lp.set(0.025, 3);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.2) / k; this.ms.push({ x: rnd(20, this.W - 70), y: this.pt - 20, vy: rnd(60, 95) * k, r: rnd(16, 26), hp: 0.3, rot: 0 }); }
      var ca = Math.cos(this.a), sa = Math.sin(this.a);
      for (i = this.ms.length - 1; i >= 0; i--) { var m = this.ms[i]; m.y += m.vy * dt; m.rot += dt; var dx = m.x - this.ox, dy = m.y - this.oy, along = dx * ca + dy * sa, perp = Math.abs(-dx * sa + dy * ca); if (along > 0 && perp < m.r + 4) { m.hp -= dt; m.hot = 1; if (Math.random() < dt * 10) syn("sizzle", 0.15); if (m.hp <= 0) { this.ms.splice(i, 1); this.bm.push({ x: m.x, y: m.y, t: 0 }); smp("boom", 0.4, 1.1); this.good(1, m.x, m.y - 20, false); continue; } } else m.hot = 0;
        if (m.y > this.oy - 20) { this.ms.splice(i, 1); this.bm.push({ x: m.x, y: m.y, t: 0 }); syn("rumble", 0.5); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.bm.length - 1; i >= 0; i--) { this.bm[i].t += dt; if (this.bm[i].t > 0.35) this.bm.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; spaceBg(c, W, H, this.scr); var bot = this.oy + 20; for (var x = 0; x < W + 56; x += 56) { art(c, "pr_planetMid", x + 28, bot + 26, 57); art(c, "pr_planetCenter", x + 28, bot + 80, 57); }
      for (i = 0; i < this.ms.length; i++) { var m = this.ms[i]; art(c, "ss_met_big1", m.x, m.y, m.r * 2.4, null, m.rot); if (m.hot) { c.globalAlpha = 0.5; dot(c, m.x, m.y, m.r * 0.8, "#ff9f1c"); c.globalAlpha = 1; } }
      var ex = this.ox + Math.cos(this.a) * 900, ey = this.oy + Math.sin(this.a) * 900; c.strokeStyle = "rgba(255,77,109,0.35)"; c.lineWidth = 10; c.beginPath(); c.moveTo(this.ox, this.oy); c.lineTo(ex, ey); c.stroke(); c.strokeStyle = "#ff9fb2"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.ox, this.oy); c.lineTo(ex, ey); c.stroke();
      for (i = 0; i < this.bm.length; i++) { var b = this.bm[i], q = b.t / 0.35; c.globalAlpha = 1 - q; art(c, "ss_hit", b.x, b.y, 30 + 50 * q, null, b.t * 6); c.globalAlpha = 1; }
      c.save(); c.translate(this.ox, this.oy); c.rotate(this.a + Math.PI / 2); c.fillStyle = "#5d6570"; c.fillRect(-7, -34, 14, 34); c.restore(); dot(c, this.ox, this.oy, 22, "#9aa3ad"); dot(c, this.ox, this.oy, 12, "#ff4d6d");
      this.ghostHold(this.cx, H - this.pb - 10, now);
    }
  }), "space", ["Mantené: gira a la izquierda", "Soltá: gira a la derecha", "Perdés si cae un meteorito"]);
