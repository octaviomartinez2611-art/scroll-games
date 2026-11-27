  /* ---------- 150 juegos nuevos, tanda H ---------- */

  /* H1. Cuerda floja: el equilibrista camina solo y se tambalea; tocá del lado contrario para enderezarlo */
  RG("cuerdafloja", "Cuerda floja", "El equilibrista camina solo y se tambalea: tocá del lado contrario para enderezarlo.", "#c77dff", G("CuerdaFloja", { jz: true, real: true,
    init: function () { this.a = 0.05; this.av = 0; this.off = 0; this.ry = this.H * 0.5; this.tk = 0; },
    act: function (x) { var s = x < this.W / 2 - 25 ? -1 : 1; this.av += s * 0.9; syn("whoosh", 0.2, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012); this.av += (Math.sin(this.a) * 3.2 * k + Math.sin(this.t * 1.7) * 0.5 * k) * dt; this.av *= Math.pow(0.6, dt); this.a += this.av * dt; this.off += 60 * dt;
      if (Math.abs(this.a) > 0.9) { syn("whoosh", 0.5, 0.6); syn("thud", 0.4, 0.7); this.hurt(); if (this.state !== "play") return; this.a = 0.05 * (Math.random() < 0.5 ? -1 : 1); this.av = 0; }
      this.tk += dt; if (this.tk > 1.3) { this.tk = 0; this.add(1); syn("crowd", 0.08); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; nightCity(c, W, H, H, 5); c.fillStyle = "rgba(255,240,170,0.12)"; c.beginPath(); c.moveTo(W * 0.4, 0); c.lineTo(W * 0.2, H); c.lineTo(W * 0.6, H); c.fill();
      c.fillStyle = "#5d6570"; c.fillRect(0, this.ry, 30, H); c.fillRect(W - 80, this.ry, 30, H); c.strokeStyle = "#e8e8e8"; c.lineWidth = 3; c.beginPath(); c.moveTo(15, this.ry); c.quadraticCurveTo(W / 2 - 25, this.ry + 18, W - 65, this.ry); c.stroke();
      var px = this.cx - 25, py = this.ry + 14; c.save(); c.translate(px, py); c.rotate(this.a); c.strokeStyle = "#c98a4b"; c.lineWidth = 4; c.beginPath(); c.moveTo(-110, -60); c.lineTo(110, -60); c.stroke(); dot(c, -110, -60, 7, "#ff4d6d"); dot(c, 110, -60, 7, "#ff4d6d"); c.globalAlpha = this.fadeA(); art(c, "tn_m_walk" + (Math.floor(now / 200) % 4), 0, -46, 92); c.restore(); c.globalAlpha = 1;
      c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 20, W - 110, 10); c.fillStyle = Math.abs(this.a) > 0.55 ? "#ff4d6d" : "#3ddc84"; c.fillRect(20 + (W - 110) / 2, this.pt + 20, (W - 110) / 2 * this.a / 0.9, 10);
      if (Math.abs(this.a) > 0.25) this.ghost(this.a > 0 ? W * 0.2 : W * 0.65, H - this.pb - 40, now);
    }
  }), "circus", ["Tocá del otro lado", "Enderezá al equilibrista", "Perdés si se cae"]);

  /* H2. Colinas: mantené para bajar fuerte por las lomas y soltá para volar en la subida */
  RG("colinas", "Colinas", "Mantené apretado en las bajadas para tomar velocidad y soltá en las subidas para volar lejos.", "#ff9f1c", G("Colinas", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = 0; this.vx = 220; this.y = 0; this.vy = 0; this.air = false; this.cam = 0; this.ph = rnd(0, 6); this.lp = synLoop("wind"); this.lastD = 0; },
    hy: function (x) { return this.H * 0.62 + Math.sin(x * 0.006 + this.ph) * 90 + Math.sin(x * 0.0023) * 50; },
    step: function (dt) {
      var g = 900 + (this.holding ? 1800 : 0); this.lp.set(0.03 + this.vx / 8000, 0.8 + this.vx / 600);
      if (!this.air) { var s = (this.hy(this.x + 2) - this.hy(this.x - 2)) / 4, ang = Math.atan(s); this.vx += Math.sin(ang) * g * dt * Math.cos(ang); this.vx = clamp(this.vx, 120, 900); this.x += this.vx * dt * Math.cos(ang); this.y = this.hy(this.x); var s2 = (this.hy(this.x + 2) - this.hy(this.x - 2)) / 4; if (s2 < s - 0.02 && !this.holding && this.vx > 280 && s < 0) { this.air = true; this.vy = s * this.vx * 0.9; syn("whoosh", 0.4, 0.8); } }
      else { this.vy += g * dt; this.x += this.vx * dt; this.y += this.vy * dt; var gy = this.hy(this.x); if (this.y >= gy) { var sl = (this.hy(this.x + 2) - this.hy(this.x - 2)) / 4, good = sl > -0.05 || this.vy < 300; this.air = false; this.y = gy; if (sl > 0.05) { this.vx += 80; syn("thud", 0.3, 1.2); smp("select", 0.3, 1.4); this.good(1, this.x - this.cam, gy - 60, false); } else { this.vx *= 0.7; syn("thud", 0.5, 0.8); } } }
      this.cam = this.x - this.W * 0.3; this.vx *= Math.pow(0.97, dt);
      var d = Math.floor(this.x / 600); if (d > this.lastD) { this.lastD = d; this.add(1); }
      this.tk = (this.tk || 0) + dt; if (this.vx < 140) { this.slow = (this.slow || 0) + dt; if (this.slow > 1.5) { this.slow = 0; smp("error", 0.4); this.hurt(); this.vx = 260; } } else this.slow = 0;
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#ffcf8a"; c.fillRect(0, 0, W, H); dot(c, W * 0.7, this.pt + 90, 50, "#fff3c4"); rbg(c, "bge_hills", W, H * 0.8, this.cam * 0.2);
      c.fillStyle = "#e0a85a"; c.beginPath(); c.moveTo(0, H); for (var x = 0; x <= W; x += 8) c.lineTo(x, this.hy(x + this.cam)); c.lineTo(W, H); c.fill(); c.fillStyle = "#c98a4b"; c.beginPath(); c.moveTo(0, H); for (x = 0; x <= W; x += 8) c.lineTo(x, this.hy(x + this.cam) + 30); c.lineTo(W, H); c.fill();
      for (i = 0; i < 6; i++) { var cx = ((i * 220 - this.cam) % (W + 300) + W + 300) % (W + 300) - 100; art(c, "pr_cactus", cx, this.hy(cx + this.cam) - 20, 36); }
      var sl = (this.hy(this.x + 2) - this.hy(this.x - 2)) / 4, ang = this.air ? Math.atan2(this.vy, this.vx) : Math.atan(sl); c.save(); c.translate(this.x - this.cam, this.y - 16); c.rotate(ang); c.globalAlpha = this.fadeA(); art(c, "an_chick", 0, 0, 44); if (this.holding && !this.air) { c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(-36, 10, 20, 3); c.fillRect(-46, 4, 14, 3); } c.restore(); c.globalAlpha = 1;
      this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "desert", ["Mantené en las bajadas", "Soltá en las subidas para volar", "Perdés si te quedás sin velocidad"]);

  /* H3. Puntito láser: el gato persigue el punto; tocá en otro lado para moverlo antes de que lo agarre */
  RG("gato2", "Puntito láser", "El gato persigue el punto rojo: tocá en otro lado para moverlo antes de que lo agarre. Cada salto que esquivás suma.", "#ff4d6d", G("Gato2", { jz: true, real: true,
    init: function () { this.dx = this.cx + 60; this.dy = this.cy; this.cx3 = 60; this.cy3 = this.H - this.pb - 120; this.st13 = "chase"; this.tm = 0; this.jt = 0; },
    act: function (x, y) { this.dx = clamp(x, 30, this.W - 80); this.dy = clamp(y, this.pt + 60, this.H - this.pb - 60); syn("zap", 0.12, 2); },
    step: function (dt) {
      var k = 1 + Math.min(1.4, this.t * 0.015); this.tm += dt;
      if (this.st13 === "chase") { var dx = this.dx - this.cx3, dy = this.dy - this.cy3, d = Math.hypot(dx, dy); var v = 140 * k; this.cx3 += dx / (d || 1) * Math.min(d, v * dt); this.cy3 += dy / (d || 1) * Math.min(d, v * dt); if (d < 120 && this.tm > 0.6) { this.st13 = "crouch"; this.tm = 0; this.jx = this.dx; this.jy = this.dy; syn("squeak", 0.2, 0.7); } }
      else if (this.st13 === "crouch") { if (this.tm > 0.45 / Math.sqrt(k)) { this.st13 = "jump"; this.tm = 0; this.sx = this.cx3; this.sy = this.cy3; } }
      else if (this.st13 === "jump") { var p = Math.min(1, this.tm / 0.3); this.cx3 = this.sx + (this.jx - this.sx) * p; this.cy3 = this.sy + (this.jy - this.sy) * p; if (p >= 1) { this.st13 = "chase"; this.tm = 0; if (Math.hypot(this.dx - this.jx, this.dy - this.jy) < 34) { syn("squeak", 0.5, 1.4); smp("punch", 0.3); this.hurt(); if (this.state !== "play") return; this.dx = rnd(40, this.W - 90); this.dy = rnd(this.pt + 80, this.H - this.pb - 80); } else { syn("thud", 0.3, 1.3); this.add(1); } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#c98a4b"; c.fillRect(0, 0, W, H); c.fillStyle = "#b5793f"; for (var y = 0; y < H; y += 40) c.fillRect(0, y, W, 3); for (var x = 0; x < W; x += 120) for (y = 0; y < H; y += 80) c.fillRect(x + ((y / 40) % 2) * 60, y, 3, 40);
      c.fillStyle = "#4a90d9"; c.beginPath(); c.ellipse(W * 0.4, H * 0.55, 110, 60, 0, 0, TAU); c.fill(); c.fillStyle = "#3a78bf"; c.beginPath(); c.ellipse(W * 0.4, H * 0.55, 90, 45, 0, 0, TAU); c.fill();
      if (this.st13 === "crouch") { c.strokeStyle = "rgba(255,77,109,0.6)"; c.lineWidth = 3; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(this.cx3, this.cy3); c.lineTo(this.jx, this.jy); c.stroke(); c.setLineDash([]); }
      dot(c, this.dx, this.dy, 12, "rgba(255,40,60,0.35)"); dot(c, this.dx, this.dy, 6, "#ff2a3d"); dot(c, this.dx - 2, this.dy - 2, 2, "#ffd0d6");
      var s = this.st13 === "crouch" ? 0.85 : (this.st13 === "jump" ? 1.15 : 1); c.save(); c.translate(this.cx3, this.cy3); c.scale(this.dx < this.cx3 ? -1 : 1, s); c.fillStyle = "#ff9f1c"; c.beginPath(); c.ellipse(-8, 8, 30, 16, 0, 0, TAU); c.fill(); c.strokeStyle = "#ff9f1c"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(-34, 6); c.quadraticCurveTo(-54, -10 + Math.sin(now / 150) * 8, -46, -24); c.stroke(); c.fillStyle = "#e07b00"; c.fillRect(-26, 18, 6, 12); c.fillRect(8, 18, 6, 12); c.restore();
      c.save(); c.translate(this.cx3 + (this.dx < this.cx3 ? -24 : 24), this.cy3 - 8); dot(c, 0, 0, 18, "#ff9f1c"); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(-16, -6); c.lineTo(-12, -24); c.lineTo(-4, -12); c.moveTo(16, -6); c.lineTo(12, -24); c.lineTo(4, -12); c.fill(); dot(c, -6, -2, 4, "#2b2d33"); dot(c, 6, -2, 4, "#2b2d33"); dot(c, 0, 6, 3, "#ff5f8a"); c.restore();
      if (this.st13 === "crouch") this.ghost(this.dx > W / 2 ? W * 0.2 : W * 0.65, this.dy, now);
    }
  }), "garden", ["Tocá en otro lado", "Mové el punto rojo", "Perdés si el gato lo agarra"]);

  /* H4. Mortal: saltás la rampa con la bici; mantené para girar en el aire y soltá para caer derecho */
  RG("mortal", "Mortal", "Saltás la rampa con la bici: mantené apretado para dar vueltas en el aire y soltá para caer con las ruedas abajo.", "#ff4d6d", G("Mortal", { jz: true, real: true, noRamp: true, ctl: "hold",
    init: function () { this.gy = this.H - this.pb - 90; this.reset5(); },
    reset5: function () { this.x = -40; this.y = this.gy - 10; this.vx = 300; this.vy = 0; this.a = 0; this.ph = "run"; this.tm = 0; this.rot = 0; this.rmpX = this.W * 0.3; },
    step: function (dt) {
      this.tm += dt;
      if (this.ph === "run") { this.x += this.vx * dt; var rh = 0; if (this.x > this.rmpX - 80 && this.x < this.rmpX) { rh = (this.x - (this.rmpX - 80)) * 0.9; this.a = -0.7; } this.y = this.gy - 10 - rh; if (this.x >= this.rmpX) { this.ph = "air"; this.vy = -620; this.vx = 220; syn("whoosh", 0.4, 0.8); } return; }
      if (this.ph === "air") { this.vy += 1000 * dt; this.x += this.vx * dt; this.y += this.vy * dt; if (this.holding) { this.a += 7 * dt; this.rot += 7 * dt; if (Math.random() < dt * 6) syn("whoosh", 0.1, 1.6); } if (this.y >= this.gy - 10) { this.y = this.gy - 10; var aa = ((this.a % TAU) + TAU) % TAU, d = Math.min(aa, TAU - aa); this.ph = "land"; this.tm = 0; if (d < 0.45) { var flips = Math.floor((this.rot + 0.5) / TAU); syn("thud", 0.4, 1.1); if (flips > 0) { syn("cheer", 0.3); this.good(1 + flips, this.x, this.y - 70, flips > 1); } else this.good(1, this.x, this.y - 70, false); } else { syn("crack", 0.5, 0.7); syn("thud", 0.6, 0.6); this.hurt(); } } return; }
      if (this.ph === "land") { this.x += 120 * dt * Math.max(0, 1 - this.tm); if (this.tm > 1) this.reset5(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rbg(c, "pr_bg_colored_land", W, H, 0, "#cfeaf7"); c.fillStyle = "#c98a4b"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#a8743f"; c.fillRect(0, this.gy, W, 6);
      c.fillStyle = "#8a5a33"; c.beginPath(); c.moveTo(this.rmpX - 80, this.gy); c.lineTo(this.rmpX, this.gy - 72); c.lineTo(this.rmpX, this.gy); c.fill(); c.fillStyle = "#ffd23f"; c.fillRect(this.rmpX - 4, this.gy - 76, 8, 6);
      c.save(); c.translate(this.x, this.y - 20); c.rotate(this.ph === "land" && this.tm > 0 && this.vy > 0 ? 0 : this.a); c.globalAlpha = this.fadeA(); c.strokeStyle = "#2b2d33"; c.lineWidth = 4; c.beginPath(); c.arc(-20, 14, 13, 0, TAU); c.arc(20, 14, 13, 0, TAU); c.stroke(); c.strokeStyle = "#ff4d6d"; c.lineWidth = 5; c.beginPath(); c.moveTo(-20, 14); c.lineTo(0, 0); c.lineTo(20, 14); c.moveTo(0, 0); c.lineTo(-6, 14); c.lineTo(-20, 14); c.moveTo(0, 0); c.lineTo(14, -10); c.stroke(); art(c, "tn_m_jump", -2, -26, 52); c.restore(); c.globalAlpha = 1;
      if (this.ph === "air") this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "court", ["Mantené para girar", "Soltá para caer derecho", "Perdés si caés de cabeza"]);

  /* H5. Rally: mantené para acelerar; en las curvas rojas tenés que ir despacio */
  RG("rally", "Rally", "Mantené apretado para acelerar. En los carteles rojos de curva soltá para ir despacio o te vas afuera.", "#ffd23f", G("Rally", { jz: true, real: true, ctl: "hold",
    init: function () { this.v = 0; this.off = 0; this.curv = []; this.nx = 600; this.lp = synLoop("engine"); this.spin = 0; this.py = this.H * 0.68; },
    step: function (dt) {
      var i; if (this.spin > 0) { this.spin -= dt; this.v = Math.max(0, this.v - 400 * dt); } else this.v += (this.holding ? 260 : -200) * dt; this.v = clamp(this.v, 0, 520); this.off += this.v * dt; this.lp.set(0.03 + this.v / 9000, 0.6 + this.v / 300);
      while (this.nx < this.off + this.H * 2) { this.curv.push({ wy: this.nx, len: rnd(120, 200), lim: rnd(200, 260) }); this.nx += rnd(500, 800); }
      for (i = this.curv.length - 1; i >= 0; i--) { var c2 = this.curv[i], sy = this.py - (c2.wy - this.off); if (sy < this.py && sy > this.py - c2.len) { if (this.v > c2.lim && !c2.bad && this.spin <= 0) { c2.bad = 1; this.spin = 1; syn("sizzle", 0.6, 0.6); syn("thud", 0.5); this.hurt(); if (this.state !== "play") return; } } if (!c2.ok && sy - c2.len > this.py) { c2.ok = 1; if (!c2.bad) { syn("ding", 0.25); this.good(1, this.W / 2 - 25, this.py - 80, false); } } if (sy - c2.len > this.H + 40) this.curv.splice(i, 1); }
      this.dist = (this.dist || 0) + this.v * dt; if (this.dist > 700) { this.dist -= 700; this.add(1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "rc_grass", 0, 0, W, H, 128, this.off); var rx = W * 0.18, rw = W * 0.5;
      for (i = 0; i < this.curv.length; i++) { var c2 = this.curv[i], sy = this.py - (c2.wy - this.off); c.fillStyle = "rgba(255,77,109,0.2)"; c.fillRect(rx - 20, sy - c2.len, rw + 40, c2.len); }
      var im = ART.rc_road; if (okImg(im)) { var t = 128, sw = im.naturalWidth, sh = im.naturalHeight, oy = this.off % t; for (var y = -t + oy; y < H; y += t) { c.drawImage(im, 0, 0, sw * 0.35, sh, rx, y, t * 0.35, t + 0.5); for (var x = rx + t * 0.35; x < rx + rw - t * 0.35; x += t * 0.3) c.drawImage(im, sw * 0.35, 0, sw * 0.3, sh, x, y, Math.min(t * 0.3, rx + rw - t * 0.35 - x) + 0.5, t + 0.5); c.drawImage(im, sw * 0.65, 0, sw * 0.35, sh, rx + rw - t * 0.35, y, t * 0.35, t + 0.5); } }
      for (i = 0; i < this.curv.length; i++) { var c3 = this.curv[i], sy2 = this.py - (c3.wy - this.off); var bx = rx + rw + 26, by = sy2 + 40; c.fillStyle = "#5d6570"; c.fillRect(bx - 2, by, 4, 30); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(bx, by - 20); c.lineTo(bx + 18, by); c.lineTo(bx, by + 20 - 20 + 20); c.lineTo(bx - 18, by); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(bx - 6, by - 6); c.lineTo(bx + 6, by); c.lineTo(bx - 6, by + 6); c.fill(); }
      var spd = this.v / 520; c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 20, 12, 120); var inC = false; for (i = 0; i < this.curv.length; i++) { var s3 = this.py - (this.curv[i].wy - this.off); if (s3 < this.py + 200 && s3 > this.py - this.curv[i].len) inC = this.curv[i].lim; } c.fillStyle = inC && this.v > inC ? "#ff4d6d" : "#3ddc84"; c.fillRect(20, this.pt + 140 - 120 * spd, 12, 120 * spd); if (inC) { c.fillStyle = "#ffffff"; c.fillRect(16, this.pt + 140 - 120 * inC / 520, 20, 3); }
      c.globalAlpha = this.fadeA(); art(c, "rc_car_red_1", rx + rw / 2, this.py, 58, null, this.spin > 0 ? this.spin * 12 : 0); c.globalAlpha = 1;
      this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "road", ["Mantené para acelerar", "En lo rojo, andá despacio", "Perdés si entrás rápido"]);

  /* H6. Escudos: caen meteoritos sobre las casas; tocá la casa para prenderle el escudo justo a tiempo */
  RG("escudos", "Escudos", "Caen meteoritos sobre las casas: tocá la casa para prenderle el escudo justo cuando llega. El escudo dura poco.", "#4dc3ff", G("Escudos", { jz: true, real: true,
    init: function () { this.n = 4; this.hw = (this.W - 70) / this.n; this.hs = []; for (var i = 0; i < this.n; i++) this.hs.push({ sh: 0, cd: 0 }); this.gy = this.H - this.pb - 100; this.ms = []; this.sp = 0.6; this.ex = []; },
    hx: function (i) { return 10 + this.hw * (i + 0.5); },
    act: function (x) { var i = clamp(Math.floor((x - 10) / this.hw), 0, this.n - 1), h = this.hs[i]; if (h.cd > 0) return; h.sh = 0.55; h.cd = 0.9; syn("zap", 0.25, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.013), i; for (i = 0; i < this.n; i++) { this.hs[i].sh = Math.max(0, this.hs[i].sh - dt); this.hs[i].cd = Math.max(0, this.hs[i].cd - dt); } this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.6, 1.1) / k; this.ms.push({ h: Math.floor(Math.random() * this.n), y: this.pt, v: rnd(160, 220) * k, rot: 0 }); }
      for (i = this.ms.length - 1; i >= 0; i--) { var m = this.ms[i]; m.y += m.v * dt; m.rot += dt * 3; if (m.y > this.gy - 90) { var h = this.hs[m.h]; this.ms.splice(i, 1); this.ex.push({ x: this.hx(m.h), y: this.gy - 90, t: 0, ok: h.sh > 0 }); if (h.sh > 0) { syn("thud", 0.4, 1.3); smp("metal", 0.3, 1.4); this.good(1, this.hx(m.h), this.gy - 140, false); } else { smp("boom", 0.6); syn("rumble", 0.4); this.hurt(); if (this.state !== "play") return; } } }
      for (i = this.ex.length - 1; i >= 0; i--) { this.ex[i].t += dt; if (this.ex[i].t > 0.4) this.ex.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#3b2a5a"; c.fillRect(0, 0, W, H); for (i = 0; i < 30; i++) c.fillRect((i * 83) % W, (i * 37) % (this.gy * 0.7), 2, 2); c.fillStyle = "#4e9a4a"; c.fillRect(0, this.gy, W, H);
      for (i = 0; i < this.n; i++) { var x = this.hx(i), h = this.hs[i]; c.fillStyle = ["#ffb3c6", "#ffd23f", "#9fd6f5", "#c7f2a4"][i]; c.fillRect(x - 32, this.gy - 50, 64, 50); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(x - 40, this.gy - 50); c.lineTo(x, this.gy - 84); c.lineTo(x + 40, this.gy - 50); c.fill(); c.fillStyle = "#8a5a33"; c.fillRect(x - 8, this.gy - 26, 16, 26); c.fillStyle = "#ffffff"; c.fillRect(x - 26, this.gy - 42, 12, 12); c.fillRect(x + 14, this.gy - 42, 12, 12);
        if (h.sh > 0) { c.fillStyle = "rgba(77,195,255,0.35)"; c.beginPath(); c.arc(x, this.gy - 30, 60, Math.PI, 0); c.fill(); c.strokeStyle = "#9fe3ff"; c.lineWidth = 4; c.stroke(); } else if (h.cd > 0) { c.fillStyle = "rgba(255,255,255,0.3)"; c.fillRect(x - 30, this.gy + 10, 60 * (1 - h.cd / 0.9), 5); } }
      for (i = 0; i < this.ms.length; i++) { var m = this.ms[i], mx = this.hx(m.h); c.strokeStyle = "rgba(255,159,28,0.4)"; c.lineWidth = 6; c.beginPath(); c.moveTo(mx, m.y - 50); c.lineTo(mx, m.y); c.stroke(); art(c, "ss_met_med1", mx, m.y, 40, null, m.rot); }
      for (i = 0; i < this.ex.length; i++) { var e = this.ex[i]; c.globalAlpha = 1 - e.t / 0.4; dot(c, e.x, e.y, 20 + e.t * 80, e.ok ? "#9fe3ff" : "#ff9f1c"); c.globalAlpha = 1; }
      var w = null; for (i = 0; i < this.ms.length; i++) if (!w || this.ms[i].y > w.y) w = this.ms[i]; if (w && w.y > this.gy - 260) this.ghost(this.hx(w.h), this.gy + 50, now);
    }
  }), "city", ["Tocá la casa", "Prendé el escudo justo", "Perdés si le pega un meteorito"]);

  /* H7. Araña: mantené para bajar por el hilo y soltá para subir; atrapá los bichos que pasan volando */
  RG("arana", "Araña", "Mantené apretado para bajar por el hilo y soltá para subir. Atrapá los bichos que pasan volando y esquivá las avispas.", "#3a3a46", G("Arana", { jz: true, real: true, ctl: "hold",
    init: function () { this.sx = this.cx - 25; this.sy = this.pt + 100; this.vy = 0; this.bs = []; this.sp = 0.6; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.vy += (this.holding ? 500 : -500) * dt; this.vy = clamp(this.vy, -260, 260); this.sy += this.vy * dt; var top = this.pt + 60, bot = this.H - this.pb - 60; if (this.sy < top) { this.sy = top; this.vy = 0; } if (this.sy > bot) { this.sy = bot; this.vy = 0; }
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.6, 1.1) / k; var d = Math.random() < 0.5 ? 1 : -1, bad = Math.random() < 0.3 && this.t > 3; this.bs.push({ x: d > 0 ? -30 : this.W + 30, y: rnd(top + 20, bot - 20), d: d, v: rnd(100, 150) * k, bad: bad, k: bad ? "pr_bee" : "pr_fly" }); }
      for (i = this.bs.length - 1; i >= 0; i--) { var b = this.bs[i]; b.x += b.d * b.v * dt; if (Math.hypot(b.x - this.sx, b.y - this.sy) < 34) { this.bs.splice(i, 1); if (b.bad) { if (this.invuln <= 0) { syn("buzz", 0.5, 1.2); this.hurt(); if (this.state !== "play") return; } } else { syn("slurp", 0.3, 1.3); this.good(1, this.sx, this.sy - 30, false); } continue; } if (b.x < -60 || b.x > this.W + 60) this.bs.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colorforest", W, H, 0, "#a6e3c9"); c.fillStyle = "rgba(20,40,30,0.3)"; c.fillRect(0, 0, W, H); c.fillStyle = "#5d4630"; c.fillRect(0, this.pt + 20, W, 16);
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 1; for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(W - 70, this.pt + 36); c.lineTo(W - 70 - Math.cos(i * 0.3) * 160, this.pt + 36 + Math.sin(i * 0.3) * 160); c.stroke(); } for (var r = 40; r < 160; r += 30) { c.beginPath(); c.arc(W - 70, this.pt + 36, r, Math.PI / 2, Math.PI); c.stroke(); }
      for (i = 0; i < this.bs.length; i++) { var b = this.bs[i]; c.save(); c.translate(b.x, b.y); c.scale(-b.d, 1); art(c, Math.floor(now / 70) % 2 ? b.k : b.k + "_move", 0, 0, 40); c.restore(); }
      c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(this.sx, this.pt + 36); c.lineTo(this.sx, this.sy - 14); c.stroke();
      c.save(); c.translate(this.sx, this.sy); c.globalAlpha = this.fadeA(); c.strokeStyle = "#2b2d33"; c.lineWidth = 3; for (var q = 0; q < 4; q++) { var a = (q - 1.5) * 0.4, wg = Math.sin(now / 100 + q) * 0.15; c.beginPath(); c.moveTo(0, 0); c.lineTo(-22, -6 + q * 6 + wg * 10); c.lineTo(-28, 6 + q * 6); c.moveTo(0, 0); c.lineTo(22, -6 + q * 6 - wg * 10); c.lineTo(28, 6 + q * 6); c.stroke(); } dot(c, 0, 0, 14, "#2b2d33"); dot(c, 0, -12, 9, "#3a3a46"); dot(c, -4, -14, 3, "#ffffff"); dot(c, 4, -14, 3, "#ffffff"); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(-5, 4); c.lineTo(5, 4); c.lineTo(0, 12); c.fill(); c.restore(); c.globalAlpha = 1;
      this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "forest", ["Mantené: baja. Soltá: sube", "Atrapá las moscas", "Perdés si te pica una avispa"]);

  /* H8. Trapecio: te hamacás; tocá para soltarte cuando tu compañero está cerca y te agarra */
  RG("trapecio2", "Trapecio", "Te hamacás en el trapecio: tocá para soltarte justo cuando tu compañero viene hacia vos y te agarra.", "#ff5fd2", G("Trapecio2", { jz: true, real: true, noRamp: true,
    init: function () { this.p1 = { x: this.W * 0.18, y: this.pt + 60 }; this.p2 = { x: this.W * 0.62, y: this.pt + 60 }; this.L = 200; this.a1 = 0.8; this.a2 = -0.8; this.t1 = 0; this.fly = null; this.rnd2 = 0; this.ph2 = rnd(0, 6); },
    act: function () { if (this.fly) return; var x = this.p1.x + Math.sin(this.a1) * this.L, y = this.p1.y + Math.cos(this.a1) * this.L, w = 1.9 * Math.cos(this.t1 * 1.9) * 0.8; this.fly = { x: x, y: y, vx: Math.cos(this.a1) * w * this.L * 0.9 + 60, vy: -Math.sin(this.a1) * w * this.L * 0.9 - 80, t: 0 }; syn("whoosh", 0.4, 1.1); },
    step: function (dt) {
      var k = 1 + Math.min(0.8, this.rnd2 * 0.06); this.t1 += dt; this.a1 = 0.8 * Math.sin(this.t1 * 1.9); this.a2 = -0.8 * Math.sin(this.t1 * 1.9 * k + this.ph2);
      if (this.fly) { var f = this.fly; f.t += dt; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; var hx = this.p2.x + Math.sin(this.a2) * this.L, hy = this.p2.y + Math.cos(this.a2) * this.L + 40;
        if (Math.hypot(f.x - hx, f.y - hy) < 46) { syn("cheer", 0.35); smp("select", 0.4, 1.2); this.good(Math.hypot(f.x - hx, f.y - hy) < 20 ? 2 : 1, hx, hy - 60, false); this.fly = null; this.rnd2++; this.ph2 = rnd(0, 6); return; }
        if (f.y > this.H - this.pb - 40) { syn("boing", 0.4, 0.6); this.hurt(); this.fly = null; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#2b1d3a"; c.fillRect(0, 0, W, H); for (var i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#ffd23f" : "#ff4d6d"; c.beginPath(); c.moveTo(W / 2 - 25, -40); c.lineTo(i * W / 6 - W * 0.5, this.pt + 40); c.lineTo((i + 1) * W / 6 - W * 0.5, this.pt + 40); c.fill(); }
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 1; for (var x = 0; x < W; x += 20) { c.beginPath(); c.moveTo(x, H - this.pb - 30); c.lineTo(x + 10, H - this.pb - 10); c.stroke(); } c.fillStyle = "#c2185b"; c.fillRect(0, H - this.pb - 10, W, H);
      var self = this; function tr(p, a, k, flip) { var bx = p.x + Math.sin(a) * self.L, by = p.y + Math.cos(a) * self.L; c.strokeStyle = "#e8e8e8"; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x - 12, p.y); c.lineTo(bx - 12, by); c.moveTo(p.x + 12, p.y); c.lineTo(bx + 12, by); c.stroke(); c.fillStyle = "#c98a4b"; c.fillRect(bx - 16, by - 3, 32, 6); if (k) { c.save(); c.translate(bx, by + 30); c.rotate(-a); if (flip) c.scale(-1, 1); art(c, k, 0, 0, 60); c.restore(); } }
      tr(this.p1, this.a1, this.fly ? null : "tn_m_hang", false); tr(this.p2, this.a2, "tn_f_hang", true);
      if (this.fly) { c.save(); c.translate(this.fly.x, this.fly.y); c.rotate(this.fly.t * 6); art(c, "tn_m_jump", 0, 0, 56); c.restore(); }
      if (!this.fly) this.ghost(this.cx, H - this.pb - 50, now);
    }
  }), "circus", ["Tocá para soltarte", "Cuando viene tu compañero", "Perdés si caés a la red"]);

  /* H9. Guardavidas: los nadadores piden ayuda; arrastrá el gomón debajo de cada uno hasta rescatarlo */
  RG("guardavidas", "Guardavidas", "Los nadadores piden ayuda: arrastrá el gomón hasta cada uno y quedate un ratito para rescatarlo.", "#ff4d6d", G("Guardavidas", { jz: true, real: true, ctl: "drag",
    init: function () { this.bx = this.cx - 25; this.tx = this.bx; this.by = this.H * 0.5; this.sw = []; this.sp = 0.8; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 80); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.bx += clamp(this.tx - this.bx, -380 * dt, 380 * dt); this.sp -= dt;
      if (this.sp <= 0 && this.sw.length < 3) { this.sp = rnd(1.2, 2.2) / k; this.sw.push({ x: rnd(40, this.W - 90), t: 0, p: 0, life: rnd(4.5, 6) / Math.sqrt(k), f: Math.random() < 0.5 ? "tn_m_cheer" : "tn_f_cheer" }); syn("splash", 0.2, 1.4); }
      for (i = this.sw.length - 1; i >= 0; i--) { var s = this.sw[i]; s.t += dt; if (Math.abs(s.x - this.bx) < 36) { s.p += dt / 0.6; if (s.p >= 1) { this.sw.splice(i, 1); syn("cheer", 0.25); this.good(1, s.x, this.by - 80, false); continue; } } else s.p = Math.max(0, s.p - dt); if (s.t > s.life) { this.sw.splice(i, 1); syn("splash", 0.5, 0.6); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; seaBg(c, W, H, now / 30, "#2f95c9"); c.fillStyle = "#e9d9a8"; c.fillRect(0, H - this.pb - 70, W, H); c.fillStyle = "#ffffff"; for (var x = -(now / 40 % 60); x < W; x += 60) { c.beginPath(); c.arc(x, H - this.pb - 70, 16, Math.PI, 0); c.fill(); }
      art(c, "pr_sign" in ART ? "pr_sign" : "pr_bush", 40, H - this.pb - 90, 40);
      for (i = 0; i < this.sw.length; i++) { var s = this.sw[i], warn = s.t / s.life, bob = Math.sin(now / 150 + i) * 5; c.save(); c.beginPath(); c.rect(s.x - 40, this.by - 120, 80, 104); c.clip(); art(c, s.f + (Math.floor(now / 200) % 2), s.x, this.by - 50 + bob + warn * 30, 66); c.restore(); c.fillStyle = "rgba(255,255,255,0.7)"; c.beginPath(); c.ellipse(s.x, this.by - 16, 30, 7, 0, 0, TAU); c.fill();
        c.fillStyle = warn > 0.7 ? "#ff4d6d" : "#ffd23f"; c.fillRect(s.x - 26, this.by - 134, 52 * (1 - warn), 5); if (s.p > 0) { c.strokeStyle = "#3ddc84"; c.lineWidth = 4; c.beginPath(); c.arc(s.x, this.by - 150, 12, -Math.PI / 2, -Math.PI / 2 + TAU * s.p); c.stroke(); } }
      c.save(); c.translate(this.bx, this.by + 30); c.fillStyle = "#ff4d6d"; c.beginPath(); c.ellipse(0, 0, 44, 18, 0, 0, TAU); c.fill(); c.fillStyle = "#3a3a46"; c.beginPath(); c.ellipse(0, 0, 30, 10, 0, 0, TAU); c.fill(); art(c, "tn_a_hold", 0, -24, 56); c.restore();
      this.ghostDrag(this.by + 100, now);
    }
  }), "beach", ["Arrastrá el gomón", "Quedate al lado del nadador", "Perdés si tardás mucho"]);

  /* H10. Bombitas: los globos inflados flotan; tocá la bombita de agua cuando está debajo de un globo para reventarlo desde abajo */
  RG("chorro2", "Fuente", "La fuente tira agua para arriba: tocá para prender el chorro cuando un globo pasa por arriba y reventalo.", "#4dc3ff", G("Chorro2", { jz: true, real: true,
    init: function () { this.fx = this.cx - 25; this.gy = this.H - this.pb - 90; this.bs = []; this.sp = 0.5; this.jet = 0; this.cd = 0; },
    act: function () { if (this.jet > 0 || this.cd > 0) return; this.jet = 0.45; this.cd = 1.05; syn("splash", 0.5, 1.2); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; if (this.jet > 0) this.jet -= dt; if (this.cd > 0) this.cd -= dt; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.8, 1.4) / k; var d = Math.random() < 0.5 ? 1 : -1; this.bs.push({ x: d > 0 ? -30 : this.W + 30, y: rnd(this.pt + 80, this.gy - 220), d: d, v: rnd(70, 110) * k, c: ["#ff4d6d", "#ffd23f", "#3ddc84", "#c77dff"][Math.floor(Math.random() * 4)] }); }
      var jh = this.jet > 0 ? (this.gy - this.pt) * Math.min(1, (0.45 - this.jet) / 0.12) : 0;
      for (i = this.bs.length - 1; i >= 0; i--) { var b = this.bs[i]; b.x += b.d * b.v * dt; if (this.jet > 0 && Math.abs(b.x - this.fx) < 26 && b.y > this.gy - jh) { this.bs.splice(i, 1); syn("crack", 0.4, 1.6); smp("pop", 0.5, 1.2); this.good(1, b.x, b.y - 20, false); this.burst(b.x, b.y, b.c, 8); continue; } if (b.x < -60 || b.x > this.W + 60) { this.bs.splice(i, 1); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_grass", W, H, 0, "#cfeaf7"); c.fillStyle = "#c9ccd4"; c.fillRect(0, this.gy, W, H);
      c.fillStyle = "#aab3bf"; c.beginPath(); c.ellipse(this.fx, this.gy + 6, 70, 18, 0, 0, TAU); c.fill(); c.fillStyle = "#4fb3e0"; c.beginPath(); c.ellipse(this.fx, this.gy + 2, 60, 12, 0, 0, TAU); c.fill(); c.fillStyle = "#9aa3ad"; c.fillRect(this.fx - 8, this.gy - 30, 16, 32);
      if (this.jet > 0) { var jh = (this.gy - this.pt) * Math.min(1, (0.45 - this.jet) / 0.12); c.fillStyle = "rgba(160,220,255,0.8)"; c.fillRect(this.fx - 8, this.gy - 30 - jh, 16, jh); for (var q = 0; q < 6; q++) dot(c, this.fx + rnd(-14, 14), this.gy - 30 - jh + rnd(0, 20), 4, "#d6f0ff"); } else { c.fillStyle = "rgba(160,220,255,0.7)"; c.fillRect(this.fx - 4, this.gy - 44, 8, 14); }
      for (i = 0; i < this.bs.length; i++) { var b = this.bs[i]; c.strokeStyle = "#5d6570"; c.lineWidth = 1; c.beginPath(); c.moveTo(b.x, b.y + 22); c.quadraticCurveTo(b.x + 6, b.y + 40, b.x, b.y + 56); c.stroke(); c.fillStyle = b.c; c.beginPath(); c.ellipse(b.x, b.y, 18, 22, 0, 0, TAU); c.fill(); dot(c, b.x - 6, b.y - 8, 5, "rgba(255,255,255,0.5)"); }
      var w = null; for (i = 0; i < this.bs.length; i++) if (Math.abs(this.bs[i].x - this.fx) < 80) w = 1; if (w) this.ghost(this.cx, H - this.pb - 30, now);
    }
  }), "garden", ["Tocá la pantalla", "Cuando el globo pasa por arriba", "Perdés si se escapa uno"]);
