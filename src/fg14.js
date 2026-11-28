  /* ---------- 150 juegos nuevos, tanda N ---------- */

  /* N1. Cardumen: arrastrá y los peces te siguen; comé el plancton y escapá del tiburón */
  RG("cardumen", "Cardumen", "Arrastrá de costado: el cardumen te sigue. Pasá por el plancton para que crezca y escapá del tiburón que se acerca.", "#3fa7d6", G("Cardumen", { jz: true, real: true, ctl: "drag",
    init: function () { this.lx = this.cx - 25; this.tx = this.lx; this.ly = this.H * 0.62; this.fish = []; for (var i = 0; i < 6; i++) this.fish.push({ x: this.lx + rnd(-30, 30), y: this.ly + rnd(-30, 30), vx: 0, vy: 0, k: Math.floor(Math.random() * 4) }); this.pl = []; this.sh = null; this.sp = 2.5; this.pp = 0.3; this.off = 0; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.lx += (this.tx - this.lx) * Math.min(1, dt * 6); this.off += 40 * dt;
      for (i = 0; i < this.fish.length; i++) { var f = this.fish[i], ax = (this.lx + Math.cos(i * 1.7 + this.t) * 34) - f.x, ay = (this.ly + Math.sin(i * 2.3 + this.t * 1.3) * 34) - f.y; f.vx += ax * 5 * dt; f.vy += ay * 5 * dt; for (j = 0; j < this.fish.length; j++) if (j !== i) { var o = this.fish[j], dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy); if (d < 22 && d > 0) { f.vx += dx / d * 120 * dt; f.vy += dy / d * 120 * dt; } } f.vx *= Math.pow(0.15, dt); f.vy *= Math.pow(0.15, dt); f.x += f.vx * dt; f.y += f.vy * dt; }
      this.pp -= dt; if (this.pp <= 0) { this.pp = rnd(0.6, 1.1); this.pl.push({ x: rnd(40, this.W - 110), y: this.pt - 10, v: rnd(70, 100) * k }); }
      for (i = this.pl.length - 1; i >= 0; i--) { var p = this.pl[i]; p.y += p.v * dt; var got = false; for (j = 0; j < this.fish.length; j++) if (Math.hypot(this.fish[j].x - p.x, this.fish[j].y - p.y) < 26) got = true; if (got) { this.pl.splice(i, 1); syn("slurp", 0.2, 1.6); this.good(1, p.x, p.y - 20, false); if (this.fish.length < 14) this.fish.push({ x: p.x, y: p.y, vx: 0, vy: 0, k: Math.floor(Math.random() * 4) }); continue; } if (p.y > this.H + 20) this.pl.splice(i, 1); }
      this.sp -= dt; if (!this.sh && this.sp <= 0) { this.sh = { x: clamp(this.lx + rnd(-40, 40), 40, this.W - 110), y: this.pt - 80, d: 1, v: rnd(260, 320) * Math.sqrt(k), warn: 0.9 }; syn("rumble", 0.25, 1.2); }
      if (this.sh) { var s = this.sh; if (s.warn > 0) s.warn -= dt; else { s.y += s.v * dt; for (i = this.fish.length - 1; i >= 0; i--) { if (Math.abs(this.fish[i].x - s.x) < 34 && Math.abs(this.fish[i].y - (s.y + 40)) < 40) { this.fish.splice(i, 1); syn("slurp", 0.4, 0.6); smp("punch", 0.3, 0.6); if (!s.ate) { s.ate = 1; this.hurt(); if (this.state !== "play") return; } } } }
        if (s.y > this.H + 100) { this.sh = null; this.sp = rnd(1.5, 2.8) / k; if (!s.ate) { syn("ding", 0.2, 1.2); this.good(2, this.lx, this.ly - 60, true); } } }
      if (this.fish.length < 1) { this.fish.push({ x: this.lx, y: this.ly, vx: 0, vy: 0, k: 0 }); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; seaBg(c, W, H, this.off, "#2a7fb8"); rtile(c, "fs_sand", 0, H - this.pb - 20, W, this.pb + 20, 64); art(c, "fs_coral", 60, H - this.pb - 40, 60); art(c, "fs_weed2", W - 130, H - this.pb - 46, 40);
      for (i = 0; i < this.pl.length; i++) { var p = this.pl[i]; for (var q = 0; q < 5; q++) dot(c, p.x + Math.cos(q * 1.26 + now / 300) * 7, p.y + Math.sin(q * 1.26 + now / 300) * 7, 3, "#c7f2a4"); dot(c, p.x, p.y, 4, "#8fe36a"); }
      var ks = ["fs_fishorange", "fs_fishblue", "fs_fishgreen", "fs_fishpink"]; for (i = 0; i < this.fish.length; i++) { var f = this.fish[i]; c.save(); c.translate(f.x, f.y); c.scale(f.vx > 0 ? -1 : 1, 1); c.globalAlpha = this.fadeA(); art(c, ks[f.k], 0, 0, 30); c.restore(); } c.globalAlpha = 1;
      if (this.sh && this.sh.warn > 0) { c.fillStyle = "rgba(255,77,109,0.25)"; c.fillRect(this.sh.x - 36, this.pt, 72, H - this.pt - this.pb); } if (this.sh) { var s = this.sh; c.save(); c.translate(s.x, s.y); c.rotate(PI / 2); c.fillStyle = "#6f8796"; c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(-10, -32, 46, -10); c.quadraticCurveTo(64, 0, 46, 10); c.quadraticCurveTo(0, 26, -50, 0); c.fill(); c.beginPath(); c.moveTo(-46, 0); c.lineTo(-74, -22); c.lineTo(-66, 0); c.lineTo(-74, 22); c.fill(); c.beginPath(); c.moveTo(-6, -20); c.lineTo(6, -44); c.lineTo(18, -16); c.fill(); c.fillStyle = "#e6eef2"; c.beginPath(); c.moveTo(-40, 4); c.quadraticCurveTo(10, 22, 54, 6); c.quadraticCurveTo(10, 12, -40, 4); c.fill(); dot(c, 38, -6, 3, "#1b1e24"); c.restore(); }
      if (this.sh && Math.abs(this.sh.x - this.lx) < 60) this.ghostDrag(H - this.pb - 50, now, true); else this.ghostDrag(H - this.pb - 50, now);
    }
  }), "sea", ["Arrastrá de costado", "Comé plancton y crecé", "Perdés si el tiburón se come el cardumen"]);

  /* N2. Candado: la aguja gira; tocá justo cuando pasa por el punto amarillo. Cada vez cambia de sentido */
  RG("candado2", "Candado", "La aguja gira alrededor del candado: tocá justo cuando pasa por el punto amarillo. Cada vez que acertás, cambia de sentido.", "#ffd23f", G("Candado2", { jz: true, real: true, noRamp: true,
    init: function () { this.a = -PI / 2; this.dir = 1; this.w = 2.2; this.ox = this.cx - 25; this.oy = this.H * 0.5; this.R = 92; this.newT(); this.left = 5; this.open = 0; },
    newT: function () { this.ta = this.a + this.dir * rnd(1.0, 4.2); this.passed = 0; },
    act: function () { if (this.open) return; var d = Math.abs(Math.atan2(Math.sin(this.a - this.ta), Math.cos(this.a - this.ta))); if (d < 0.2) { smp("click", 0.5, 1.3); syn("ding", 0.2, 1 + (5 - this.left) * 0.1); this.good(1, this.ox, this.oy - 160, d < 0.07); this.left--; this.dir = -this.dir; if (this.left <= 0) { this.open = 1; syn("cheer", 0.25); smp("metal", 0.4, 1.5); this.good(2, this.ox, this.oy - 190, true); this.tmO = 0; } else this.newT(); } else { smp("metal", 0.4, 0.7); syn("thud", 0.3, 1.2); this.hurt(); } },
    step: function (dt) {
      if (this.open) { this.tmO += dt; if (this.tmO > 1) { this.open = 0; this.left = 5 + Math.min(3, Math.floor(this.t / 20)); this.w = Math.min(4, this.w + 0.25); this.newT(); } return; }
      this.a += this.dir * this.w * dt; var pr = this.dir * Math.atan2(Math.sin(this.a - this.ta), Math.cos(this.a - this.ta)); if (!this.passed && pr > 0.22 && pr < 1.2) { this.passed = 1; smp("error", 0.3); this.hurt(); if (this.state !== "play") return; this.newT(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, ox = this.ox, oy = this.oy, R = this.R, i; c.fillStyle = "#3b2a5a"; c.fillRect(0, 0, W, H); c.fillStyle = "#43316a"; for (i = 0; i < 8; i++) { c.beginPath(); c.arc((i * 131) % W, (i * 211) % H, 50 + i * 6, 0, TAU); c.fill(); }
      var up = this.open ? Math.min(1, this.tmO * 4) * 40 : 0; c.strokeStyle = "#b8c2cc"; c.lineWidth = 22; c.beginPath(); c.arc(ox, oy - R - 30 - up, 70, PI, 0); c.lineTo(ox + 70, oy - R + 20 - up); c.moveTo(ox - 70, oy - R - 30 - up); c.lineTo(ox - 70, oy - R + 20); c.stroke();
      c.fillStyle = "#ff9f1c"; c.beginPath(); c.arc(ox, oy, R + 26, 0, TAU); c.fill(); c.fillStyle = "#2b2d33"; c.beginPath(); c.arc(ox, oy, R + 6, 0, TAU); c.fill(); c.strokeStyle = "#3a3c44"; c.lineWidth = 14; c.beginPath(); c.arc(ox, oy, R - 8, 0, TAU); c.stroke();
      if (!this.open) { dot(c, ox + Math.cos(this.ta) * (R - 8), oy + Math.sin(this.ta) * (R - 8), 11, "#ffd23f"); }
      c.save(); c.translate(ox, oy); c.rotate(this.a); c.fillStyle = "#ff4d6d"; c.fillRect(R - 24, -4, 32, 8); c.restore();
      c.fillStyle = "#ffffff"; c.font = "800 44px " + DISPLAY; c.textAlign = "center"; c.textBaseline = "middle"; for (i = 0; i < this.left && !this.open; i++) dot(c, ox - (this.left - 1) * 9 + i * 18, oy, 6, "#ffffff");
      var d = Math.abs(Math.atan2(Math.sin(this.a - this.ta), Math.cos(this.a - this.ta))); if (!this.open && d < 0.5 && d > 0.2) this.ghost(this.cx + 60, H - this.pb - 50, now);
    }
  }), "arcade", ["Tocá en el punto amarillo", "Cada vez cambia de sentido", "Perdés si tocás antes o se pasa"]);

  /* N3. Ritmo: aparecen círculos con un aro que se achica; tocá el círculo cuando el aro lo toca, al ritmo de la música */
  RG("ritmo", "Ritmo", "Aparecen círculos con un aro que se achica: tocá cada círculo justo cuando el aro llega al borde, al ritmo de la música.", "#c77dff", G("Ritmo", { jz: true, real: true, noRamp: true,
    init: function () { this.bpm = 100; this.beat = 60 / this.bpm; this.nt = 0.8; this.cs = []; this.fx2 = []; this.bi = 0; this.lx = this.cx - 25; this.ly = this.cy; },
    act: function (x, y) { var b = null, bd = 60; for (var i = 0; i < this.cs.length; i++) { var c2 = this.cs[i], d = Math.hypot(c2.x - x, c2.y - y); if (!c2.done && d < bd) { bd = d; b = c2; } }
      if (!b) { syn("thud", 0.15, 2); return; } var e = Math.abs(b.tm - b.T); b.done = 1; if (e < 0.16) { var pf = e < 0.06; syn("piano", 0.4, [262, 330, 392, 523][this.bi++ % 4] * (pf ? 2 : 1)); smp("pop", 0.2, 1.5); this.good(pf ? 2 : 1, b.x, b.y - 50, pf); this.fx2.push({ x: b.x, y: b.y, t: 0, c: b.c }); } else { smp("error", 0.3); this.hurt(); } },
    step: function (dt) {
      var k = 1 + Math.min(0.6, this.t * 0.006), i; this.nt -= dt * k; if (this.nt <= 0) { this.nt += this.beat * (Math.random() < 0.3 ? 0.5 : 1); var nx = clamp(this.lx + rnd(-120, 120), 50, this.W - 110), ny = clamp(this.ly + rnd(-140, 140), this.pt + 90, this.H - this.pb - 80); this.lx = nx; this.ly = ny; this.cs.push({ x: nx, y: ny, tm: 0, T: this.beat * 2 / k, c: ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84"][this.cs.length % 4] }); }
      if (Math.floor((this.t + dt) / this.beat) !== Math.floor(this.t / this.beat)) syn("thud", 0.12, 1.2);
      for (i = this.cs.length - 1; i >= 0; i--) { var c2 = this.cs[i]; c2.tm += dt; if (c2.done) { this.cs.splice(i, 1); continue; } if (c2.tm > c2.T + 0.18) { this.cs.splice(i, 1); smp("error", 0.25); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.fx2.length - 1; i >= 0; i--) { this.fx2[i].t += dt; if (this.fx2[i].t > 0.4) this.fx2.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, pulse = 1 - ((this.t % this.beat) / this.beat); c.fillStyle = "#1c1430"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(199,125,255," + (0.08 + pulse * 0.08) + ")"; for (i = 0; i < 6; i++) c.fillRect(0, i * H / 6, W, H / 12);
      for (i = 0; i < 7; i++) { c.fillStyle = ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84", "#c77dff"][i % 5]; var bh = 20 + Math.abs(Math.sin(this.t * 3 + i)) * 50 * (0.5 + pulse * 0.5); c.fillRect(20 + i * (W - 110) / 6 - 8, H - this.pb - 10 - bh, 16, bh); }
      for (i = 0; i < this.fx2.length; i++) { var f = this.fx2[i]; c.strokeStyle = f.c; c.globalAlpha = 1 - f.t / 0.4; c.lineWidth = 5; c.beginPath(); c.arc(f.x, f.y, 34 + f.t * 120, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      for (i = this.cs.length - 1; i >= 0; i--) { var c2 = this.cs[i], u = c2.tm / c2.T, ar = 34 + Math.max(0, 1 - u) * 70; dot(c, c2.x, c2.y, 34, c2.c); dot(c, c2.x, c2.y, 26, "rgba(255,255,255,0.25)"); c.strokeStyle = "#ffffff"; c.lineWidth = 4; c.beginPath(); c.arc(c2.x, c2.y, ar, 0, TAU); c.stroke(); }
      var w = null; for (i = 0; i < this.cs.length; i++) if (!w || this.cs[i].tm / this.cs[i].T > w.tm / w.T) w = this.cs[i]; if (w && w.tm / w.T > 0.75) this.ghost(w.x, w.y, now);
    }
  }), "arcade", ["Tocá el círculo", "Cuando el aro llega al borde", "Perdés si errás el ritmo"]);

  /* N4. Matamoscas: la mosca vuela y se posa; tocala con el matamoscas cuando está quieta */
  RG("matamoscas", "Matamoscas", "La mosca vuela y de a ratos se posa en la mesa: tocala con el matamoscas cuando está quieta. Si le pegás volando, se escapa más rápido.", "#3ddc84", G("Matamoscas", { jz: true, real: true,
    init: function () { this.fl = []; this.sw = null; this.add2(); this.tk = 0; },
    add2: function () { this.fl.push({ x: rnd(40, this.W - 110), y: rnd(this.pt + 90, this.H - this.pb - 90), st: "fly", tm: 0, ft: rnd(0.8, 1.6), tx: rnd(40, this.W - 110), ty: rnd(this.pt + 90, this.H - this.pb - 90), pat: 8 }); },
    act: function (x, y) { this.sw = { x: x, y: y, t: 0 }; smp("punch", 0.4, 1.3); syn("crack", 0.2, 1.5); var hit = false; for (var i = this.fl.length - 1; i >= 0; i--) { var f = this.fl[i], d = Math.hypot(f.x - x, f.y - y); if (d < 46) { if (f.st === "land") { this.fl.splice(i, 1); hit = true; this.good(1, f.x, f.y - 40, d < 16); syn("squeak", 0.15, 2); if (this.fl.length < 1 + Math.floor(this.t / 25)) this.add2(); this.add2(); this.fl.length > 3 && this.fl.pop(); } else { f.st = "fly"; f.ft = rnd(0.5, 0.9); f.tx = rnd(40, this.W - 110); f.ty = rnd(this.pt + 90, this.H - this.pb - 90); f.pat -= 2; syn("buzz", 0.3, 1.6); } } } if (!this.fl.length) this.add2(); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; if (this.sw) { this.sw.t += dt; if (this.sw.t > 0.25) this.sw = null; }
      for (i = this.fl.length - 1; i >= 0; i--) { var f = this.fl[i]; f.tm += dt; f.pat -= dt; if (f.pat <= 0) { this.fl.splice(i, 1); syn("buzz", 0.3, 0.8); this.hurt(); if (this.state !== "play") return; this.add2(); continue; }
        if (f.st === "fly") { var dx = f.tx - f.x, dy = f.ty - f.y, d = Math.hypot(dx, dy), v = 320 * k; f.x += dx / (d || 1) * Math.min(d, v * dt) + Math.sin(f.tm * 30) * 2; f.y += dy / (d || 1) * Math.min(d, v * dt) + Math.cos(f.tm * 27) * 2; if (Math.random() < dt * 4) syn("buzz", 0.05, 1.5); f.ft -= dt; if (d < 4) { if (f.ft <= 0) { f.st = "land"; f.tm = 0; f.lt = rnd(0.6, 1.1) / Math.sqrt(k); } else { f.tx = rnd(40, this.W - 110); f.ty = rnd(this.pt + 90, this.H - this.pb - 90); } } }
        else if (f.tm > f.lt) { f.st = "fly"; f.ft = rnd(0.8, 1.6); f.tx = rnd(40, this.W - 110); f.ty = rnd(this.pt + 90, this.H - this.pb - 90); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#f4ead2"; c.fillRect(0, 0, W, H); c.fillStyle = "#e8d8b4"; for (i = 0; i < W; i += 44) for (var y = 0; y < H; y += 44) if (((i + y) / 44) % 2) c.fillRect(i, y, 44, 44);
      art(c, "fd_cake", 90, H * 0.36, 90); art(c, "fd_plate", W - 150, H * 0.6, 100); art(c, "fd_cupcake", W - 150, H * 0.58, 50); art(c, "fd_bread", 100, H * 0.72, 90);
      for (i = 0; i < this.fl.length; i++) { var f = this.fl[i]; c.save(); c.translate(f.x, f.y); if (f.st === "land") { c.fillStyle = "rgba(0,0,0,0.15)"; c.beginPath(); c.ellipse(0, 10, 14, 4, 0, 0, TAU); c.fill(); } art(c, f.st === "fly" ? (Math.floor(now / 40) % 2 ? "pr_fly" : "pr_fly_move") : "pr_fly", 0, 0, f.st === "fly" ? 30 : 34); c.restore(); if (f.pat < 3) { c.fillStyle = "rgba(255,77,109,0.6)"; c.fillRect(f.x - 15, f.y + 22, 30 * f.pat / 3, 3); } }
      if (this.sw) { var s = this.sw, a = 1 - s.t / 0.25; c.save(); c.translate(s.x, s.y); c.globalAlpha = a; c.fillStyle = "#3ddc84"; c.fillRect(-30, -30, 60, 60); c.strokeStyle = "#2a9a5a"; c.lineWidth = 2; for (var q = -24; q <= 24; q += 12) { c.beginPath(); c.moveTo(q, -30); c.lineTo(q, 30); c.moveTo(-30, q); c.lineTo(30, q); c.stroke(); } c.fillStyle = "#c98a4b"; c.fillRect(-4, 30, 8, 90); c.restore(); c.globalAlpha = 1; }
      for (i = 0; i < this.fl.length; i++) if (this.fl[i].st === "land") { this.ghost(this.fl[i].x, this.fl[i].y, now); break; }
    }
  }), "kitchen", ["Tocá la mosca quieta", "Cuando se posa", "Perdés si se come la comida"]);

  /* N5. Tejado: la pelota baja rodando por el techo; tocá cuando llega a la canaleta para devolverla arriba */
  RG("tejado", "Pelota en el techo", "La pelota baja rodando por el techo: tocá cuando llega a la canaleta para devolverla para arriba. Cada vez baja más rápido.", "#ff4d6d", G("Tejado", { jz: true, real: true, noRamp: true,
    init: function () { this.u = 0.1; this.v = 0.3; this.g = 0.9; this.kick = 0; this.fall = null; this.n = 0; },
    act: function () { if (this.fall) return; this.kick = 0.2; syn("whoosh", 0.25, 1.2); if (this.u > 0.82 && this.v > 0) { var pf = this.u > 0.9; this.v = -(1.15 + Math.min(0.5, this.n * 0.03)); this.n++; smp("punch", 0.35, 1.3); this.good(pf ? 2 : 1, this.cx - 25, this.H * 0.4, pf); } else { smp("error", 0.25); this.hurt(); } },
    step: function (dt) {
      this.kick = Math.max(0, this.kick - dt); if (this.fall) { var f = this.fall; f.vy += 900 * dt; f.y += f.vy * dt; f.x += f.vx * dt; if (f.y > this.H + 40) { this.fall = null; this.u = 0.1; this.v = 0.2; } return; }
      this.v += this.g * (1 + Math.min(1, this.t * 0.01)) * dt; this.u += this.v * dt; if (this.u < 0) { this.u = 0; this.v = Math.abs(this.v) * 0.3; smp("wood", 0.15, 1.6); }
      if (Math.floor(this.u * 12) !== Math.floor((this.u - this.v * dt) * 12)) syn("step", 0.06, 1.6);
      if (this.u >= 1) { var p = this.pos(1); this.fall = { x: p.x, y: p.y, vx: 160, vy: 0 }; syn("whoosh", 0.3, 0.7); this.hurt(); }
    },
    pos: function (u) { var x0 = 40, y0 = this.H * 0.26, x1 = this.W - 140, y1 = this.H * 0.56; return { x: x0 + (x1 - x0) * u, y: y0 + (y1 - y0) * u }; },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#a6dcf2"; c.fillRect(0, 0, W, H); art(c, "jp_cloud", W * 0.3, this.pt + 70, 110); var p0 = this.pos(0), p1 = this.pos(1);
      c.fillStyle = "#f2e2c4"; c.beginPath(); c.moveTo(p0.x - 20, p0.y + 40); c.lineTo(p1.x + 20, p1.y + 6); c.lineTo(p1.x + 20, H); c.lineTo(p0.x - 20, H); c.fill(); c.fillStyle = "#e3cfa8"; c.fillRect(p0.x - 20, p1.y + 30, p1.x - p0.x + 40, 6); c.fillStyle = "#3a78bf"; c.fillRect(60, p1.y + 50, 60, 70); c.fillRect(W - 220, p1.y + 50, 60, 70); c.fillStyle = "#8a5a33"; c.fillRect(W / 2 - 60, p1.y + 90, 50, H);
      c.fillStyle = "#b3322f"; c.beginPath(); c.moveTo(p0.x - 20, p0.y - 30); c.lineTo(p1.x + 20, p1.y - 30); c.lineTo(p1.x + 20, p1.y + 6); c.lineTo(p0.x - 20, p0.y + 40); c.fill(); c.strokeStyle = "#8f2522"; c.lineWidth = 2; for (i = 0; i < 12; i++) { var q0 = this.pos(i / 12); c.beginPath(); c.moveTo(q0.x, q0.y - 26); c.lineTo(q0.x, q0.y + 20); c.stroke(); }
      c.fillStyle = "#8f98a3"; c.fillRect(p1.x - 10, p1.y - 6, 40, 14); c.fillStyle = "rgba(255,210,63,0.35)"; var pz = this.pos(0.82); c.fillRect(pz.x, pz.y - 34, p1.x - pz.x + 10, 8);
      c.fillStyle = "#4e9a4a"; c.fillRect(0, H - this.pb - 20, W, H); person(c, this.kick > 0 ? "tn_m_kick" : "tn_m_idle", p1.x + 40, H - this.pb - 70, 110, true);
      var bp = this.fall ? { x: this.fall.x, y: this.fall.y } : this.pos(this.u); soccerBall(c, bp.x, bp.y - 34, 14, this.u * 30);
      if (!this.fall && this.v > 0 && this.u > 0.7 && this.u < 0.85) this.ghost(this.cx + 60, H - this.pb - 50, now);
    }
  }), "city", ["Tocá cuando llega a la canaleta", "Devolvela para arriba", "Perdés si se cae"]);

  /* N6. Helicóptero de rescate: mantené para bajar la escalera; la gente de los techos se agarra cuando llega */
  RG("helirescate", "Rescate en helicóptero", "Pasás sobre los techos: mantené apretado para bajar la escalera y soltá para subirla. La gente se agarra cuando la escalera llega a su techo; ojo con las antenas.", "#ffd23f", G("Helirescate", { jz: true, real: true, ctl: "hold",
    init: function () { this.hx = this.W * 0.35; this.hy = this.pt + 110; this.L = 30; this.off = 0; this.bs = []; this.nx = 0; for (var i = 0; i < 6; i++) this.addB(); },
    addB: function () { var h = rnd(140, 320); var nb = { x: this.nx + 60, w: rnd(100, 150), h: h, an: Math.random() < 0.25 ? 1 : 0, p: 0, c: ["#c27a5a", "#8a9aaa", "#b8a27a", "#7a8a6a"][Math.floor(Math.random() * 4)] }; if (!nb.an && Math.random() < 0.75) nb.p = 1; this.bs.push(nb); this.nx += rnd(150, 220); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01), i, v = 120 * k; this.off += v * dt; this.L += (this.holding ? 380 : -380) * dt; this.L = clamp(this.L, 30, this.H - this.pb - this.hy - 40); if (this.holding && Math.random() < dt * 6) syn("step", 0.05, 2);
      var ex = this.hx, ey = this.hy + this.L, gy = this.H - this.pb - 20;
      for (i = this.bs.length - 1; i >= 0; i--) { var b = this.bs[i], bx = b.x - this.off, top = gy - b.h; if (bx + b.w < -40) { this.bs.splice(i, 1); this.addB(); continue; }
        if (ex > bx && ex < bx + b.w) { if (b.p && ey > top - 45 && ey < top + 10) { b.p = 0; syn("cheer", 0.2); smp("confirm", 0.3); this.good(1, ex, top - 60, ey > top - 12); }
          if (b.an && ex > bx + b.w / 2 - 6 && ex < bx + b.w / 2 + 6 && ey > top - 50) { b.an = 0; this.L = 30; smp("metal", 0.5, 0.8); syn("crack", 0.4); this.hurt(); if (this.state !== "play") return; }
          if (ey > top + 4) { this.L = Math.max(30, top - this.hy - 2); } }
        if (b.p && bx + b.w < ex - 10 && !b.missed) { b.missed = 1; b.p = 0; syn("squeak", 0.25, 0.6); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, gy = H - this.pb - 20; c.fillStyle = "#ffb27a"; c.fillRect(0, 0, W, H); rbg(c, "bge_hills", W, H * 0.7, this.off * 0.2, "#ffb27a"); c.fillStyle = "#5d6570"; c.fillRect(0, gy, W, H);
      for (i = 0; i < this.bs.length; i++) { var b = this.bs[i], bx = b.x - this.off, top = gy - b.h; if (bx > W + 20) continue; c.fillStyle = b.c; c.fillRect(bx, top, b.w, b.h); c.fillStyle = "rgba(0,0,0,0.15)"; c.fillRect(bx, top, b.w, 8); c.fillStyle = "#ffe7a3"; for (var wy = top + 20; wy < gy - 20; wy += 34) for (var wx = bx + 12; wx < bx + b.w - 20; wx += 30) c.fillRect(wx, wy, 14, 18);
        if (b.an) { c.strokeStyle = "#3a4048"; c.lineWidth = 3; c.beginPath(); c.moveTo(bx + b.w / 2, top); c.lineTo(bx + b.w / 2, top - 50); c.moveTo(bx + b.w / 2 - 14, top - 40); c.lineTo(bx + b.w / 2 + 14, top - 40); c.moveTo(bx + b.w / 2 - 10, top - 28); c.lineTo(bx + b.w / 2 + 10, top - 28); c.stroke(); dot(c, bx + b.w / 2, top - 52, 4, "#ff4d6d"); }
        if (b.p) person(c, "tn_f_cheer" + (Math.floor(now / 300) % 2), bx + b.w * 0.3, top - 30, 60, false); }
      var ex = this.hx, ey = this.hy + this.L; c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.beginPath(); c.moveTo(ex - 8, this.hy + 20); c.lineTo(ex - 8, ey); c.moveTo(ex + 8, this.hy + 20); c.lineTo(ex + 8, ey); c.stroke(); for (var r = this.hy + 30; r < ey; r += 14) { c.beginPath(); c.moveTo(ex - 8, r); c.lineTo(ex + 8, r); c.stroke(); }
      c.save(); c.translate(this.hx, this.hy); c.globalAlpha = this.fadeA(); c.fillStyle = "#e23d3d"; c.beginPath(); c.ellipse(0, 0, 46, 22, 0, 0, TAU); c.fill(); c.fillRect(-90, -6, 50, 10); c.fillStyle = "#9fe3ff"; c.beginPath(); c.ellipse(20, -4, 18, 12, 0, 0, TAU); c.fill(); c.fillStyle = "#3a4048"; c.fillRect(-4, -30, 8, 10); var rw = Math.abs(Math.sin(now / 25)) * 80 + 10; c.fillRect(-rw, -32, rw * 2, 4); c.fillRect(-30, 20, 60, 4); c.restore(); c.globalAlpha = 1;
      if (Math.random() < 0.05) syn("engine", 0.03, 2.2);
      for (i = 0; i < this.bs.length; i++) { var b2 = this.bs[i], bx2 = b2.x - this.off; if (b2.p && bx2 > ex - 10 && bx2 < ex + 140 && ey < gy - b2.h - 40) { this.ghostHold(this.cx, H - this.pb - 40, now); break; } }
    }
  }), "city", ["Mantené: baja la escalera", "Rescatá a la gente", "Perdés si chocás una antena"]);

  /* N7. Ovillo: el gato persigue el ovillo; arrastrá para que no lo agarre cuando salta */
  RG("ovillo", "Ovillo", "El gato persigue el ovillo y salta para agarrarlo: arrastrá de costado para alejarlo justo cuando salta.", "#ff9f1c", G("Ovillo", { jz: true, real: true, ctl: "drag",
    init: function () { this.yx = this.cx + 60; this.tx = this.yx; this.gy = this.H - this.pb - 110; this.cx2 = 60; this.st = "walk"; this.tm = 0; this.tk = 0; this.ya = 0; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012); var old = this.yx; this.yx += (this.tx - this.yx) * Math.min(1, dt * 10); this.ya += (this.yx - old) / 20; this.tm += dt;
      if (this.st === "walk") { var d = this.yx - this.cx2; this.cx2 += Math.sign(d) * Math.min(Math.abs(d), 90 * k * dt); if (Math.abs(d) < 150 && this.tm > 0.8) { this.st = "crouch"; this.tm = 0; this.jx = this.yx; syn("squeak", 0.1, 0.6); } }
      else if (this.st === "crouch") { if (this.tm > 0.5 / Math.sqrt(k)) { this.st = "jump"; this.tm = 0; this.sx = this.cx2; this.jx = this.yx; syn("whoosh", 0.3, 1); } }
      else if (this.st === "jump") { var u = Math.min(1, this.tm / 0.35); this.cx2 = this.sx + (this.jx - this.sx) * u; if (u >= 1) { this.st = "walk"; this.tm = 0; if (Math.abs(this.yx - this.jx) < 40) { syn("squeak", 0.4, 1.3); smp("soft", 0.4); this.hurt(); if (this.state !== "play") return; } else { syn("thud", 0.2, 1.4); this.good(1, this.jx, this.gy - 90, Math.abs(this.yx - this.jx) > 120); } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#e9d8b6"; c.fillRect(0, 0, W, H); c.fillStyle = "#dcc79f"; for (i = 0; i < W; i += 60) c.fillRect(i, 0, 30, this.gy); c.fillStyle = "#8a5a33"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#c23b32"; c.beginPath(); c.ellipse(this.cx - 25, this.gy + 50, W * 0.45, 30, 0, 0, TAU); c.fill(); c.fillStyle = "#d94a3f"; c.beginPath(); c.ellipse(this.cx - 25, this.gy + 48, W * 0.4, 22, 0, 0, TAU); c.fill();
      c.fillStyle = "#3a78bf"; c.fillRect(W * 0.55, this.pt + 70, 120, 90); c.fillStyle = "#9fd3e8"; c.fillRect(W * 0.55 + 8, this.pt + 78, 104, 74);
      c.strokeStyle = "#ff4d6d"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.yx, this.gy - 2); c.quadraticCurveTo((this.yx + W - 60) / 2, this.gy + 20, W - 40, this.gy - 4); c.stroke();
      c.save(); c.translate(this.yx, this.gy - 18); c.rotate(this.ya); dot(c, 0, 0, 18, "#ff4d6d"); c.strokeStyle = "#c23b5a"; c.lineWidth = 2; for (i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 18, i * 0.8, i * 0.8 + 2); c.stroke(); } c.restore();
      var cy = this.gy - 24 - (this.st === "jump" ? Math.sin(Math.min(1, this.tm / 0.35) * PI) * 70 : 0), sq = this.st === "crouch" ? 0.8 : 1, fl = this.yx < this.cx2 ? -1 : 1; c.save(); c.translate(this.cx2, cy); c.scale(fl, sq); c.globalAlpha = 1;
      c.fillStyle = "#6f747c"; c.beginPath(); c.ellipse(-6, 6, 30, 15, 0, 0, TAU); c.fill(); c.strokeStyle = "#6f747c"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(-32, 4); c.quadraticCurveTo(-50, -14 + Math.sin(now / 120) * 6, -44, -26); c.stroke(); c.fillRect(-26, 12, 6, 14); c.fillRect(12, 12, 6, 14);
      dot(c, 24, -6, 16, "#6f747c"); c.fillStyle = "#6f747c"; c.beginPath(); c.moveTo(12, -14); c.lineTo(14, -30); c.lineTo(22, -18); c.moveTo(34, -14); c.lineTo(34, -30); c.lineTo(26, -18); c.fill(); dot(c, 20, -8, 3.5, "#c7f2a4"); dot(c, 30, -8, 3.5, "#c7f2a4"); dot(c, 20, -8, 1.5, "#1b1e24"); dot(c, 30, -8, 1.5, "#1b1e24"); dot(c, 26, -1, 2.5, "#ff8fab"); c.restore();
      if (this.st === "crouch") { c.strokeStyle = "rgba(255,77,109,0.6)"; c.lineWidth = 3; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(this.cx2, this.gy - 30); c.quadraticCurveTo((this.cx2 + this.jx) / 2, this.gy - 120, this.jx, this.gy - 20); c.stroke(); c.setLineDash([]); this.ghostDrag(H - this.pb - 30, now, true); }
    }
  }), "build", ["Arrastrá de costado", "Alejá el ovillo cuando salta", "Perdés si el gato lo agarra"]);

  /* N8. Wheelie: mantené para levantar la rueda de adelante; que no se caiga para atrás ni toque el piso */
  RG("wheelie", "Wheelie", "Mantené apretado para levantar la rueda de adelante y soltá para bajarla. Andá en una rueda el mayor tiempo posible sin irte para atrás.", "#ff4d6d", G("Wheelie", { jz: true, real: true, ctl: "hold",
    init: function () { this.a = 0; this.av = 0; this.off = 0; this.tk = 0; this.gy = this.H - this.pb - 120; this.bump = 0; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012); this.off += 220 * dt; this.bump -= dt; if (this.bump <= 0) { this.bump = rnd(0.8, 2) / k; this.av += rnd(-0.6, 0.9) * k; syn("thud", 0.08, 1.4); }
      this.av += ((this.holding ? 3.6 : -3.0) + Math.sin(this.a) * 2.2) * dt; this.av *= Math.pow(0.5, dt); this.a += this.av * dt;
      if (this.a < 0) { if (this.av < -0.8) syn("thud", 0.2, 1); this.a = 0; this.av = 0; }
      var up = this.a > 0.35 && this.a < 1.2; if (up) { this.tk += dt; if (this.tk > 0.6) { this.tk = 0; this.good(1, this.W * 0.4, this.gy - 160, this.a > 0.6 && this.a < 1.0); syn("ding", 0.12, 1.2 + this.a * 0.3); } }
      if (this.a > 1.45) { syn("crack", 0.4); smp("metal", 0.4, 0.7); this.hurt(); if (this.state !== "play") return; this.a = 0; this.av = 0; }
      if (Math.random() < dt * 6) syn("engine", 0.03, 1.2 + this.a);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#bde3f2"; c.fillRect(0, 0, W, H); rbg(c, "bge_hills", W, this.gy, this.off * 0.2, "#bde3f2"); c.fillStyle = "#5d6570"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#ffffff"; for (i = 0; i < 8; i++) c.fillRect(((i * 90 - this.off) % (W + 90) + W + 90) % (W + 90) - 45, this.gy + 40, 46, 5);
      var gw = W - 110; c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(20, this.pt + 24, gw, 8); c.fillStyle = "rgba(61,220,132,0.7)"; c.fillRect(20 + gw * 0.35 / 1.45, this.pt + 24, gw * 0.85 / 1.45, 8); c.fillStyle = "rgba(255,77,109,0.7)"; c.fillRect(20 + gw * 1.2 / 1.45, this.pt + 24, gw * 0.25 / 1.45, 8); c.fillStyle = "#ffffff"; c.fillRect(20 + gw * Math.min(1, this.a / 1.45) - 2, this.pt + 18, 4, 20);
      var rx = W * 0.32, ry = this.gy - 22; c.save(); c.translate(rx, ry); c.rotate(-this.a); var wa = this.off / 22; for (var s = 0; s <= 1; s++) { var wx = s * 70; c.strokeStyle = "#2b2d33"; c.lineWidth = 4; c.beginPath(); c.arc(wx, 0, 22, 0, TAU); c.stroke(); c.lineWidth = 1.5; for (var q = 0; q < 4; q++) { c.beginPath(); c.moveTo(wx + Math.cos(wa + q) * 22, Math.sin(wa + q) * 22); c.lineTo(wx - Math.cos(wa + q) * 22, -Math.sin(wa + q) * 22); c.stroke(); } }
      c.strokeStyle = "#ff4d6d"; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(26, -28); c.lineTo(52, -28); c.lineTo(70, 0); c.moveTo(26, -28); c.lineTo(34, 0); c.lineTo(0, 0); c.moveTo(52, -28); c.lineTo(58, -42); c.stroke();
      c.strokeStyle = "#2b2d33"; c.lineWidth = 6; c.beginPath(); c.moveTo(24, -44); c.lineTo(34, -6); c.stroke(); c.strokeStyle = "#3a78bf"; c.lineWidth = 10; c.beginPath(); c.moveTo(22, -44); c.lineTo(40, -70); c.stroke(); c.lineWidth = 5; c.beginPath(); c.moveTo(38, -66); c.lineTo(58, -44); c.stroke(); dot(c, 44, -80, 9, "#f0c8a0"); c.fillStyle = "#ffd23f"; c.beginPath(); c.ellipse(42, -84, 11, 6, -0.3, PI, 0); c.fill(); c.restore();
      if (this.a < 0.3) this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "road", ["Mantené: sube la rueda", "Andá en una rueda", "Perdés si te vas para atrás"]);

  /* N9. Anillos: los anillos giran con un hueco; tocá para soltar la bolita cuando el hueco está abajo */
  RG("anillos", "Anillos", "La bolita está adentro de anillos que giran: tocá para que caiga al siguiente justo cuando el hueco pasa por abajo.", "#4dc3ff", G("Anillos", { jz: true, real: true, noRamp: true,
    init: function () { this.ox = this.cx - 25; this.oy = this.H * 0.48; this.rs = []; for (var i = 0; i < 5; i++) this.rs.push(this.mkR(i)); this.lvl = 0; this.drop = null; this.cd = 0; },
    mkR: function (i) { return { r: 40 + i * 34, a: rnd(0, TAU), w: rnd(0.9, 1.8) * (i % 2 ? -1 : 1), gap: 0.7 - i * 0.04, c: ["#ff4d6d", "#ffd23f", "#3ddc84", "#4dc3ff", "#c77dff"][i % 5] }; },
    open: function (R) { var g = ((PI / 2 - R.a) % TAU + TAU) % TAU; return g < R.gap || g > TAU - 0.0 && false; },
    act: function () { if (this.drop || this.cd > 0) return; var R = this.rs[this.lvl], g = ((PI / 2 - R.a) % TAU + TAU) % TAU; var off = Math.min(g, TAU - g); var ok = g <= R.gap; this.drop = { from: this.lvl, t: 0, ok: ok }; syn("whoosh", 0.2, 1.6); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01), i; this.cd = Math.max(0, this.cd - dt); for (i = 0; i < this.rs.length; i++) this.rs[i].a += this.rs[i].w * k * dt;
      if (this.drop) { this.drop.t += dt; if (this.drop.t > 0.18) { if (this.drop.ok) { this.lvl++; smp("pop", 0.3, 1 + this.lvl * 0.15); syn("ding", 0.2, 1 + this.lvl * 0.12); this.good(1, this.ox, this.oy - 40, false); if (this.lvl >= this.rs.length) { syn("cheer", 0.3); this.good(3, this.ox, this.oy - 80, true); this.lvl = 0; for (i = 0; i < this.rs.length; i++) this.rs[i] = this.mkR(i); } } else { smp("metal", 0.4, 1.2); syn("thud", 0.3, 1.3); this.cd = 0.4; this.hurt(); } this.drop = null; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, ox = this.ox, oy = this.oy; c.fillStyle = "#16233a"; c.fillRect(0, 0, W, H); for (i = 0; i < 30; i++) dot(c, (i * 89) % W, (i * 151) % H, 1.5, "#4a5a7a");
      for (i = 0; i < this.rs.length; i++) { var R = this.rs[i]; c.strokeStyle = i < this.lvl ? "rgba(255,255,255,0.12)" : R.c; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.arc(ox, oy, R.r, R.a + R.gap / 2 + 0.08, R.a - R.gap / 2 - 0.08 + TAU); c.stroke(); }
      var br = this.lvl === 0 ? 0 : (this.rs[this.lvl - 1].r + (this.lvl < this.rs.length ? this.rs[this.lvl].r : this.rs[this.lvl - 1].r + 30)) / 2; if (this.drop && this.drop.ok) br += (this.rs[this.lvl].r - br + 17) * (this.drop.t / 0.18);
      var by = oy + (this.lvl === 0 && !this.drop ? 0 : br); dot(c, ox, by, 11, "#ffffff"); dot(c, ox - 3, by - 3, 4, "#e8f6ff");
      c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 2; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox, oy + 230); c.stroke(); c.setLineDash([]);
      var R2 = this.rs[this.lvl]; if (R2) { var g = ((PI / 2 - R2.a) % TAU + TAU) % TAU; if (g > R2.gap * 0.15 && g < R2.gap * 0.85) this.ghost(this.cx + 60, H - this.pb - 50, now); }
    }
  }), "space", ["Tocá cuando el hueco está abajo", "Pasá de anillo en anillo", "Perdés si choca"]);

  /* N10. Submarino: los barcos pasan arriba; tocá para lanzar el torpedo para arriba con tiempo para que los alcance */
  RG("submarino", "Submarino", "Los barcos pasan por arriba: tocá para lanzar un torpedo derecho para arriba, un poco antes de que el barco llegue.", "#2f7fb8", G("Submarino", { jz: true, real: true,
    init: function () { this.sx = this.cx - 25; this.sy = this.H - this.pb - 90; this.sea = this.pt + 170; this.ss = []; this.tp = []; this.sp = 0.5; this.bb = []; },
    act: function () { if (this.tp.length >= 1) return; this.tp.push({ y: this.sy - 40 }); syn("whoosh", 0.3, 0.6); syn("splash", 0.15, 1.8); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.5, 2.4) / k; var d = Math.random() < 0.5 ? 1 : -1; this.ss.push({ x: d > 0 ? -80 : this.W + 20, d: d, v: rnd(70, 120) * k, k: ["pi_ship2", "pi_ship3", "pi_ship6", "pi_ship8"][Math.floor(Math.random() * 4)], sink: 0 }); }
      for (i = this.tp.length - 1; i >= 0; i--) { var t = this.tp[i]; t.y -= 380 * dt; this.bb.push({ x: this.sx + rnd(-4, 4), y: t.y + 30, l: 0.6 }); if (t.y < this.sea + 10) { var hit = null; for (j = 0; j < this.ss.length; j++) { var s = this.ss[j]; if (!s.sink && Math.abs(s.x - this.sx) < 44) hit = s; } this.tp.splice(i, 1); if (hit) { hit.sink = 0.001; smp("boom", 0.6); syn("splash", 0.5, 0.7); this.burst(this.sx, this.sea, "#ff9f1c", 12); this.good(1, this.sx, this.sea - 60, Math.abs(hit.x - this.sx) < 12); } else { syn("splash", 0.3, 1.2); } } }
      for (i = this.ss.length - 1; i >= 0; i--) { var s2 = this.ss[i]; if (s2.sink) { s2.sink += dt; if (s2.sink > 1.2) this.ss.splice(i, 1); continue; } s2.x += s2.d * s2.v * dt; if (s2.x < -100 || s2.x > this.W + 40) { this.ss.splice(i, 1); syn("honk", 0.15, 0.5); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.bb.length - 1; i >= 0; i--) { this.bb[i].y -= 40 * dt; this.bb[i].l -= dt; if (this.bb[i].l <= 0) this.bb.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#bfe8f7"; c.fillRect(0, 0, W, this.sea); art(c, "jp_cloud", W * 0.3, this.pt + 60, 100);
      for (i = 0; i < 6; i++) { var u = i / 6; c.fillStyle = "rgb(" + Math.round(50 - 30 * u) + "," + Math.round(130 - 80 * u) + "," + Math.round(190 - 100 * u) + ")"; c.fillRect(0, this.sea + (H - this.sea) * u, W, (H - this.sea) / 6 + 1); }
      for (i = 0; i < this.ss.length; i++) { var s = this.ss[i]; c.save(); c.translate(s.x, this.sea - 20 + (s.sink ? s.sink * 60 : Math.sin(now / 300 + i) * 3)); c.rotate(s.sink ? s.sink * 0.6 * s.d : 0); c.globalAlpha = s.sink ? 1 - s.sink / 1.2 : 1; c.scale(s.d, 1); var hc = ["#8a5a33", "#3a4048", "#c23b32", "#3a78bf"][s.k.charCodeAt(s.k.length - 1) % 4]; c.fillStyle = hc; c.beginPath(); c.moveTo(-44, 0); c.lineTo(44, 0); c.lineTo(32, 18); c.lineTo(-36, 18); c.fill(); c.fillStyle = "#ffffff"; c.fillRect(-44, -2, 88, 5); c.fillStyle = "#e8e1d4"; c.fillRect(-20, -22, 34, 20); c.fillStyle = "#3a4048"; c.fillRect(-14, -16, 6, 6); c.fillRect(0, -16, 6, 6); c.fillStyle = "#c23b32"; c.fillRect(4, -36, 8, 14); c.restore(); } c.globalAlpha = 1;
      c.fillStyle = "rgba(255,255,255,0.6)"; for (i = 0; i < W; i += 30) c.fillRect(i + Math.sin(now / 300 + i) * 5, this.sea - 2, 18, 4);
      for (i = 0; i < this.bb.length; i++) { c.strokeStyle = "rgba(255,255,255," + this.bb[i].l + ")"; c.lineWidth = 1.5; c.beginPath(); c.arc(this.bb[i].x, this.bb[i].y, 4, 0, TAU); c.stroke(); }
      for (i = 0; i < this.tp.length; i++) { var t = this.tp[i]; c.fillStyle = "#3a4048"; c.fillRect(this.sx - 5, t.y, 10, 30); c.beginPath(); c.arc(this.sx, t.y, 5, PI, 0); c.fill(); }
      c.save(); c.translate(this.sx, this.sy); c.globalAlpha = this.fadeA(); c.fillStyle = "#ffd23f"; c.beginPath(); c.ellipse(0, 0, 70, 26, 0, 0, TAU); c.fill(); c.fillRect(-16, -44, 34, 26); c.fillRect(4, -64, 6, 22); c.fillRect(4, -66, 18, 6); c.fillStyle = "#3a78bf"; for (i = -1; i <= 1; i++) dot(c, i * 26, 0, 8, "#3a78bf"); dot(c, -26, 0, 5, "#9fe3ff"); dot(c, 0, 0, 5, "#9fe3ff"); dot(c, 26, 0, 5, "#9fe3ff"); c.restore(); c.globalAlpha = 1;
      var T = (this.sy - 40 - this.sea - 10) / 380; for (i = 0; i < this.ss.length; i++) { var s3 = this.ss[i]; if (!s3.sink && Math.abs(s3.x + s3.d * s3.v * T - this.sx) < 16) { this.ghost(this.cx + 60, H - this.pb - 30, now); break; } }
    }
  }), "sea", ["Tocá para lanzar el torpedo", "Antes de que pase el barco", "Perdés si se escapa uno"]);
