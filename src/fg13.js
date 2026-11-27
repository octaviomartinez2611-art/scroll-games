  /* ---------- 150 juegos nuevos, tanda M ---------- */

  /* M1. Pesca profunda: el anzuelo baja solo; arrastrá para esquivar los peces y, al subir, agarrá todos los que puedas */
  RG("pescaprofunda", "Pesca profunda", "El anzuelo baja solo: arrastrá de costado para esquivar los peces. Si tocás uno, empieza a subir y ahí agarrás todos los que puedas.", "#2f7fb8", G("PescaProfunda", { jz: true, real: true, ctl: "drag",
    init: function () { this.hx = this.cx - 25; this.tx = this.hx; this.d = 0; this.ph = "down"; this.fs = []; this.got = []; this.maxD = 2400; this.hy = this.H * 0.36; this.spawnAll(); this.tm = 0; },
    spawnAll: function () { this.fs = []; for (var y = 300; y < this.maxD + 200; y += rnd(70, 120)) this.fs.push({ wy: y, x: rnd(30, this.W - 100), v: rnd(40, 110) * (Math.random() < 0.5 ? -1 : 1), k: ["fs_fishblue", "fs_fishgreen", "fs_fishorange", "fs_fishpink", "fs_fishred", "fs_puffer"][Math.floor(Math.random() * 6)], big: Math.random() < 0.2 }); },
    drag: function (x) { this.tx = clamp(x, 25, this.W - 90); },
    step: function (dt) {
      var i, k = 1 + Math.min(1, this.t * 0.01); this.hx += (this.tx - this.hx) * Math.min(1, dt * 14); this.tm += dt;
      for (i = 0; i < this.fs.length; i++) { var f = this.fs[i]; f.x += f.v * dt; if (f.x < 20) { f.x = 20; f.v = Math.abs(f.v); } if (f.x > this.W - 90) { f.x = this.W - 90; f.v = -Math.abs(f.v); } }
      if (this.ph === "down") { this.d += 230 * k * dt; if (this.d >= this.maxD) { this.ph = "up"; syn("ding", 0.2, 0.8); }
        for (i = 0; i < this.fs.length; i++) { var f2 = this.fs[i], sy = this.hy + (f2.wy - this.d); if (Math.abs(sy - this.hy) < 20 && Math.abs(f2.x - this.hx) < 28) { this.ph = "up"; this.fs.splice(i, 1); this.got.push(f2); syn("splash", 0.3, 1.4); smp("pop", 0.3, 0.9); break; } } }
      else if (this.ph === "up") { this.d -= 420 * dt; for (i = this.fs.length - 1; i >= 0; i--) { var f3 = this.fs[i], sy3 = this.hy + (f3.wy - this.d); if (Math.abs(sy3 - this.hy) < 22 && Math.abs(f3.x - this.hx) < 30) { this.fs.splice(i, 1); this.got.push(f3); syn("slurp", 0.2, 1.4 + this.got.length * 0.05); smp("pop", 0.25, 1 + this.got.length * 0.05); } }
        if (this.d <= 0) { this.d = 0; this.ph = "show"; this.tm = 0; var n = this.got.length; if (n >= 2) { this.good(n, this.hx, this.hy - 60, n >= 6); syn("cheer", 0.2); } else { smp("error", 0.3); this.hurt(); } } }
      else if (this.ph === "show") { if (this.tm > 1.2) { this.got = []; this.ph = "down"; this.spawnAll(); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, u = Math.min(1, this.d / this.maxD); var r = Math.round(60 - 50 * u), g = Math.round(160 - 120 * u), b = Math.round(220 - 140 * u); c.fillStyle = "rgb(" + r + "," + g + "," + b + ")"; c.fillRect(0, 0, W, H);
      var surf = this.hy - this.d; if (surf > -40) { c.fillStyle = "#bfe8f7"; c.fillRect(0, 0, W, surf); c.fillStyle = "#c98a4b"; c.fillRect(this.cx - 105, surf - 30, 160, 30); person(c, "tn_m_hold", this.cx - 70, surf - 80, 100, false); c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.cx - 60, surf - 90); c.lineTo(this.cx - 25, surf - 150); c.stroke(); }
      c.fillStyle = "rgba(255,255,255,0.15)"; for (i = 0; i < 20; i++) { var by = ((i * 137 - this.d * 0.7) % (H + 40) + H + 40) % (H + 40) - 20; dot(c, (i * 71) % W, by, 2 + (i % 3), "rgba(255,255,255,0.25)"); }
      for (i = 0; i < this.fs.length; i++) { var f = this.fs[i], sy = this.hy + (f.wy - this.d); if (sy < -40 || sy > H + 40) continue; c.save(); c.translate(f.x, sy); c.scale(f.v > 0 ? -1 : 1, 1); art(c, f.k, 0, 0, f.big ? 60 : 42); c.restore(); }
      c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(this.cx - 25, Math.max(0, surf - 150)); c.lineTo(this.hx, this.hy - 14); c.stroke();
      for (i = 0; i < this.got.length; i++) { c.save(); c.translate(this.hx + Math.sin(now / 150 + i) * 8, this.hy + 14 + i * 12); c.rotate(PI / 2); art(c, this.got[i].k, 0, 0, 34); c.restore(); }
      c.strokeStyle = "#d9dde2"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.hx, this.hy - 14); c.lineTo(this.hx, this.hy + 6); c.arc(this.hx - 7, this.hy + 6, 7, 0, PI); c.stroke(); dot(c, this.hx, this.hy - 16, 4, "#ff4d6d");
      c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(W - 86, this.pt + 60, 8, 200); c.fillStyle = this.ph === "up" ? "#3ddc84" : "#ffd23f"; c.fillRect(W - 86, this.pt + 60 + 200 * u - 3, 8, 6);
      this.ghostDrag(H - this.pb - 30, now);
    }
  }), "sea", ["Arrastrá de costado", "Bajando esquivá, subiendo agarrá", "Perdés si sacás menos de dos"]);

  /* M2. Reacción en cadena: tocá una vez para hacer una explosión; las bolitas que toca explotan también */
  RG("cadena", "Reacción en cadena", "Tocá una sola vez: sale una onda, y cada bolita que toca explota y hace otra onda. Llená la barra para pasar.", "#c77dff", G("Cadena", { jz: true, real: true, noRamp: true,
    init: function () { this.lv = 0; this.newR(); },
    newR: function () { this.ds = []; var n = 22 + Math.min(14, this.lv * 2); for (var i = 0; i < n; i++) { var a = rnd(0, TAU), v = rnd(30, 60); this.ds.push({ x: rnd(30, this.W - 100), y: rnd(this.pt + 60, this.H - this.pb - 40), vx: Math.cos(a) * v, vy: Math.sin(a) * v, c: ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84", "#c77dff", "#ff9f1c"][i % 6], ex: 0 }); } this.need = Math.min(0.6, 0.25 + this.lv * 0.04); this.used = 0; this.bl = []; this.hit = 0; this.tm = 0; this.ph = "aim"; },
    act: function (x, y) { if (this.used) return; this.used = 1; this.ph = "boom"; this.bl.push({ x: x, y: y, r: 0, t: 0 }); syn("zap", 0.3, 0.6); smp("boom", 0.3, 1.4); },
    step: function (dt) {
      var i, j; this.tm += dt; for (i = 0; i < this.ds.length; i++) { var d = this.ds[i]; if (d.ex) continue; d.x += d.vx * dt; d.y += d.vy * dt; if (d.x < 16 || d.x > this.W - 86) d.vx = -d.vx; if (d.y < this.pt + 40 || d.y > this.H - this.pb - 20) d.vy = -d.vy; }
      for (i = this.bl.length - 1; i >= 0; i--) { var b = this.bl[i]; b.t += dt; b.r = 54 * Math.min(1, b.t / 0.3); if (b.t > 1.3) { this.bl.splice(i, 1); continue; }
        if (b.t < 1.1) for (j = 0; j < this.ds.length; j++) { var d2 = this.ds[j]; if (!d2.ex && Math.hypot(d2.x - b.x, d2.y - b.y) < b.r + 8) { d2.ex = 1; this.hit++; this.bl.push({ x: d2.x, y: d2.y, r: 0, t: 0, c: d2.c }); smp("pop", 0.35, 0.8 + this.hit * 0.06); syn("ding", 0.08, 0.7 + this.hit * 0.08); this.good(1, d2.x, d2.y - 20, false); } } }
      if (this.ph === "boom" && !this.bl.length) { this.ph = "done"; this.tm = 0; if (this.hit / this.ds.length >= this.need) { syn("cheer", 0.3); this.lv++; } else { smp("error", 0.3); this.hurt(); } }
      if (this.ph === "done" && this.tm > 0.9 && this.state === "play") this.newR();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#1a1530"; c.fillRect(0, 0, W, H); c.fillStyle = "#231c40"; for (i = 0; i < 12; i++) { c.beginPath(); c.arc((i * 97) % W, (i * 173) % H, 60 + (i % 4) * 30, 0, TAU); c.fill(); }
      for (i = 0; i < this.bl.length; i++) { var b = this.bl[i], al = b.t < 1.1 ? 0.5 : 0.5 * (1.3 - b.t) / 0.2; dot(c, b.x, b.y, b.r, (b.c || "#ffffff").replace(")", "") && "rgba(255,255,255," + al * 0.35 + ")"); c.strokeStyle = b.c || "#ffffff"; c.globalAlpha = Math.max(0, al * 1.6); c.lineWidth = 3; c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.stroke(); c.globalAlpha = 1; }
      for (i = 0; i < this.ds.length; i++) { var d = this.ds[i]; if (d.ex) continue; dot(c, d.x, d.y, 8, d.c); dot(c, d.x - 2, d.y - 2, 3, "rgba(255,255,255,0.6)"); }
      var fr = this.hit / this.ds.length; c.fillStyle = "rgba(255,255,255,0.15)"; c.fillRect(20, this.pt + 24, W - 110, 10); c.fillStyle = fr >= this.need ? "#3ddc84" : "#ffd23f"; c.fillRect(20, this.pt + 24, (W - 110) * Math.min(1, fr), 10); c.fillStyle = "#ffffff"; c.fillRect(20 + (W - 110) * this.need - 2, this.pt + 18, 4, 22);
      if (!this.used) this.ghost(this.cx, this.cy, now);
    }
  }), "space", ["Tocá una vez", "Que exploten en cadena", "Perdés si no llenás la barra"]);

  /* M3. Asegurador: mantené para darle cuerda mientras trepa; cuando se resbala, soltá para frenarlo */
  RG("escalada2", "Asegurador", "Tu amigo trepa la pared: mantené apretado para darle cuerda. Cuando se resbala, soltá enseguida para frenarlo.", "#ff9f1c", G("Escalada2", { jz: true, real: true, ctl: "hold",
    init: function () { this.cy3 = this.H * 0.45; this.h = 0; this.slack = 0; this.st = "climb"; this.tm = 0; this.nx = rnd(2.5, 4.5); this.fall = 0; this.wall = 0; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012); this.tm += dt;
      if (this.st === "climb") { var sp = 60 * k; if (this.holding) { this.slack = Math.max(0, this.slack - sp * 0.5 * dt); this.h += sp * dt; this.wall += sp * dt; } else { this.slack += sp * 0.6 * dt; if (this.slack > 60) { syn("squeak", 0.2, 0.6); } }
        if (Math.floor(this.h / 80) !== Math.floor((this.h - sp * dt) / 80) && this.holding) { this.good(1, this.cx + 20, this.cy3 - 60, false); smp("click", 0.2, 1.5); }
        if (this.slack > 110) { this.slack = 0; smp("error", 0.3); syn("thud", 0.3, 0.7); this.hurt(); if (this.state !== "play") return; }
        this.nx -= dt; if (this.nx <= 0) { this.st = "slip"; this.tm = 0; syn("crack", 0.4, 0.8); syn("whoosh", 0.4, 0.7); } }
      else if (this.st === "slip") { this.fall += 320 * dt; if (!this.holding && this.tm > 0.05) { this.st = "caught"; this.tm = 0; var pf = this.fall < 50; smp("metal", 0.3, 1.4); syn("thud", 0.4, 1); this.good(pf ? 2 : 1, this.cx + 20, this.cy3 - 60, pf); } else if (this.fall > 160) { this.st = "caught"; this.tm = 0; smp("error", 0.3); syn("thud", 0.6, 0.5); this.hurt(); if (this.state !== "play") return; } }
      else if (this.st === "caught") { this.fall = Math.max(0, this.fall - 200 * dt); if (this.tm > 0.8) { this.st = "climb"; this.fall = 0; this.nx = rnd(2.0, 4.0) / Math.sqrt(k); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, off = this.wall % 120; c.fillStyle = "#8fc9e8"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#a07c5c"; c.fillRect(40, 0, W - 150, H); c.fillStyle = "#8a6a4a"; for (i = -1; i < H / 60 + 2; i++) c.fillRect(40, i * 60 + (this.wall % 60), W - 150, 3);
      var holds = ["#ff4d6d", "#ffd23f", "#3ddc84", "#4dc3ff", "#c77dff"]; for (i = 0; i < 14; i++) { var hy = ((i * 83 + this.wall) % (H + 100)) - 50, hx = 70 + (i * 61) % (W - 210); c.fillStyle = holds[i % 5]; c.beginPath(); c.ellipse(hx, hy, 12, 8, i, 0, TAU); c.fill(); }
      var gx = this.cx - 25, cy = this.cy3 + this.fall; c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.beginPath(); c.moveTo(gx + 30, this.pt + 30); c.lineTo(gx + 10, cy - 20); c.stroke(); dot(c, gx + 30, this.pt + 30, 7, "#8f98a3");
      var slackY = this.slack; c.beginPath(); c.moveTo(gx + 30, this.pt + 30); c.quadraticCurveTo(W * 0.7 + slackY * 0.8, (this.pt + H - this.pb) / 2 + slackY, W * 0.62, H - this.pb - 120); c.stroke();
      c.globalAlpha = this.fadeA(); person(c, this.st === "slip" ? "tn_f_fall" : "tn_f_climb" + (Math.floor(this.h / 30) % 2), gx, cy, 100, false); c.globalAlpha = 1;
      c.fillStyle = "#6b6b6b"; c.fillRect(0, H - this.pb - 70, W, 70); person(c, this.holding ? "tn_m_hold" : "tn_m_idle", W * 0.62, H - this.pb - 120, 100, true);
      if (this.slack > 40) { c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 24, W - 110, 8); c.fillStyle = "#ff4d6d"; c.fillRect(20, this.pt + 24, (W - 110) * Math.min(1, this.slack / 110), 8); }
      if (this.st === "slip" && this.holding) this.ghost(this.cx, H - this.pb - 40, now); else if (this.st === "climb" && !this.holding) this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "build", ["Mantené mientras trepa", "Soltá si se resbala", "Perdés si cae o lo frenás tarde"]);

  /* M4. Péndulo: el caramelo se hamaca colgado; tocá para cortar la soga y que caiga en el frasco */
  RG("pendulo", "Péndulo", "El caramelo se hamaca colgado de una soga: tocá para cortarla en el momento justo y que vuele al frasco.", "#ff4d6d", G("Pendulo", { jz: true, real: true, noRamp: true,
    init: function () { this.ax = this.cx - 25; this.ay = this.pt + 90; this.L = 150; this.newC(); },
    newC: function () { this.a = rnd(-1, 1); this.av = 0; this.amp = rnd(0.7, 1.1); this.fly = null; this.jx = rnd(50, this.W - 130); this.jy = this.H - this.pb - 90; this.jv = (this.t > 15 ? rnd(-50, 50) : 0); this.tm = 0; },
    act: function () { if (this.fly) return; var x = this.ax + Math.sin(this.a) * this.L, y = this.ay + Math.cos(this.a) * this.L, vx = Math.cos(this.a) * this.av * this.L, vy = -Math.sin(this.a) * this.av * this.L; this.fly = { x: x, y: y, vx: vx, vy: vy, r: 0 }; smp("click", 0.4, 1.6); syn("crack", 0.15, 2); },
    step: function (dt) {
      var k = 1 + Math.min(0.8, this.t * 0.008); this.tm += dt;
      if (!this.fly) { this.av += -9.0 / (this.L / 60) * Math.sin(this.a) * dt * k; this.a += this.av * dt; var e = Math.abs(this.av) < 0.05 ? 0 : 0; if (Math.abs(this.a) < 0.05 && Math.abs(this.av) < 0.5) this.av += 1.5 * (Math.random() < 0.5 ? 1 : -1); }
      this.jx += this.jv * dt; if (this.jx < 50 || this.jx > this.W - 130) this.jv = -this.jv;
      if (this.fly) { var f = this.fly; f.vy += 700 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt * 6;
        if (f.y > this.jy - 40 && f.vy > 0) { if (Math.abs(f.x - this.jx) < 30) { smp("glass", 0.4, 1.4); syn("ding", 0.3); this.good(1, this.jx, this.jy - 90, Math.abs(f.x - this.jx) < 10); this.newC(); } else if (f.y > this.jy + 40) { syn("thud", 0.3); smp("soft", 0.3, 0.8); this.hurt(); if (this.state !== "play") return; this.newC(); } } else if (f.x < -40 || f.x > this.W + 40) { this.hurt(); if (this.state !== "play") return; this.newC(); } }
    },
    candy: function (c, x, y, r) { c.save(); c.translate(x, y); c.rotate(r); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-26, -10); c.lineTo(-26, 10); c.fill(); c.beginPath(); c.moveTo(14, 0); c.lineTo(26, -10); c.lineTo(26, 10); c.fill(); dot(c, 0, 0, 15, "#ff4d6d"); c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 9, 0.3, 2.6); c.stroke(); c.restore(); },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#ffe8c4"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffd9a4"; for (var i = 0; i < W; i += 50) c.fillRect(i, 0, 25, H); c.fillStyle = "#8a5a33"; c.fillRect(this.ax - 30, this.ay - 20, 60, 14); dot(c, this.ax, this.ay, 6, "#5d3a1e");
      if (!this.fly) { var x = this.ax + Math.sin(this.a) * this.L, y = this.ay + Math.cos(this.a) * this.L; c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.ax, this.ay); c.lineTo(x, y); c.stroke(); this.candy(c, x, y, this.a); }
      else { this.candy(c, this.fly.x, this.fly.y, this.fly.r); c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.ax, this.ay); c.lineTo(this.ax + Math.sin(this.a) * 40, this.ay + 40); c.stroke(); }
      c.fillStyle = "#c98a4b"; c.fillRect(0, this.jy + 40, W, H); var jx = this.jx, jy = this.jy; c.fillStyle = "rgba(220,240,255,0.7)"; c.fillRect(jx - 34, jy - 40, 68, 80); c.fillStyle = "#ff4d6d"; c.fillRect(jx - 38, jy - 46, 76, 10); c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 3; c.beginPath(); c.moveTo(jx - 24, jy - 30); c.lineTo(jx - 24, jy + 20); c.stroke();
      for (i = 0; i < 4; i++) this.candy(c, jx - 14 + (i % 2) * 26, jy + 26 - Math.floor(i / 2) * 18, i);
      if (!this.fly) { var vx = Math.cos(this.a) * this.av * this.L, vy = -Math.sin(this.a) * this.av * this.L, px = this.ax + Math.sin(this.a) * this.L, py = this.ay + Math.cos(this.a) * this.L, T = 0, yy = py, vyy = vy; for (var q = 0; q < 200 && yy < jy - 40; q++) { vyy += 700 / 60; yy += vyy / 60; T += 1 / 60; } var lx = px + vx * T; if (Math.abs(lx - jx) < 20 && vyy > 0) this.ghost(this.cx + 60, H - this.pb - 40, now); }
    }
  }), "kitchen", ["Tocá para cortar la soga", "Que caiga en el frasco", "Perdés si cae afuera"]);

  /* M5. Piedras del río: las piedras se hunden y vuelven a salir; tocá para saltar a la siguiente cuando está afuera */
  RG("rio", "Piedras del río", "Las piedras del río se hunden y vuelven a salir: tocá para saltar a la siguiente cuando está afuera del agua.", "#3fa7d6", G("Rio", { jz: true, real: true, noRamp: true,
    init: function () { this.st3 = []; this.cur = 0; this.off = 0; this.jt = -1; for (var i = 0; i < 8; i++) this.addS(); this.st3[0].ph = 0; this.st3[0].safe = 2.5; },
    addS: function () { var n = this.st3.length; this.st3.push({ x: n * 120, y: rnd(-40, 40), ph: rnd(0, 6), sp: rnd(1.0, 1.8) }); },
    up: function (s) { return s.safe > 0 || Math.sin(s.ph) > -0.35; },
    act: function () { if (this.jt >= 0) return; this.jt = 0; syn("whoosh", 0.25, 1.3); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), i; for (i = 0; i < this.st3.length; i++) { var s = this.st3[i]; if (s.safe > 0) s.safe -= dt; else s.ph += s.sp * k * dt; }
      var cs = this.st3[this.cur]; if (!this.up(cs) && this.jt < 0) { syn("splash", 0.5, 0.8); this.hurt(); if (this.state !== "play") return; cs.safe = 1.5; cs.ph = PI / 2; }
      if (this.jt >= 0) { this.jt += dt; if (this.jt >= 0.45) { this.jt = -1; this.cur++; var ns = this.st3[this.cur]; if (this.up(ns)) { ns.safe = 0.5; syn("thud", 0.25, 1.4); smp("wood", 0.2, 1.6); this.good(1, ns.x - this.off, this.H * 0.55 + ns.y - 60, Math.sin(ns.ph) > 0.6); } else { syn("splash", 0.5, 0.8); this.hurt(); if (this.state !== "play") return; ns.safe = 1.5; ns.ph = PI / 2; } if (this.cur > 2) { this.st3.shift(); this.cur--; this.addS(); } } }
      var tgt = this.st3[this.cur].x - 80; if (this.jt >= 0) tgt = this.st3[this.cur].x + (this.st3[this.cur + 1].x - this.st3[this.cur].x) * (this.jt / 0.45) - 80; this.off += (tgt - this.off) * Math.min(1, dt * 6);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, wy = H * 0.55; c.fillStyle = "#6fb24e"; c.fillRect(0, 0, W, wy - 160); for (i = 0; i < 6; i++) art(c, "sg_tree_oak", ((i * 120 - this.off * 0.3) % (W + 120) + W + 120) % (W + 120) - 60, wy - 190, 80);
      c.fillStyle = "#3fa7d6"; c.fillRect(0, wy - 160, W, 320); c.fillStyle = "rgba(255,255,255,0.4)"; for (i = 0; i < 18; i++) c.fillRect(((i * 53 - this.off * 1.2 - now / 8) % (W + 60) + W + 60) % (W + 60) - 30, wy - 150 + (i % 9) * 34, 26, 3); c.fillStyle = "#6fb24e"; c.fillRect(0, wy + 160, W, H);
      for (i = 0; i < this.st3.length; i++) { var s = this.st3[i], x = s.x - this.off, y = wy + s.y, sk = s.safe > 0 ? 0 : clamp((-Math.sin(s.ph) + 0.35) / 0.7, 0, 1); if (x < -60 || x > W + 60) continue; c.fillStyle = "rgba(255,255,255,0.4)"; c.beginPath(); c.ellipse(x, y + 10, 40 + sk * 6, 10, 0, 0, TAU); c.fill(); c.fillStyle = sk > 0.99 ? "rgba(120,120,130,0.3)" : "#8f98a3"; c.beginPath(); c.ellipse(x, y + sk * 16, 34, 16 * (1 - sk * 0.7), 0, PI, TAU); c.fill(); c.fillStyle = "#a8b0ba"; c.beginPath(); c.ellipse(x - 6, y - 6 + sk * 16, 14, 4 * (1 - sk), 0, 0, TAU); c.fill(); }
      var a = this.st3[this.cur], b = this.st3[this.cur + 1], px, py; if (this.jt >= 0) { var u = this.jt / 0.45; px = a.x + (b.x - a.x) * u - this.off; py = wy + a.y + (b.y - a.y) * u - 40 - Math.sin(u * PI) * 70; } else { px = a.x - this.off; py = wy + a.y - 40; }
      c.save(); c.translate(px, py); c.globalAlpha = this.fadeA(); art(c, "pr_frog" + (this.jt >= 0 ? "_move" : ""), 0, 0, 56); c.restore(); c.globalAlpha = 1;
      if (this.jt < 0 && b && Math.sin(b.ph) > 0.2 && Math.sin(b.ph + b.sp * 0.45) > -0.2) this.ghost(this.cx + 60, H - this.pb - 40, now);
    }
  }), "forest", ["Tocá para saltar", "Cuando la piedra está afuera", "Perdés si caés al agua"]);

  /* M6. Manguera: el chorro va y viene solo; mantené apretado cuando apunta a una ventana con fuego */
  RG("manguera", "Manguera", "El chorro de la manguera va y viene solo: mantené apretado cuando apunta a una ventana con fuego hasta apagarla.", "#ff4d6d", G("Manguera", { jz: true, real: true, ctl: "hold",
    init: function () { this.ang = 0; this.av = 1.2; this.ws = []; for (var r = 0; r < 4; r++) for (var c2 = 0; c2 < 3; c2++) this.ws.push({ r: r, c: c2, f: 0 }); this.sp = 0.5; this.lp = synLoop("water"); this.waste = 0; this.bx = this.cx - 25; this.by = this.pt + 120; },
    wx: function (w) { return this.bx - 80 + w.c * 80; }, wy: function (w) { return this.by + 30 + w.r * 70; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.ang += this.av * k * dt; var sweep = Math.sin(this.ang), aimX = this.bx + sweep * 130, aimY = this.by + 30 + (Math.sin(this.ang * 1.37) * 0.5 + 0.5) * 210;
      this.aimX = aimX; this.aimY = aimY;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.6, 2.6) / k; var free = this.ws.filter(function (w) { return !w.f; }); if (free.length) { free[Math.floor(Math.random() * free.length)].f = 0.3; syn("sizzle", 0.2, 0.8); } }
      var onFire = null; for (i = 0; i < this.ws.length; i++) { var w = this.ws[i]; if (w.f) { w.f = Math.min(1.6, w.f + 0.07 * k * dt); if (Math.abs(this.wx(w) - aimX) < 36 && Math.abs(this.wy(w) - aimY) < 34) onFire = w; if (w.f >= 1.6) { w.f = 0; smp("boom", 0.4, 0.8); syn("rumble", 0.4); this.hurt(); if (this.state !== "play") return; } } }
      if (this.holding) { this.lp.set(0.25, 1); if (onFire) { onFire.f -= 3.0 * dt; if (onFire.f <= 0) { onFire.f = 0; syn("sizzle", 0.4, 1.2); syn("ding", 0.2, 1.2); this.good(1, this.wx(onFire), this.wy(onFire) - 40, false); } } } else this.lp.set(0.0001, 1);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#2a2f45"; c.fillRect(0, 0, W, H); nightCity(c, W, H, H - this.pb - 60, 3); c.fillStyle = "rgba(20,20,40,0.4)"; c.fillRect(0, 0, W, H);
      var bx = this.bx; c.fillStyle = "#b9785a"; c.fillRect(bx - 130, this.by - 10, 260, H); c.fillStyle = "#9a5f45"; c.fillRect(bx - 140, this.by - 20, 280, 14);
      for (i = 0; i < this.ws.length; i++) { var w = this.ws[i], x = this.wx(w), y = this.wy(w); c.fillStyle = w.f ? "#3a1a14" : "#ffe7a3"; c.fillRect(x - 24, y - 26, 48, 52); c.strokeStyle = "#5d3a2e"; c.lineWidth = 3; c.strokeRect(x - 24, y - 26, 48, 52);
        if (w.f) { var s = Math.min(1, w.f), fh = 20 + 30 * s; for (var q = 0; q < 3; q++) { c.fillStyle = ["#ff6b1a", "#ff9f1c", "#ffd23f"][q]; c.beginPath(); c.moveTo(x - 18 + q * 6, y + 24); c.quadraticCurveTo(x - 10 + q * 5, y - fh * 0.4, x + Math.sin(now / 80 + q) * 5, y + 24 - fh - q * 4 + 8); c.quadraticCurveTo(x + 8 - q * 3, y - fh * 0.4, x + 18 - q * 6, y + 24); c.fill(); } if (w.f > 1) { c.fillStyle = "rgba(255,77,109,0.5)"; c.fillRect(x - 24, y + 30, 48 * (w.f - 1) / 0.6, 4); } } }
      var hx = this.cx - 25, hy = H - this.pb - 60; person(c, "tn_m_hold", hx - 30, hy, 110, false); c.fillStyle = "#ff4d6d"; c.fillRect(hx - 50, hy - 64, 40, 10);
      if (this.holding) { c.strokeStyle = "rgba(140,210,255,0.85)"; c.lineWidth = 10; c.beginPath(); c.moveTo(hx, hy - 30); c.quadraticCurveTo((hx + this.aimX) / 2, this.aimY + 60, this.aimX, this.aimY); c.stroke(); for (i = 0; i < 6; i++) dot(c, this.aimX + rnd(-14, 14), this.aimY + rnd(-14, 14), 4, "#d6f0ff"); }
      else { c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 2; c.setLineDash([5, 6]); c.beginPath(); c.moveTo(hx, hy - 30); c.lineTo(this.aimX, this.aimY); c.stroke(); c.setLineDash([]); c.strokeStyle = "rgba(255,255,255,0.7)"; c.beginPath(); c.arc(this.aimX, this.aimY, 14, 0, TAU); c.stroke(); }
      var on = false; for (i = 0; i < this.ws.length; i++) { var w2 = this.ws[i]; if (w2.f && Math.abs(this.wx(w2) - this.aimX) < 36 && Math.abs(this.wy(w2) - this.aimY) < 34) on = true; } if (on && !this.holding) this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "city", ["Mantené apretado", "Cuando apunta al fuego", "Perdés si se quema una ventana"]);

  /* M7. Linterna: en la oscuridad se acercan bichos; mantené para prender la linterna y espantarlos, pero la pila se gasta */
  RG("linterna2", "Linterna", "En la carpa a oscuras se acercan bichos: mantené apretado para prender la linterna y espantarlos. La pila se gasta: soltá para que se cargue.", "#ffd23f", G("Linterna2", { jz: true, real: true, ctl: "hold",
    init: function () { this.bat = 1; this.ms = []; this.sp = 1; this.kx = this.cx - 25; this.ky = this.H - this.pb - 120; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, on = this.holding && this.bat > 0; if (on) { this.bat = Math.max(0, this.bat - 0.28 * dt); } else this.bat = Math.min(1, this.bat + 0.22 * dt);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.0, 1.9) / k; var a = rnd(-PI * 0.95, -PI * 0.05), d = 380; this.ms.push({ a: a, d: d, v: rnd(45, 70) * k, run: 0, k: Math.floor(Math.random() * 3) }); syn("squeak", 0.08, 0.5); }
      for (i = this.ms.length - 1; i >= 0; i--) { var m = this.ms[i]; if (m.run) { m.d += 300 * dt; if (m.d > 500) this.ms.splice(i, 1); continue; } m.d -= m.v * dt; if (on && m.d < 330) { m.lit = (m.lit || 0) + dt; if (m.lit > 0.25) { m.run = 1; syn("squeak", 0.3, 1.6); this.good(1, this.kx + Math.cos(m.a) * m.d, this.ky + Math.sin(m.a) * m.d - 30, false); } } if (m.d < 40) { this.ms.splice(i, 1); syn("rumble", 0.4); smp("hurt", 0.4); this.hurt(); if (this.state !== "play") return; } }
      if (on && Math.random() < dt * 2) syn("buzz", 0.03, 3);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, on = this.holding && this.bat > 0; c.fillStyle = on ? "#3a3a52" : "#0c0c16"; c.fillRect(0, 0, W, H);
      if (on) { c.fillStyle = "rgba(255,240,170,0.18)"; c.beginPath(); c.arc(this.kx, this.ky, 330, 0, TAU); c.fill(); }
      c.fillStyle = on ? "#5a4a3a" : "#14121a"; c.beginPath(); c.moveTo(0, H); c.lineTo(this.kx, this.pt + 60); c.lineTo(W, H); c.fill(); c.strokeStyle = on ? "#7a6a5a" : "#1e1b26"; c.lineWidth = 4; c.beginPath(); c.moveTo(this.kx, this.pt + 60); c.lineTo(this.kx, H); c.stroke();
      for (i = 0; i < this.ms.length; i++) { var m = this.ms[i], x = this.kx + Math.cos(m.a) * m.d, y = this.ky + Math.sin(m.a) * m.d; if (on || m.d < 120) { c.save(); c.translate(x, y); c.globalAlpha = on ? 1 : 0.5; var col = ["#5d4a8a", "#3a6a4a", "#8a3a4a"][m.k]; dot(c, 0, 0, 22, col); for (var q = -1; q <= 1; q += 2) { c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(q * 16, 6); c.lineTo(q * 28, 18 + Math.sin(now / 80) * 4); c.stroke(); } dot(c, -7, -4, 6, "#ffffff"); dot(c, 7, -4, 6, "#ffffff"); dot(c, -6, -4, 3, "#1b1e24"); dot(c, 8, -4, 3, "#1b1e24"); c.restore(); c.globalAlpha = 1; } else { dot(c, x - 6, y - 4, 3, "#ffe066"); dot(c, x + 6, y - 4, 3, "#ffe066"); } }
      c.globalAlpha = this.fadeA(); person(c, "tn_a_hold", this.kx, this.ky, 100, false); c.globalAlpha = 1; c.fillStyle = "#3a4048"; c.fillRect(this.kx + 14, this.ky - 14, 22, 12); dot(c, this.kx + 38, this.ky - 8, 6, on ? "#fff3b0" : "#5d6570");
      c.fillStyle = "rgba(255,255,255,0.2)"; c.fillRect(20, this.pt + 24, W - 110, 10); c.fillStyle = this.bat < 0.25 ? "#ff4d6d" : "#3ddc84"; c.fillRect(20, this.pt + 24, (W - 110) * this.bat, 10);
      var near = false; for (i = 0; i < this.ms.length; i++) if (!this.ms[i].run && this.ms[i].d < 200) near = true; if (near && !this.holding) this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "cave", ["Mantené: linterna", "Espantá a los bichos", "Perdés si te alcanzan"]);

  /* M8. Oso pescador: los salmones saltan la cascada; tocá para que el oso dé el zarpazo cuando pasa uno por delante */
  RG("oso2", "Oso pescador", "Los salmones saltan por la cascada: tocá para que el oso tire el zarpazo justo cuando uno le pasa por delante.", "#8a5a33", G("Oso2", { jz: true, real: true,
    init: function () { this.bx = this.cx - 25; this.by = this.H * 0.48; this.fs = []; this.sp = 0.8; this.sw = 0; this.cd = 0; },
    act: function () { if (this.cd > 0) return; this.sw = 0.2; this.cd = 0.45; syn("whoosh", 0.4, 0.9); var got = null; for (var i = 0; i < this.fs.length; i++) { var f = this.fs[i]; if (!f.got && Math.hypot(f.x - this.bx, f.y - (this.by - 20)) < 50) { got = f; break; } }
      if (got) { got.got = 1; syn("splash", 0.3, 1.3); smp("punch", 0.4, 1.2); this.good(1, this.bx, this.by - 90, Math.hypot(got.x - this.bx, got.y - (this.by - 20)) < 20); } },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.sw = Math.max(0, this.sw - dt); this.cd = Math.max(0, this.cd - dt); this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.9, 1.6) / k; var d = Math.random() < 0.5 ? 1 : -1; var vx0 = rnd(150, 200) * Math.sqrt(k), tt = 170 / vx0, ty0 = this.by - 20 + rnd(-25, 25); this.fs.push({ x: this.bx - d * 170, y: this.by + 120, vx: d * vx0, vy: (ty0 - (this.by + 120) - 450 * tt * tt) / tt, d: d, got: 0 }); syn("splash", 0.15, 1.6); }
      for (i = this.fs.length - 1; i >= 0; i--) { var f = this.fs[i]; if (f.got) { f.y -= 100 * dt; f.gt = (f.gt || 0) + dt; if (f.gt > 0.5) this.fs.splice(i, 1); continue; } f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.y > this.by + 140 && f.vy > 0) { this.fs.splice(i, 1); syn("splash", 0.2, 1.2); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, bx = this.bx, by = this.by; c.fillStyle = "#9fd3e8"; c.fillRect(0, 0, W, H); rbg(c, "bge_mountains", W, by - 80, 0, "#9fd3e8");
      c.fillStyle = "#6f777f"; c.fillRect(0, by - 80, W, 60); c.fillStyle = "#5d6570"; c.fillRect(0, by - 24, W, 30);
      c.fillStyle = "#5fb3e0"; c.fillRect(bx - 110, by - 80, 220, 220); c.fillStyle = "rgba(255,255,255,0.6)"; for (i = 0; i < 12; i++) c.fillRect(bx - 100 + (i * 37) % 200, by - 80 + ((now / 3 + i * 40) % 220), 3, 24);
      c.fillStyle = "#3f8fc0"; c.fillRect(0, by + 120, W, H); c.fillStyle = "rgba(255,255,255,0.5)"; for (i = 0; i < 10; i++) c.fillRect(((i * 61 + now / 20) % (W + 40)) - 20, by + 130 + (i % 4) * 30, 30, 3); c.fillStyle = "#8f98a3"; c.beginPath(); c.ellipse(bx, by + 6, 60, 18, 0, 0, TAU); c.fill();
      for (i = 0; i < this.fs.length; i++) { var f = this.fs[i]; c.save(); c.translate(f.got ? bx + 30 : f.x, f.got ? by - 40 : f.y); c.rotate(f.got ? 0 : Math.atan2(f.vy, f.vx)); c.scale(1, f.d); c.fillStyle = "#e07a5f"; c.beginPath(); c.ellipse(0, 0, 24, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-20, 0); c.lineTo(-34, -10); c.lineTo(-34, 10); c.fill(); c.fillStyle = "#c9cfd6"; c.beginPath(); c.ellipse(4, -3, 16, 4, 0, 0, TAU); c.fill(); dot(c, 14, -2, 2, "#1b1e24"); c.restore(); }
      c.save(); c.translate(bx, by - 20); c.globalAlpha = this.fadeA(); c.fillStyle = "#7a4a2a"; c.beginPath(); c.ellipse(0, 20, 34, 30, 0, 0, TAU); c.fill(); art(c, "an_bear", 0, -24, 60); var sw = this.sw > 0 ? Math.sin((1 - this.sw / 0.2) * PI) : 0; c.save(); c.translate(26, 6); c.rotate(-0.4 - sw * 1.6); c.fillStyle = "#7a4a2a"; c.fillRect(-7, -4, 14, 34); dot(c, 0, 32, 10, "#6a3a1e"); c.restore(); c.save(); c.translate(-26, 6); c.rotate(0.4 + sw * 1.6); c.fillStyle = "#7a4a2a"; c.fillRect(-7, -4, 14, 34); dot(c, 0, 32, 10, "#6a3a1e"); c.restore(); c.restore(); c.globalAlpha = 1;
      for (i = 0; i < this.fs.length; i++) { var f2 = this.fs[i]; if (!f2.got && f2.vy > -200 && Math.hypot(f2.x - bx, f2.y - (by - 20)) < 90 && Math.abs(f2.x - bx) > 10 && Math.sign(bx - f2.x) === f2.d) { this.ghost(this.cx + 60, H - this.pb - 40, now); break; } }
    }
  }), "forest", ["Tocá para el zarpazo", "Cuando el salmón pasa adelante", "Perdés si se te escapa"]);

  /* M9. Sortija: la calesita gira; tocá cuando el caballito pasa por la sortija para agarrarla */
  RG("sortija2", "Sortija", "La calesita gira: tocá justo cuando tu caballito pasa debajo de la sortija para estirar la mano y agarrarla.", "#ff9fbf", G("Sortija2", { jz: true, real: true, noRamp: true,
    init: function () { this.a = 0; this.R = Math.min(130, (this.W - 100) * 0.4); this.ox = this.cx - 25; this.oy = this.H * 0.55; this.rx = this.ox + this.R; this.reach = 0; this.got = 0; this.tries = 0; },
    act: function () { if (this.reach > 0) return; this.reach = 0.25; syn("whoosh", 0.25, 1.4); var x = this.ox + Math.cos(this.a) * this.R; var d = Math.abs(x - this.rx) + (Math.sin(this.a) < 0 ? 999 : 0); if (d < 26 && Math.abs(Math.sin(this.a)) < 0.5) { this.good(1, this.rx, this.oy - 200, d < 8); syn("ding", 0.35, 1.2); smp("bell", 0.3); this.got = 0.6; } else { smp("error", 0.25); this.hurt(); } },
    step: function (dt) { var k = 1 + Math.min(1.4, this.t * 0.014); this.a += 1.2 * k * dt; this.reach = Math.max(0, this.reach - dt); this.got = Math.max(0, this.got - dt); if (Math.floor(this.a / PI) !== Math.floor((this.a - 1.2 * k * dt) / PI)) syn("ding", 0.04, 0.7); },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, ox = this.ox, oy = this.oy, R = this.R; c.fillStyle = "#2a1f3d"; c.fillRect(0, 0, W, H); for (i = 0; i < 30; i++) dot(c, (i * 89) % W, (i * 41) % (H * 0.35), 2, "#ffe7a3");
      c.fillStyle = "#c23b32"; c.beginPath(); c.moveTo(ox - R - 40, oy - 180); c.lineTo(ox, oy - 260); c.lineTo(ox + R + 40, oy - 180); c.fill(); for (i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#ff4d6d"; c.beginPath(); c.arc(ox - R - 40 + i * (2 * R + 80) / 9, oy - 180, 14, 0, PI); c.fill(); } for (i = 0; i < 12; i++) dot(c, ox - R - 30 + i * (2 * R + 60) / 11, oy - 176, 4, "#ffe066");
      c.fillStyle = "#e8d3a8"; c.fillRect(ox - 6, oy - 180, 12, 200); c.fillStyle = "#8a5a33"; c.beginPath(); c.ellipse(ox, oy + 30, R + 40, 34, 0, 0, TAU); c.fill(); c.fillStyle = "#a8743f"; c.beginPath(); c.ellipse(ox, oy + 22, R + 36, 28, 0, 0, TAU); c.fill();
      c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.rx + 30, this.pt + 20); c.lineTo(this.rx, oy - 150); c.stroke(); c.strokeStyle = this.got ? "rgba(255,210,63,0.3)" : "#ffd23f"; c.lineWidth = 4; c.beginPath(); c.arc(this.rx, oy - 140, 10, 0, TAU); c.stroke();
      var hs = []; for (i = 0; i < 4; i++) { var a = this.a + i * PI / 2; hs.push({ a: a, i: i, z: Math.sin(a) }); } hs.sort(function (p, q) { return p.z - q.z; });
      for (i = 0; i < hs.length; i++) { var h = hs[i], x = ox + Math.cos(h.a) * R, bob = Math.sin(now / 300 + h.i) * 8, y = oy - 40 + h.z * 20 + bob, s = 0.8 + h.z * 0.2; c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, oy - 176); c.lineTo(x, y + 20); c.stroke(); c.save(); c.translate(x, y); c.scale(s * (Math.cos(h.a + PI / 2) > 0 ? 1 : -1), s); c.fillStyle = ["#f4efe4", "#ffb3c6", "#9fe3ff", "#ffe066"][h.i]; c.beginPath(); c.ellipse(0, 10, 30, 14, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(22, 4); c.lineTo(34, -20); c.lineTo(44, -14); c.lineTo(32, 10); c.fill(); dot(c, 40, -16, 8, ["#f4efe4", "#ffb3c6", "#9fe3ff", "#ffe066"][h.i]); c.fillStyle = "#c23b32"; c.fillRect(-10, 0, 20, 8); c.restore();
        if (h.i === 0) { c.globalAlpha = this.fadeA(); person(c, this.reach > 0 ? "tn_f_cheer0" : "tn_f_idle", x, y - 34, 70 * s, Math.cos(h.a + PI / 2) < 0); c.globalAlpha = 1; } }
      var x0 = ox + Math.cos(this.a) * R; if (Math.sin(this.a) > 0 && x0 > this.rx - 60 && x0 < this.rx - 5) this.ghost(this.cx - 80, H - this.pb - 40, now);
    }
  }), "circus", ["Tocá cuando pasás por la sortija", "Estirá la mano", "Perdés si manoteás al aire"]);

  /* M10. Vidrios: se acercan paneles de vidrio; tocalos para romperlos antes de que te choquen */
  RG("vidrios2", "Vidrios", "Vas por un túnel y se acercan paneles de vidrio: tocalos para tirarles una bolita y romperlos antes de chocarlos.", "#9fe3ff", G("Vidrios2", { jz: true, real: true,
    init: function () { this.ps = []; this.sp = 0.5; this.bl = []; this.sh = []; this.z0 = 0; },
    proj: function (p) { var s = 0.12 + 0.88 * p.z * p.z; return { x: this.cx - 25 + (p.x - (this.cx - 25)) * s * 1.4, y: this.cy + (p.y - this.cy) * s * 1.4, w: p.w * s, h: p.h * s }; },
    act: function (x, y) { var best2 = null; for (var i = 0; i < this.ps.length; i++) { var q = this.proj(this.ps[i]); if (x > q.x - q.w / 2 - 14 && x < q.x + q.w / 2 + 14 && y > q.y - q.h / 2 - 14 && y < q.y + q.h / 2 + 14) { if (!best2 || this.ps[i].z > best2.z) best2 = this.ps[i]; } }
      this.bl.push({ x: x, y: y, t: 0 }); smp("click", 0.15, 1.8); if (best2) { var q2 = this.proj(best2); this.ps.splice(this.ps.indexOf(best2), 1); smp("glass", 0.6, rnd(0.9, 1.3)); syn("ice", 0.3, 1.2); for (var k2 = 0; k2 < 10; k2++) this.sh.push({ x: q2.x + rnd(-q2.w / 2, q2.w / 2), y: q2.y + rnd(-q2.h / 2, q2.h / 2), vx: rnd(-200, 200), vy: rnd(-200, 100), r: rnd(0, 6), s: rnd(8, 20) * (0.5 + best2.z), l: 1 }); this.good(1, q2.x, q2.y - q2.h / 2 - 10, best2.z < 0.5); } },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.013), i; this.z0 += dt * 0.6 * k; this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.3) / k; this.ps.push({ z: 0, x: rnd(60, this.W - 110), y: rnd(this.cy - 120, this.cy + 120), w: rnd(90, 150), h: rnd(110, 170) }); }
      for (i = this.ps.length - 1; i >= 0; i--) { var p = this.ps[i]; p.z += 0.32 * k * dt; if (p.z >= 1) { this.ps.splice(i, 1); smp("glass", 0.7, 0.6); syn("thud", 0.5, 0.8); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i]; s.vy += 600 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.r += dt * 5; s.l -= dt * 1.5; if (s.l <= 0) this.sh.splice(i, 1); }
      for (i = this.bl.length - 1; i >= 0; i--) { this.bl[i].t += dt; if (this.bl[i].t > 0.25) this.bl.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, cx = this.cx - 25, cy = this.cy; c.fillStyle = "#dfe9ef"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#c7d6df"; c.beginPath(); c.moveTo(0, 0); c.lineTo(cx - 40, cy - 40); c.lineTo(cx - 40, cy + 40); c.lineTo(0, H); c.fill(); c.beginPath(); c.moveTo(W, 0); c.lineTo(cx + 40, cy - 40); c.lineTo(cx + 40, cy + 40); c.lineTo(W, H); c.fill(); c.fillStyle = "#b2c4cf"; c.beginPath(); c.moveTo(0, H); c.lineTo(cx - 40, cy + 40); c.lineTo(cx + 40, cy + 40); c.lineTo(W, H); c.fill();
      c.strokeStyle = "rgba(120,150,170,0.5)"; c.lineWidth = 2; for (i = 0; i < 8; i++) { var u = ((i / 8 + this.z0) % 1), s = 0.12 + 0.88 * u * u, hw = (W * 0.7) * s, hh = (H * 0.5) * s; c.strokeRect(cx - hw, cy - hh, hw * 2, hh * 2); }
      var sorted = this.ps.slice().sort(function (a, b) { return a.z - b.z; }); for (i = 0; i < sorted.length; i++) { var p = sorted[i], q = this.proj(p); c.fillStyle = "rgba(160,220,245," + (0.35 + p.z * 0.3) + ")"; c.fillRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h); c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 2 + p.z * 3; c.strokeRect(q.x - q.w / 2, q.y - q.h / 2, q.w, q.h); c.strokeStyle = "rgba(255,255,255,0.6)"; c.beginPath(); c.moveTo(q.x - q.w * 0.3, q.y - q.h * 0.4); c.lineTo(q.x - q.w * 0.1, q.y - q.h * 0.2); c.stroke(); }
      for (i = 0; i < this.sh.length; i++) { var s2 = this.sh[i]; c.save(); c.translate(s2.x, s2.y); c.rotate(s2.r); c.globalAlpha = s2.l; c.fillStyle = "rgba(180,230,250,0.9)"; c.beginPath(); c.moveTo(0, -s2.s / 2); c.lineTo(s2.s / 2, s2.s / 3); c.lineTo(-s2.s / 3, s2.s / 2); c.fill(); c.restore(); } c.globalAlpha = 1;
      for (i = 0; i < this.bl.length; i++) dot(c, this.bl[i].x, this.bl[i].y, 12 * (1 - this.bl[i].t / 0.25) + 2, "#5d6570");
      var n = null; for (i = 0; i < this.ps.length; i++) if (!n || this.ps[i].z > n.z) n = this.ps[i]; if (n) { var qq = this.proj(n); this.ghost(qq.x, qq.y, now); }
    }
  }), "build", ["Tocá los vidrios", "Rompelos antes de llegar", "Perdés si chocás uno"]);
