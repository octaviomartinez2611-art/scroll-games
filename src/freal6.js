  /* ---------- juegos con dibujos reales, tanda 6 (Kenney) ---------- */

  /* 30. Abeja: tocá para aletear y pasá entre los pilares de pasto */
  var Abeja = G("Abeja", { jz: true, real: true,
    init: function () { this.x = this.W * 0.28; this.y = this.cy - 40; this.vy = 0; this.off = 0; this.ob = []; this.fl = []; this.nx = this.W + 60; },
    act: function () { this.vy = -360; smp("pluck", 0.25, 1.5 + Math.random() * 0.2); },
    step: function (dt) {
      var k = 1 + Math.min(0.5, this.t * 0.005), v = 160 * k, i; this.off += v * dt; this.vy = Math.min(520, this.vy + 1150 * dt); this.y += this.vy * dt;
      var top = this.pt + 20, bot = this.H - this.pb - 40, hit = false;
      if (this.y > bot - 16) { this.y = bot - 16; this.vy = -280; hit = true; } if (this.y < top) { this.y = top; this.vy = 0; }
      while (this.nx - this.off < this.W + 100) { var gap = Math.max(170, 230 - this.score * 2), gy = rnd(top + 40 + gap / 2, bot - 40 - gap / 2); this.ob.push({ wx: this.nx, gy: gy, gap: gap }); this.fl.push({ wx: this.nx, y: gy }); this.nx += rnd(250, 300); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.wx - this.off; if (sx < -80) { this.ob.splice(i, 1); continue; }
        if (Math.abs(this.x - sx) < 32 + 18 && (this.y - 16 < o.gy - o.gap / 2 || this.y + 16 > o.gy + o.gap / 2)) hit = true;
        if (!o.ok && sx < this.x - 40) { o.ok = 1; this.add(1); } }
      for (i = this.fl.length - 1; i >= 0; i--) { var f = this.fl[i], fx = f.wx - this.off; if (fx < -40) { this.fl.splice(i, 1); continue; } if (Math.hypot(fx - this.x, f.y - this.y) < 34) { this.fl.splice(i, 1); smp("select", 0.35, 1.3); this.good(1, fx, f.y - 30, false); } }
      if (hit && this.invuln <= 0) { smp("punch", 0.5); this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_grass", W, H, this.off * 0.2, "#cfeaf7");
      var bs = 64, top = this.pt + 20, bot = this.H - this.pb - 40;
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i], sx = o.wx - this.off, a = o.gy - o.gap / 2, b = o.gy + o.gap / 2, y;
        for (y = b; y < H + bs; y += bs) art(c, y === b ? "pr_grass" : "pr_grassCenter", sx, y + bs / 2, bs + 1);
        for (y = a; y > -bs; y -= bs) { c.save(); c.translate(sx, y - bs / 2); if (y === a) c.scale(1, -1); art(c, y === a ? "pr_grass" : "pr_grassCenter", 0, 0, bs + 1); c.restore(); } }
      for (i = 0; i < this.fl.length; i++) art(c, "pr_plantPurple", this.fl[i].wx - this.off, this.fl[i].y + Math.sin(now / 250 + i) * 4, 40);
      c.save(); c.translate(this.x, this.y); c.rotate(clamp(this.vy / 1000, -0.4, 0.5)); c.scale(-1, 1); c.globalAlpha = this.fadeA(); art(c, Math.floor(now / 70) % 2 ? "pr_bee" : "pr_bee_move", 0, 0, 54); c.restore(); c.globalAlpha = 1;
      this.ghost(this.x + 50, this.y + 60, now);
    }
  });
  regD("abeja", "Abeja", "Tocá para aletear. Pasá entre los pilares de pasto y juntá flores.", "#ffd23f", Abeja, "garden");

  /* 31. Nieve: el conejo corre solo; tocá para saltar los pinchos de hielo */
  var Nieve = G("Nieve", { jz: true, real: true,
    init: function () { this.gy = this.H - this.pb - 90; this.x = this.W * 0.26; this.y = this.gy; this.vy = 0; this.jn = 0; this.off = 0; this.ob = []; this.co = []; this.nx = this.W + 80; },
    act: function () { if (this.jn < 2) { this.vy = this.jn ? -600 : -740; this.jn++; smp("pluck", 0.3, this.jn > 1 ? 1.4 : 1.1); } },
    step: function (dt) {
      var k = 1 + Math.min(0.9, this.t * 0.01), v = 290 * k, i; this.off += v * dt; this.vy += 2200 * dt; this.y += this.vy * dt; if (this.y >= this.gy) { this.y = this.gy; this.vy = 0; this.jn = 0; }
      while (this.nx - this.off < this.W + 100) { var fly = this.t > 8 && Math.random() < 0.3; this.ob.push({ wx: this.nx, fly: fly, w: fly ? 0 : (Math.random() < 0.4 ? 2 : 1) }); if (Math.random() < 0.6) for (var q = 0; q < 3; q++) this.co.push({ wx: this.nx + 130 + q * 44, y: this.gy - 110 - Math.sin(q / 2 * Math.PI) * 40 }); this.nx += rnd(320, 460) * Math.sqrt(k); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.wx - this.off, oy = o.fly ? this.gy - 90 : this.gy, hw = o.fly ? 26 : 22 * o.w;
        if (!o.hit && Math.abs(sx - this.x) < hw + 14 && Math.abs(oy - this.y) < (o.fly ? 34 : 30) && this.invuln <= 0) { o.hit = 1; smp("glass", 0.5, 0.8); this.hurt(); if (this.state !== "play") return; }
        if (!o.ok && sx < this.x - 40) { o.ok = 1; if (!o.hit) this.add(1); } if (sx < -80) this.ob.splice(i, 1); }
      for (i = this.co.length - 1; i >= 0; i--) { var cc = this.co[i], cx = cc.wx - this.off; if (cx < -40) { this.co.splice(i, 1); continue; } if (Math.hypot(cx - this.x, cc.y - (this.y - 30)) < 40) { this.co.splice(i, 1); smp("select", 0.35, 1.3); this.good(1, cx, cc.y - 20, false); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "jp_bg_layer1", W, H, 0, "#d8f0fb"); rbg(c, "jp_bg_layer2", W, H, this.off * 0.1); rbg(c, "jp_bg_layer3", W, H, this.off * 0.3);
      var gw = 120, o = this.off % (gw - 4); for (var x = -o; x < W + gw; x += gw - 4) art(c, "jp_ground_snow", x + gw / 2, this.gy + 30, gw); c.fillStyle = "#f2fbff"; c.fillRect(0, this.gy + 50, W, H);
      for (i = 0; i < this.co.length; i++) art(c, "jp_gold_1", this.co[i].wx - this.off, this.co[i].y, 32);
      for (i = 0; i < this.ob.length; i++) { var ob = this.ob[i], sx = ob.wx - this.off; if (ob.hit) c.globalAlpha = 0.4; if (ob.fly) art(c, Math.floor(now / 120) % 2 ? "jp_wingMan1" : "jp_wingMan3", sx, this.gy - 90, 60); else for (var q = 0; q < ob.w; q++) art(c, "jp_spike_top", sx + (q - (ob.w - 1) / 2) * 30, this.gy - 4, 30); c.globalAlpha = 1; }
      c.save(); c.translate(this.x, this.y - 6); c.globalAlpha = this.fadeA(); art(c, this.y < this.gy ? "jp_bunny1_jump" : "jp_bunny1_stand", 0, -14, 54); c.restore(); c.globalAlpha = 1;
      this.ghost(this.x + 60, this.y - 110, now);
    }
  });
  regD("nieve", "Nieve", "El conejo corre solo: tocá para saltar los pinchos de hielo (podés saltar dos veces).", "#9fe3ff", Nieve, "snow");

  /* 32. Slalom: arrastrá al pingüino y pasá entre las banderas */
  var Slalom = G("Slalom", { jz: true, real: true, ctl: "drag",
    init: function () { this.x = this.cx - 20; this.tx = this.x; this.py = this.pt + 170; this.off = 0; this.gt = []; this.tr = []; this.trk = []; this.ny = 300; },
    drag: function (x) { this.tx = clamp(x, 24, this.W - 70); },
    step: function (dt) {
      var k = 1 + Math.min(1.1, this.t * 0.012), v = 230 * k, i, ox = this.x; this.off += v * dt; this.x += clamp(this.tx - this.x, -600 * dt, 600 * dt); this.lean = clamp((this.x - ox) / dt / 600, -1, 1);
      if (Math.random() < dt * 30) this.trk.push({ x: this.x, wy: this.off }); if (this.trk.length > 60) this.trk.shift();
      while (this.ny < this.off + this.H + 100) { var gw = Math.max(110, 170 - this.t * 1.2), gx = rnd(30 + gw / 2, this.W - 80 - gw / 2); this.gt.push({ wy: this.ny, x: gx, w: gw, col: this.gt.length % 2 }); if (Math.random() < 0.6) this.tr.push({ wy: this.ny + rnd(80, 140), x: Math.random() < 0.5 ? rnd(10, gx - gw / 2 - 40) : rnd(gx + gw / 2 + 40, this.W - 60) }); this.ny += rnd(220, 280); }
      for (i = this.gt.length - 1; i >= 0; i--) { var g = this.gt[i], sy = this.py + (g.wy - this.off); if (!g.ok && sy < this.py) { g.ok = 1; if (Math.abs(this.x - g.x) < g.w / 2) { smp("select", 0.35, 1.2); this.good(1, g.x, this.py - 30, Math.abs(this.x - g.x) < 14); } else { smp("error", 0.4); this.hurt(); if (this.state !== "play") return; } } if (sy < -60) this.gt.splice(i, 1); }
      for (i = this.tr.length - 1; i >= 0; i--) { var t = this.tr[i], ty = this.py + (t.wy - this.off); if (!t.hit && Math.abs(ty - this.py) < 26 && Math.abs(t.x - this.x) < 30 && this.invuln <= 0) { t.hit = 1; smp("soft", 0.6, 0.8); this.hurt(); if (this.state !== "play") return; } if (ty < -80) this.tr.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#f4fbff"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#e1f1fa"; for (i = 0; i < 6; i++) { var y = ((i * 170 - this.off * 1) % (H + 200) + H + 200) % (H + 200) - 100; c.beginPath(); c.ellipse((i * 113) % W, y, 120, 26, 0, 0, TAU); c.fill(); }
      c.strokeStyle = "#cfe6f3"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); for (i = 0; i < this.trk.length; i++) { var p = this.trk[i], sy = this.py + (p.wy - this.off); if (i) c.lineTo(p.x, sy); else c.moveTo(p.x, sy); } c.stroke();
      for (i = 0; i < this.tr.length; i++) art(c, "rc_tree_large", this.tr[i].x, this.py + (this.tr[i].wy - this.off), 60);
      for (i = 0; i < this.gt.length; i++) { var g = this.gt[i], gy = this.py + (g.wy - this.off), f = g.col ? "pr_flagRed1" : "pr_flagBlue1"; art(c, f, g.x - g.w / 2, gy - 22, 40); c.save(); c.translate(g.x + g.w / 2, gy - 22); c.scale(-1, 1); art(c, f, 0, 0, 40); c.restore(); }
      c.save(); c.translate(this.x, this.py); c.rotate((this.lean || 0) * 0.35); c.globalAlpha = this.fadeA(); art(c, "an_penguin", 0, 0, 54); c.restore(); c.globalAlpha = 1;
      this.ghostDrag(this.py + 80, now);
    }
  });
  regD("slalom", "Slalom", "Arrastrá al pingüino de costado y pasá entre las banderas. Esquivá los árboles.", "#9fe3ff", Slalom, "snow");

  /* 33. Curvas: arrastrá el auto y quedate en la ruta que dobla */
  var Curvas = G("Curvas", { jz: true, real: true, ctl: "drag",
    init: function () { this.x = this.cx - 20; this.tx = this.x; this.y = this.H - this.pb - 120; this.off = 0; this.ph = rnd(0, 10); this.outT = 0; },
    cxAt: function (wy) { var W = this.W - 60, a = Math.min(1, this.t * 0.02 + 0.3); return W / 2 + Math.sin(wy * 0.004 + this.ph) * W * 0.22 * a + Math.sin(wy * 0.0093 + this.ph * 2) * W * 0.1 * a; },
    rw: function () { return Math.max(120, 190 - this.t * 1.2); },
    drag: function (x) { this.tx = clamp(x, 20, this.W - 60); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), v = 300 * k; this.off += v * dt; var ox = this.x; this.x += clamp(this.tx - this.x, -650 * dt, 650 * dt); this.tl = clamp((this.x - ox) / dt / 650, -1, 1);
      var c0 = this.cxAt(this.off), out = Math.abs(this.x - c0) > this.rw() / 2 - 14;
      if (out) { this.outT += dt; if (this.outT > 0.12 && this.invuln <= 0) { smp("soft", 0.6, 0.7); this.burst(this.x, this.y, "#8fd36b", 10); this.hurt(); if (this.state !== "play") return; this.x = this.tx = c0; this.outT = 0; } } else this.outT = 0;
      this.dist = (this.dist || 0) + v * dt; if (this.dist > 260) { this.dist -= 260; this.add(1); smp("click", 0.12, 1.6); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, rw = this.rw(); rtile(c, "rc_grass", 0, 0, W, H, 128, this.off);
      for (var y = -8; y < H + 8; y += 8) { var wy = this.off + (this.y - y), cx = this.cxAt(wy); c.fillStyle = "#6b7480"; c.fillRect(cx - rw / 2, y, rw, 9); var st = Math.floor(wy / 40) % 2; c.fillStyle = st ? "#ff4d6d" : "#ffffff"; c.fillRect(cx - rw / 2 - 10, y, 10, 9); c.fillRect(cx + rw / 2, y, 10, 9); if (Math.floor(wy / 30) % 2) { c.fillStyle = "#f2f2f2"; c.fillRect(cx - 3, y, 6, 9); } }
      for (var s = 0; s < 8; s++) { var ty = ((s * 137 + this.off) % (H + 120)) - 60, twy = this.off + (this.y - ty), tcx = this.cxAt(twy), side = s % 2 ? 1 : -1; art(c, "rc_tree_small", clamp(tcx + side * (rw / 2 + 50), 20, W - 70), ty, 46); }
      c.globalAlpha = this.fadeA(); art(c, "rc_car_yellow_1", this.x, this.y, 58, null, (this.tl || 0) * 0.3); c.globalAlpha = 1;
      this.ghostDrag(this.y + 70, now);
    }
  });
  regD("curvas", "Curvas", "Arrastrá el auto de costado y quedate en la ruta que dobla.", "#ffd23f", Curvas, "road");

  /* 34. Rebotes: arrastrá la cama elástica y que los animales no toquen el piso */
  var Rebotes = G("Rebotes", { jz: true, real: true, ctl: "drag",
    init: function () { this.px = this.cx - 20; this.py = this.H - this.pb - 90; this.an = []; this.sp = 0.3; this.sq = 0; },
    drag: function (x) { this.px = clamp(x, 60, this.W - 110); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), i, max = 1 + Math.min(2, Math.floor(this.t / 10)); this.sq = Math.max(0, this.sq - dt * 5); this.sp -= dt;
      if (this.sp <= 0 && this.an.length < max) { this.sp = rnd(1.5, 2.5); this.an.push({ x: rnd(40, this.W - 100), y: this.pt - 20, vx: rnd(-60, 60), vy: 60, k: ANIM[Math.floor(Math.random() * ANIM.length)], a: 0, va: rnd(-2, 2) }); }
      for (i = this.an.length - 1; i >= 0; i--) { var a = this.an[i]; a.vy += 700 * k * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.a += a.va * dt;
        if (a.x < 24) { a.x = 24; a.vx = Math.abs(a.vx); } if (a.x > this.W - 84) { a.x = this.W - 84; a.vx = -Math.abs(a.vx); }
        if (a.vy > 0 && a.y > this.py - 40 && a.y < this.py && Math.abs(a.x - this.px) < 70) { a.vy = -rnd(620, 720) * Math.sqrt(k); a.vx = (a.x - this.px) * 3 + rnd(-40, 40); a.va = rnd(-5, 5); this.sq = 1; smp("bong", 0.35, 1.2 + Math.random() * 0.3); this.good(1, a.x, a.y - 40, Math.abs(a.x - this.px) < 14); }
        if (a.y > this.H - this.pb + 10) { this.an.splice(i, 1); smp("soft", 0.6, 0.7); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colorfall", W, H, 0, "#f7c98b"); c.fillStyle = "#c98a4b"; c.fillRect(0, this.py + 40, W, H);
      for (i = 0; i < this.an.length; i++) { var a = this.an[i]; art(c, "an_" + a.k, a.x, a.y, 60, null, a.a); }
      var px = this.px, py = this.py, sq = this.sq * 10; c.fillStyle = "#3a3a46"; c.fillRect(px - 62, py + 4, 8, 38); c.fillRect(px + 54, py + 4, 8, 38);
      c.strokeStyle = "#2b2d33"; c.lineWidth = 6; c.beginPath(); c.moveTo(px - 70, py); c.quadraticCurveTo(px, py + sq * 2, px + 70, py); c.stroke(); c.fillStyle = "#ff4d6d"; c.fillRect(px - 74, py - 6, 12, 12); c.fillRect(px + 62, py - 6, 12, 12);
      this.ghostDrag(py + 50, now);
    }
  });
  regD("rebotes", "Rebotes", "Arrastrá la cama elástica de costado: que ningún animal toque el piso.", "#ff9f1c", Rebotes, "circus");

  /* 35. Lluvia: arrastrá el paraguas y que no se moje el pollito */
  var Lluvia = G("Lluvia", { jz: true, real: true, ctl: "drag",
    init: function () { this.ux = this.cx - 20; this.cx3 = this.cx - 20; this.cd = 1; this.gy = this.H - this.pb - 70; this.dr = []; this.sp2 = []; this.cnt = 0; },
    drag: function (x) { this.ux = clamp(x, 40, this.W - 90); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.013), i; this.cx3 += this.cd * 60 * k * dt; if (this.cx3 > this.W - 100 || Math.random() < dt * 0.4) this.cd = -this.cd; if (this.cx3 < 40) this.cd = 1;
      var n = dt * 9 * k; while (n > 0) { if (Math.random() < n) this.dr.push({ x: rnd(10, this.W - 60), y: this.pt - 10, v: rnd(420, 520) }); n -= 1; }
      var uy = this.gy - 120;
      for (i = this.dr.length - 1; i >= 0; i--) { var d = this.dr[i]; d.y += d.v * dt;
        if (d.y > uy - 20 && d.y < uy + 10 && Math.abs(d.x - this.ux) < 64) { this.dr.splice(i, 1); this.sp2.push({ x: d.x, y: uy - 14, t: 0 }); this.cnt++; if (this.cnt % 4 === 0) { this.good(1, this.ux, uy - 40, false); smp("pop", 0.2, 1.6); } continue; }
        if (d.y > this.gy - 50 && Math.abs(d.x - this.cx3) < 22 && this.invuln <= 0) { this.dr.splice(i, 1); smp("soft", 0.5, 1.4); this.hurt(); if (this.state !== "play") return; continue; }
        if (d.y > this.gy + 10) { this.dr.splice(i, 1); this.sp2.push({ x: d.x, y: this.gy + 6, t: 0 }); } }
      for (i = this.sp2.length - 1; i >= 0; i--) { this.sp2[i].t += dt; if (this.sp2[i].t > 0.25) this.sp2.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_blue_land", W, H, 0, "#a9c9dd"); c.fillStyle = "rgba(40,60,90,0.35)"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#5fae5a"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#4e9a4a"; c.fillRect(0, this.gy, W, 6);
      c.strokeStyle = "rgba(200,230,255,0.85)"; c.lineWidth = 2; for (i = 0; i < this.dr.length; i++) { var d = this.dr[i]; c.beginPath(); c.moveTo(d.x, d.y - 12); c.lineTo(d.x, d.y); c.stroke(); }
      for (i = 0; i < this.sp2.length; i++) { var s = this.sp2[i]; c.globalAlpha = 1 - s.t / 0.25; c.beginPath(); c.arc(s.x, s.y, 4 + s.t * 30, Math.PI, TAU); c.stroke(); } c.globalAlpha = 1;
      c.save(); c.translate(this.cx3, this.gy - 26); c.scale(this.cd, 1); c.globalAlpha = this.fadeA(); art(c, "an_chick", 0, 0, 54); c.restore(); c.globalAlpha = 1;
      var ux = this.ux, uy = this.gy - 120; c.fillStyle = "#3a3a46"; c.fillRect(ux - 2, uy, 4, 70); c.strokeStyle = "#3a3a46"; c.lineWidth = 4; c.beginPath(); c.arc(ux + 8, uy + 70, 8, 0, Math.PI); c.stroke();
      for (i = 0; i < 6; i++) { c.fillStyle = i % 2 ? "#ffffff" : "#ff4d6d"; c.beginPath(); c.moveTo(ux, uy - 34); c.lineTo(ux - 66 + i * 22, uy); c.lineTo(ux - 66 + (i + 1) * 22, uy); c.fill(); }
      c.fillStyle = "#ff4d6d"; for (i = 0; i < 6; i++) { c.beginPath(); c.arc(ux - 55 + i * 22, uy, 11, 0, Math.PI); c.fill(); }
      this.ghostDrag(this.gy + 40, now);
    }
  });
  regD("lluvia", "Lluvia", "Arrastrá el paraguas de costado y que no se moje el pollito.", "#9fe3ff", Lluvia, "storm");
