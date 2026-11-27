  /* ---------- juegos con dibujos reales, tanda 7 (Kenney) ---------- */

  /* 36. Karate: las tablas pasan; tocá cuando la tabla está sobre el blanco para partirla */
  var Karate = G("Karate", { jz: true, real: true,
    init: function () { this.zx = this.cx - 20; this.zy = this.H * 0.55; this.bd = []; this.sp = 0.6; this.pc = []; this.hit2 = 0; },
    act: function () { var best = null, bd = 1e9; for (var i = 0; i < this.bd.length; i++) { var d = Math.abs(this.bd[i].x - this.zx); if (d < bd) { bd = d; best = i; } } this.hit2 = 0.15;
      if (best === null || bd > 46) { smp("swish", 0.3, 0.9); smp("error", 0.3); this.hurt(); return; }
      var b = this.bd.splice(best, 1)[0]; smp("wood", 0.7, 0.8); smp("punch", 0.4, 1.2); this.pc.push({ x: b.x - 30, y: this.zy, vx: -160, vy: -320, r: 0, vr: -6, s: -1 }, { x: b.x + 30, y: this.zy, vx: 160, vy: -320, r: 0, vr: 6, s: 1 }); this.burst(b.x, this.zy, "#c98a4b", 12); this.good(bd < 12 ? 2 : 1, b.x, this.zy - 60, bd < 12); },
    step: function (dt) {
      var k = 1 + Math.min(1.4, this.t * 0.014), i; this.sp -= dt; if (this.hit2 > 0) this.hit2 -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.9, 1.4) / k; this.bd.push({ x: this.W + 60, v: rnd(200, 260) * k }); }
      for (i = this.bd.length - 1; i >= 0; i--) { var b = this.bd[i]; b.x -= b.v * dt; if (b.x < this.zx - 60 && !b.miss) { b.miss = 1; smp("error", 0.4); this.hurt(); if (this.state !== "play") return; } if (b.x < -80) this.bd.splice(i, 1); }
      for (i = this.pc.length - 1; i >= 0; i--) { var p = this.pc[i]; p.vy += 1300 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; if (p.y > this.H + 60) this.pc.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "sg_bg_wood", 0, 0, W, H, 128); c.fillStyle = "rgba(255,240,200,0.25)"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#3a2a20"; c.fillRect(0, this.zy + 30, W, 16); c.fillStyle = "#2b1d16"; c.fillRect(0, this.zy + 46, W, H);
      c.strokeStyle = "#ff4d6d"; c.lineWidth = 4; c.setLineDash([8, 6]); c.strokeRect(this.zx - 46, this.zy - 40, 92, 80); c.setLineDash([]);
      for (i = 0; i < this.bd.length; i++) { var b = this.bd[i]; c.globalAlpha = b.miss ? 0.4 : 1; brick(c, "ph_wood_plank", b.x, this.zy, 110, 30); c.globalAlpha = 1; }
      for (i = 0; i < this.pc.length; i++) { var p = this.pc[i]; c.save(); c.translate(p.x, p.y); c.rotate(p.r); brick(c, "ph_wood_beam", 0, 0, 55, 30); c.restore(); }
      var hy = this.hit2 > 0 ? this.zy - 58 : this.zy - 170; c.globalAlpha = this.fadeA(); art(c, this.hit2 > 0 ? "pr_alien_hit" : "pr_alien_jump", this.zx, hy, 78); c.globalAlpha = 1; c.fillStyle = "#3a3a46"; c.fillRect(this.zx - 22, hy + 6, 44, 6);
      var w = null; for (i = 0; i < this.bd.length; i++) if (!this.bd[i].miss) { w = this.bd[i]; break; } if (w) this.ghost(this.zx, this.zy + 90, now);
    }
  });
  regD("karate", "Karate", "Las tablas pasan: tocá justo cuando una está en el cuadro rojo para partirla.", "#ff4d6d", Karate, "workshop");

  /* 37. Pescar: esperá que se hunda el corcho y tocá rápido */
  var Pescar = G("Pescar", { jz: true, real: true, noRamp: true,
    init: function () { this.wl = this.H * 0.42; this.bx = this.cx - 10; this.next(); this.fishUp = null; },
    next: function () { this.ph = "wait"; this.tm = 0; this.at = rnd(1.2, 3.2); this.fk = ["fs_fishred", "fs_fishblue", "fs_fishorange", "fs_fishpink", "fs_fishgreen"][Math.floor(Math.random() * 5)]; },
    act: function () { if (this.ph === "wait") { smp("error", 0.4); this.ph = "bad"; this.tm = 0; this.hurt(); return; } if (this.ph === "bite") { var rt = this.tm; this.ph = "up"; this.tm = 0; smp("drop", 0.6, 0.8); smp("confirm", 0.35); this.fishUp = { y: this.wl, vy: -900, r: 0 }; var pts = rt < 0.35 ? 3 : (rt < 0.55 ? 2 : 1); this.good(pts, this.bx, this.wl - 80, pts === 3); this.burst(this.bx, this.wl, "#bfe9f2", 12); } },
    step: function (dt) {
      this.tm += dt;
      if (this.ph === "wait") { if (this.tm >= this.at) { this.ph = "bite"; this.tm = 0; smp("pop", 0.6, 0.7); } }
      else if (this.ph === "bite") { if (this.tm > 0.8) { this.ph = "bad"; this.tm = 0; smp("error", 0.4); this.hurt(); } }
      else if (this.ph === "up") { var f = this.fishUp; f.vy += 1500 * dt; f.y += f.vy * dt; f.r += dt * 6; if (this.tm > 0.9) this.next(); }
      else if (this.ph === "bad") { if (this.tm > 0.8) this.next(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, wl = this.wl; rbg(c, "pr_bg_colored_land", W, H, 0, "#cfeaf7");
      rtile(c, "fs_water", 0, wl, W, H, 64, 0); c.fillStyle = "rgba(255,255,255,0.35)"; for (var x = -40 + (now / 30 % 40); x < W; x += 80) c.fillRect(x, wl, 40, 4);
      for (var i = 0; i < 4; i++) art(c, ["fs_weed1", "fs_weed2", "fs_coral", "fs_rock"][i], 40 + i * (W - 120) / 3, H - this.pb - 20, 56);
      brick(c, "ph_wood_plank", 40, wl - 6, 150, 26); art(c, "pr_alien_stand", 50, wl - 60, 60);
      var bob = this.ph === "bite" ? 18 + Math.sin(now / 40) * 4 : Math.sin(now / 300) * 3; c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2; c.beginPath(); c.moveTo(78, wl - 120); c.quadraticCurveTo(this.bx - 40, wl - 150, this.bx, wl - 18 + bob); c.stroke();
      c.strokeStyle = "#8a5a33"; c.lineWidth = 5; c.beginPath(); c.moveTo(60, wl - 50); c.lineTo(80, wl - 122); c.stroke();
      if (this.ph !== "up") { dot(c, this.bx, wl - 6 + bob, 11, "#ff4d6d"); dot(c, this.bx, wl - 14 + bob, 6, "#ffffff"); c.fillStyle = "#ff4d6d"; c.fillRect(this.bx - 2, wl - 30 + bob, 4, 14); }
      if (this.ph === "bite") { c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 2; for (var q = 0; q < 2; q++) { var rr = 14 + ((now / 8 + q * 20) % 40); c.globalAlpha = 1 - rr / 54; c.beginPath(); c.ellipse(this.bx, wl + 2, rr, rr * 0.3, 0, 0, TAU); c.stroke(); } c.globalAlpha = 1; }
      if (this.ph === "up" && this.fishUp) art(c, this.fk, this.bx, this.fishUp.y, 90, null, this.fishUp.r);
      else { c.globalAlpha = 0.35; art(c, this.fk, this.bx + 40 + Math.sin(now / 500) * 30, wl + 90, 70); c.globalAlpha = 1; }
      if (this.ph === "bite") this.ghost(this.bx, wl + 60, now);
    }
  });
  regD("pescar", "Pescar", "Esperá: cuando se hunde el corcho, tocá rápido para sacar el pez. Si tocás antes, perdés.", "#4aa3ff", Pescar, "sea");

  /* 38. Fuerza: martillo de feria. La barra sube y baja; tocá arriba de todo para tocar la campana */
  var Fuerza = G("Fuerza", { jz: true, real: true, noRamp: true,
    init: function () { this.ph = 0; this.st5 = "aim"; this.py2 = 0; this.tm = 0; this.lvl = 1; },
    act: function () { if (this.st5 !== "aim") return; this.pw = Math.abs(Math.sin(this.ph)); this.st5 = "up"; this.tm = 0; this.py2 = 0; smp("punch", 0.6, 0.8); },
    step: function (dt) {
      if (this.st5 === "aim") { this.ph += dt * (1.6 + this.lvl * 0.15); return; }
      this.tm += dt; var top = this.pw;
      if (this.st5 === "up") { this.py2 = Math.min(top, this.tm * 2.6); if (this.py2 >= top) { this.st5 = "res"; this.tm = 0; if (top > 0.9) { smp("bell", 0.6); this.good(2, this.cx - 20, this.pt + 90, true); this.lvl++; } else if (top > 0.7) { smp("tin", 0.5); this.good(1, this.cx - 20, this.pt + 140, false); } else { smp("error", 0.4); this.hurt(); } } }
      else if (this.st5 === "res") { if (this.tm > 0.5) { this.py2 = Math.max(0, this.py2 - dt * 3); if (this.py2 <= 0) this.st5 = "aim"; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "sg_bg_wood", 0, 0, W, H, 128);
      var im = ART.sg_curtain_top; if (okImg(im)) { var cw = 120, ch = cw * im.naturalHeight / im.naturalWidth; for (var x = 0; x < W; x += cw) c.drawImage(im, x, this.pt - 10, cw + 1, ch); }
      var tx = this.cx - 20, tt = this.pt + 120, tb = H - this.pb - 120, th = tb - tt;
      c.fillStyle = "#c2185b"; c.fillRect(tx - 34, tt - 10, 68, th + 20); c.fillStyle = "#ffe6f0"; c.fillRect(tx - 18, tt, 36, th);
      for (i = 0; i <= 10; i++) { c.fillStyle = i >= 9 ? "#ff4d6d" : (i >= 7 ? "#ffd23f" : "#9aa3ad"); c.fillRect(tx - 18, tb - th * i / 10 - 3, 36, 6); }
      var bellR = this.st5 === "res" && this.pw > 0.9 ? Math.sin(now / 30) * 0.3 : 0; c.save(); c.translate(tx, tt - 30); c.rotate(bellR); c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(0, 6, 24, Math.PI, 0); c.lineTo(28, 14); c.lineTo(-28, 14); c.fill(); dot(c, 0, 18, 6, "#c79100"); c.restore();
      dot(c, tx, tb - th * this.py2, 15, "#3a3a46"); dot(c, tx - 4, tb - th * this.py2 - 4, 5, "#7a7a8a");
      var mx = W - 110, my = tt + 40, mh = th - 80, v = this.st5 === "aim" ? Math.abs(Math.sin(this.ph)) : this.pw;
      c.fillStyle = "#3a2a20"; c.fillRect(mx - 14, my, 28, mh); c.fillStyle = "#ff4d6d"; c.fillRect(mx - 10, my + 4, 20, mh * 0.1); c.fillStyle = "#ffd23f"; c.fillRect(mx - 10, my + 4 + mh * 0.1, 20, mh * 0.2);
      c.fillStyle = "#ffffff"; c.fillRect(mx - 20, my + mh - v * mh - 3, 40, 6);
      c.save(); c.translate(tx + 60, tb + 30); c.rotate(this.st5 === "aim" ? -0.8 : 0.3); c.fillStyle = "#8a5a33"; c.fillRect(-4, -80, 8, 80); c.fillStyle = "#5d6570"; c.fillRect(-24, -100, 48, 26); c.restore();
      c.fillStyle = "#5d6570"; c.fillRect(tx - 30, tb + 10, 60, 16);
      if (this.st5 === "aim") this.ghost(tx, tb + 70, now);
    }
  });
  regD("fuerza", "Martillo de feria", "La barrita sube y baja: tocá cuando está arriba de todo para tocar la campana.", "#ff5fd2", Fuerza, "circus");

  /* 39. Cortapasto: arrastrá la cortadora y cortá el pasto alto antes de que crezca todo */
  var Cortapasto2 = G("Cortapasto2", { jz: true, real: true, ctl: "drag",
    init: function () { this.cs3 = 46; this.cols = Math.floor((this.W - 70) / this.cs3); this.rws = Math.floor((this.H - this.pt - this.pb - 120) / this.cs3); this.ox = 10; this.oy = this.pt + 60; this.g = []; for (var i = 0; i < this.cols * this.rws; i++) this.g.push(Math.random() < 0.25 ? 1 : 0); this.mx = this.cx; this.my = this.oy + this.rws * this.cs3 + 30; this.tx = this.mx; this.gt = 0.5; this.ang = 0; },
    drag: function (x, y) { this.tx = clamp(x, 20, this.W - 70); this.ty = clamp(y, this.oy, this.oy + this.rws * this.cs3); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; if (this.ty != null) { var dx = this.tx - this.mx, dy = this.ty - this.my, d = Math.hypot(dx, dy), m = 520 * dt; if (d > 2) { this.ang = Math.atan2(dy, dx); this.mx += dx / d * Math.min(m, d); this.my += dy / d * Math.min(m, d); } }
      var cx = Math.floor((this.mx - this.ox) / this.cs3), cy = Math.floor((this.my - this.oy) / this.cs3);
      for (var ax = -1; ax <= 0; ax++) for (var ay = -1; ay <= 0; ay++) { var gx = Math.floor((this.mx - this.ox + ax * 20 + 10) / this.cs3), gy = Math.floor((this.my - this.oy + ay * 20 + 10) / this.cs3); if (gx >= 0 && gy >= 0 && gx < this.cols && gy < this.rws) { var j = gy * this.cols + gx; if (this.g[j] > 0) { var big = this.g[j] >= 2; this.g[j] = 0; smp("grass", 0.3, 1.2 + Math.random() * 0.3); this.good(big ? 2 : 1, this.ox + (gx + 0.5) * this.cs3, this.oy + gy * this.cs3, false); this.burst(this.ox + (gx + 0.5) * this.cs3, this.oy + (gy + 0.5) * this.cs3, "#4cbf5a", 5); } } }
      this.gt -= dt; if (this.gt <= 0) { this.gt = rnd(0.35, 0.6) / k; var j2 = Math.floor(Math.random() * this.g.length); this.g[j2] = Math.min(3, this.g[j2] + 1); if (this.g[j2] === 3) { this.g[j2] = 0; smp("error", 0.4); this.burst(this.ox + (j2 % this.cols + 0.5) * this.cs3, this.oy + (Math.floor(j2 / this.cols) + 0.5) * this.cs3, "#ff4d6d", 8); this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, s = this.cs3; rtile(c, "rc_grass", 0, 0, W, H, 128);
      c.fillStyle = "#c98a4b"; c.fillRect(this.ox - 6, this.oy - 6, this.cols * s + 12, this.rws * s + 12);
      for (i = 0; i < this.g.length; i++) { var gx = this.ox + (i % this.cols) * s, gy = this.oy + Math.floor(i / this.cols) * s, v = this.g[i]; c.fillStyle = (i + Math.floor(i / this.cols)) % 2 ? "#7ed957" : "#73cf4d"; c.fillRect(gx, gy, s, s);
        if (v) { c.fillStyle = v >= 2 ? "#2f8f3a" : "#3fae4d"; for (var q = 0; q < 4; q++) { var bx = gx + 6 + q * 10, h = 12 + v * 8; c.beginPath(); c.moveTo(bx, gy + s - 4); c.lineTo(bx + 4, gy + s - 4 - h); c.lineTo(bx + 8, gy + s - 4); c.fill(); } if (v >= 2) { c.fillStyle = "#ff4d6d"; c.fillRect(gx + s - 10, gy + 4, 6, 6); } } }
      c.save(); c.translate(this.mx, this.my); c.rotate(this.ang); c.fillStyle = "#3a3a46"; c.fillRect(-16, -18, 8, 8); c.fillRect(-16, 10, 8, 8); c.fillRect(10, -18, 8, 8); c.fillRect(10, 10, 8, 8); c.fillStyle = "#ff4d6d"; c.fillRect(-14, -14, 32, 28); c.fillStyle = "#c2185b"; c.fillRect(-4, -8, 16, 16); c.fillStyle = "#5d6570"; c.fillRect(-36, -2, 22, 4); c.fillRect(-38, -12, 4, 24); c.restore();
      this.ghostDrag(this.my + 50, now);
    }
  });
  regD("cortapasto2", "Cortapasto", "Arrastrá la cortadora por el pasto alto. Si un pasto crece del todo, perdés una vida.", "#3ddc84", Cortapasto2, "garden");

  /* 40. Torreta: la nave del medio gira sola; tocá para disparar cuando apunta a un enemigo */
  var Torreta = G("Torreta", { jz: true, real: true,
    init: function () { this.tx4 = this.cx - 20; this.ty4 = this.cy; this.ang = 0; this.av = 2.2; this.en = []; this.sh = []; this.bm = []; this.sp = 0.8; this.scr = 0; },
    act: function () { this.sh.push({ x: this.tx4 + Math.cos(this.ang) * 40, y: this.ty4 + Math.sin(this.ang) * 40, vx: Math.cos(this.ang) * 700, vy: Math.sin(this.ang) * 700 }); smp("laser", 0.3, 1 + Math.random() * 0.1); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.scr += 20 * dt; this.ang += this.av * dt; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / k; var a = rnd(0, TAU), R = Math.max(this.W, this.H) * 0.6; this.en.push({ x: this.tx4 + Math.cos(a) * R, y: this.ty4 + Math.sin(a) * R, k: INV[Math.floor(Math.random() * INV.length)], v: rnd(40, 60) * k }); }
      for (i = this.en.length - 1; i >= 0; i--) { var e = this.en[i], dx = this.tx4 - e.x, dy = this.ty4 - e.y, d = Math.hypot(dx, dy); e.x += dx / d * e.v * dt; e.y += dy / d * e.v * dt; e.a = Math.atan2(dy, dx) - Math.PI / 2;
        if (d < 40) { this.en.splice(i, 1); this.bm.push({ x: this.tx4, y: this.ty4, t: 0 }); smp("hurt", 0.6); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i]; s.x += s.vx * dt; s.y += s.vy * dt; if (s.x < -20 || s.x > this.W + 20 || s.y < -20 || s.y > this.H + 20) { this.sh.splice(i, 1); continue; }
        for (j = this.en.length - 1; j >= 0; j--) { var e2 = this.en[j]; if (Math.hypot(s.x - e2.x, s.y - e2.y) < 28) { this.sh.splice(i, 1); this.en.splice(j, 1); this.bm.push({ x: e2.x, y: e2.y, t: 0 }); smp("boom", 0.4, 1 + Math.random() * 0.3); this.good(1, e2.x, e2.y - 20, false); this.burst(e2.x, e2.y, "#ff9f1c", 8); break; } } }
      for (i = this.bm.length - 1; i >= 0; i--) { this.bm[i].t += dt; if (this.bm[i].t > 0.35) this.bm.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; spaceBg(c, W, H, this.scr);
      c.strokeStyle = "rgba(255,255,255,0.18)"; c.lineWidth = 2; c.setLineDash([6, 10]); c.beginPath(); c.moveTo(this.tx4, this.ty4); c.lineTo(this.tx4 + Math.cos(this.ang) * 600, this.ty4 + Math.sin(this.ang) * 600); c.stroke(); c.setLineDash([]);
      for (i = 0; i < this.en.length; i++) art(c, this.en[i].k, this.en[i].x, this.en[i].y, 44, null, this.en[i].a);
      for (i = 0; i < this.sh.length; i++) art(c, "ss_laser", this.sh[i].x, this.sh[i].y, 8, null, Math.atan2(this.sh[i].vy, this.sh[i].vx) + Math.PI / 2);
      for (i = 0; i < this.bm.length; i++) { var b = this.bm[i], k2 = b.t / 0.35; c.globalAlpha = 1 - k2; art(c, "ss_hit", b.x, b.y, 40 + 60 * k2, null, b.t * 6); c.globalAlpha = 1; }
      c.globalAlpha = this.fadeA(); art(c, "ss_ship", this.tx4, this.ty4, 66, null, this.ang + Math.PI / 2); c.globalAlpha = 1;
      this.ghost(this.tx4, this.ty4 + 120, now);
    }
  });
  regD("torreta", "Torreta", "La nave gira sola: tocá para disparar cuando apunta a un enemigo.", "#c77dff", Torreta, "space");

  /* 41. Bateo: tocá cuando la pelota llega al bate */
  var Bateo2 = G("Bateo2", { jz: true, real: true,
    init: function () { this.hx = this.W * 0.22; this.hy = this.H - this.pb - 170; this.ball = null; this.wait = 0.8; this.sw = 0; this.hit3 = []; },
    act: function () { if (this.sw > 0) return; this.sw = 0.25; smp("swish", 0.35, 1.1); var b = this.ball; if (!b || b.done) return; var d = Math.abs(b.x - (this.hx + 40));
      if (d < 40) { b.done = 1; var pts = d < 12 ? 3 : (d < 26 ? 2 : 1); smp("wood", 0.8, 1.1); smp("punch", 0.4, 1.4); this.hit3.push({ x: b.x, y: b.y, vx: 700 + pts * 120, vy: -500 - pts * 120, t: 0 }); this.ball = null; this.wait = rnd(0.6, 1.0); this.good(pts, b.x, b.y - 50, pts === 3); this.burst(b.x, b.y, "#ffffff", 10); } },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.013), i; if (this.sw > 0) this.sw -= dt;
      if (!this.ball) { this.wait -= dt; if (this.wait <= 0) this.ball = { x: this.W - 80, y: this.hy - 30, v: rnd(380, 460) * k, t: 0 }; }
      else { var b = this.ball; b.t += dt; b.x -= b.v * dt; b.y = this.hy - 30 + Math.sin(Math.min(1, b.t * b.v / (this.W - 80 - this.hx)) * Math.PI) * -30 + 10; if (b.x < this.hx - 30) { this.ball = null; this.wait = rnd(0.6, 1.0); smp("error", 0.4); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.hit3.length - 1; i >= 0; i--) { var h = this.hit3[i]; h.t += dt; h.vy += 700 * dt; h.x += h.vx * dt; h.y += h.vy * dt; if (h.t > 1.5) this.hit3.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_grass", W, H, 0, "#cfeaf7"); var gy = this.hy + 40;
      c.fillStyle = "#c98a4b"; c.fillRect(0, gy, W, H); c.fillStyle = "#4cbf5a"; c.fillRect(0, gy + 30, W, H); c.fillStyle = "#ffffff"; c.fillRect(this.hx - 20, gy - 2, 40, 6);
      art(c, "pr_fence", W - 60, gy - 24, 70); art(c, "pr_fence", W - 130, gy - 24, 70);
      art(c, "pr_alien_stand", W - 70, this.hy - 10, 54);
      c.save(); c.translate(this.hx - 8, this.hy - 4); c.globalAlpha = this.fadeA(); art(c, "pr_alien_front", 0, 0, 70); c.translate(14, -6); var a = this.sw > 0 ? -1.6 + (0.25 - this.sw) * 12 : -2.3; c.rotate(a); c.fillStyle = "#c98a4b"; c.beginPath(); c.moveTo(-3, 0); c.lineTo(3, 0); c.lineTo(7, -70); c.lineTo(-7, -70); c.fill(); c.fillStyle = "#8a5a33"; c.fillRect(-3, -8, 6, 10); c.restore(); c.globalAlpha = 1;
      var bb = this.ball ? [this.ball] : []; for (i = 0; i < this.hit3.length; i++) bb.push(this.hit3[i]); for (i = 0; i < bb.length; i++) { dot(c, bb[i].x, bb[i].y, 9, "#ffffff"); c.strokeStyle = "#ff4d6d"; c.lineWidth = 1.5; c.beginPath(); c.arc(bb[i].x - 6, bb[i].y, 6, -0.9, 0.9); c.stroke(); }
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.setLineDash([5, 6]); c.strokeRect(this.hx, this.hy - 70, 80, 80); c.setLineDash([]);
      if (this.ball) this.ghost(this.hx + 40, this.hy + 70, now);
    }
  });
  regD("bateo2", "Bateo", "Tocá justo cuando la pelota llega al cuadro para batear.", "#3ddc84", Bateo2, "court");
