  /* ---------- juegos con dibujos reales, tanda 4 (Kenney) ---------- */
  function spaceBg(c, W, H, scr) { if (typeof SC === "function") { SC(c, W, H, (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000, "space", { vy: scr || 0 }); return; } var bg = ART.ss_bg; if (okImg(bg)) { var o = scr % 256; for (var y = -256 + o; y < H; y += 256) for (var x = 0; x < W; x += 256) c.drawImage(bg, x, y, 257, 257); } else { c.fillStyle = "#2b1d3a"; c.fillRect(0, 0, W, H); } }

  /* 14. Invasores: la nave dispara sola; arrastrala y bajá a los invasores */
  var INV = ["ss2_enemyRed1", "ss2_enemyGreen2", "ss2_enemyBlack3", "ss2_enemyRed5"];
  var Invasores = G("Invasores", { jz: true, real: true, ctl: "drag",
    init: function () { this.px = this.cx; this.tx = this.cx; this.py = this.H - this.pb - 100; this.ls = []; this.el2 = []; this.bm = []; this.fire = 0.4; this.scr = 0; this.wave = 0; this.mkWave(); },
    mkWave: function () { this.en = []; this.wave++; var cols = 5, rows = 3 + Math.min(2, Math.floor(this.wave / 2)), gx = (this.W - 80) / cols; for (var r = 0; r < rows; r++) for (var q = 0; q < cols; q++) this.en.push({ ox: 20 + gx * (q + 0.5), oy: r * 58, k: INV[r % 4], hp: 1 }); this.fx = 0; this.fy = this.pt + 60; this.dir = 1; this.esp = 1.2; },
    drag: function (x) { this.tx = clamp(x, 34, this.W - 34); },
    step: function (dt) {
      var i, j, k = 1 + Math.min(1, this.wave * 0.12); this.scr += 40 * dt; this.px += clamp(this.tx - this.px, -900 * dt, 900 * dt);
      this.fire -= dt; if (this.fire <= 0) { this.fire = 0.28; this.ls.push({ x: this.px, y: this.py - 36 }); smp("laser", 0.15, 1.05 + Math.random() * 0.1); }
      var minx = 1e9, maxx = -1e9, maxy = 0; for (i = 0; i < this.en.length; i++) { minx = Math.min(minx, this.en[i].ox); maxx = Math.max(maxx, this.en[i].ox); maxy = Math.max(maxy, this.en[i].oy); }
      this.fx += this.dir * 40 * k * dt; if (this.fx + maxx > this.W - 70 && this.dir > 0) { this.dir = -1; this.fy += 18; } if (this.fx + minx < 26 && this.dir < 0) { this.dir = 1; this.fy += 18; } this.fy += 3 * k * dt;
      this.esp -= dt; if (this.esp <= 0 && this.en.length) { this.esp = rnd(0.7, 1.4) / k; var sh = this.en[Math.floor(Math.random() * this.en.length)]; this.el2.push({ x: this.fx + sh.ox, y: this.fy + sh.oy + 20 }); }
      for (i = this.ls.length - 1; i >= 0; i--) { var l = this.ls[i]; l.y -= 820 * dt; if (l.y < this.pt) { this.ls.splice(i, 1); continue; }
        for (j = this.en.length - 1; j >= 0; j--) { var e = this.en[j], ex = this.fx + e.ox, ey = this.fy + e.oy; if (Math.abs(l.x - ex) < 26 && Math.abs(l.y - ey) < 24) { this.ls.splice(i, 1); this.en.splice(j, 1); this.bm.push({ x: ex, y: ey, t: 0 }); smp("boom", 0.35, 1 + Math.random() * 0.3); this.burst(ex, ey, "#ff9f1c", 8); this.good(1, ex, ey, false); break; } } }
      for (i = this.el2.length - 1; i >= 0; i--) { var b = this.el2[i]; b.y += 300 * dt; if (b.y > this.H) { this.el2.splice(i, 1); continue; } if (Math.abs(b.x - this.px) < 30 && Math.abs(b.y - this.py) < 26 && this.invuln <= 0) { this.el2.splice(i, 1); this.bm.push({ x: this.px, y: this.py, t: 0 }); smp("hurt", 0.6); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.bm.length - 1; i >= 0; i--) { this.bm[i].t += dt; if (this.bm[i].t > 0.35) this.bm.splice(i, 1); }
      if (this.fy + maxy > this.py - 50 && this.en.length) { smp("hurt", 0.6); this.hurt(); if (this.state !== "play") return; this.fy = this.pt + 60; }
      if (!this.en.length) { smp("power", 0.5); this.add(3); this.mkWave(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; spaceBg(c, W, H, this.scr);
      for (i = 0; i < 5; i++) art(c, "ss_star", (i * 89 + 40) % W, ((i * 151 + this.scr * 1.5) % (H + 20)) - 10, 12);
      for (i = 0; i < this.en.length; i++) { var e = this.en[i]; art(c, e.k, this.fx + e.ox, this.fy + e.oy + Math.sin(now / 300 + i) * 3, 46); }
      for (i = 0; i < this.ls.length; i++) art(c, "ss_laser", this.ls[i].x, this.ls[i].y, 8);
      for (i = 0; i < this.el2.length; i++) art(c, "ss2_laserRed01", this.el2[i].x, this.el2[i].y, 8);
      for (i = 0; i < this.bm.length; i++) { var b = this.bm[i], k2 = b.t / 0.35; c.globalAlpha = 1 - k2; art(c, "ss_hit", b.x, b.y, 40 + 60 * k2, null, b.t * 6); c.globalAlpha = 1; }
      var fl = 14 + Math.sin(now / 40) * 4; art(c, "ss_fire", this.px - 13, this.py + 26 + fl / 2, 7, fl); art(c, "ss_fire", this.px + 13, this.py + 26 + fl / 2, 7, fl);
      c.globalAlpha = this.fadeA(); art(c, "ss_ship", this.px, this.py, 66); c.globalAlpha = 1;
      this.ghostDrag(this.py + 70, now);
    }
  });
  regD("invasores", "Invasores", "La nave dispara sola: arrastrala de costado, bajá a los invasores y esquivá sus tiros.", "#c77dff", Invasores, "space");

  /* 15. Hélice: mantené para subir con la hélice; esquivá los pinchos */
  var Helice = G("Helice", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = this.W * 0.28; this.y = this.cy; this.vy = 0; this.off = 0; this.ob = []; this.ca = []; this.nx = this.W + 80; },
    step: function (dt) {
      var k = 1 + Math.min(0.9, this.t * 0.01), v = 180 * k, i; this.off += v * dt; this.vy += (this.holding ? -1000 : 760) * dt; this.vy = clamp(this.vy, -360, 380); this.y += this.vy * dt;
      var top = this.pt + 40, bot = this.H - this.pb - 60; if (this.y < top) { this.y = top; this.vy = 0; } if (this.y > bot) { this.y = bot; this.vy = 0; }
      while (this.nx - this.off < this.W + 100) { var gap = Math.max(170, 240 - this.t * 1.3), gy = rnd(top + gap / 2, bot - gap / 2);
        for (var y = top - 10; y < gy - gap / 2; y += 52) this.ob.push({ wx: this.nx, y: y + 26 }); for (var y2 = bot + 10; y2 > gy + gap / 2; y2 -= 52) this.ob.push({ wx: this.nx, y: y2 - 26 });
        this.ca.push({ wx: this.nx, y: gy }); this.nx += rnd(250, 310); if (this.t > 10) this.ob.push({ wx: this.nx - 125, y: rnd(top + 40, bot - 40), solo: 1 }); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.wx - this.off; if (sx < -60) { this.ob.splice(i, 1); continue; } if (Math.hypot(sx - this.x, o.y - this.y) < 38 && this.invuln <= 0) { smp("punch", 0.6); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.ca.length - 1; i >= 0; i--) { var q = this.ca[i], qx = q.wx - this.off; if (qx < -40) { this.ca.splice(i, 1); continue; } if (Math.hypot(qx - this.x, q.y - this.y) < 40) { this.ca.splice(i, 1); smp("select", 0.4, 1.2); this.good(1, qx, q.y - 30, false); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "jp_bg_layer1", W, H, 0, "#b9e6f7"); rbg(c, "jp_bg_layer2", W, H, this.off * 0.1); rbg(c, "jp_bg_layer3", W, H, this.off * 0.25);
      art(c, "jp_cloud", W - ((this.off * 0.4) % (W + 200)) + 100, this.pt + 90, 110);
      for (i = 0; i < this.ca.length; i++) art(c, "jp_carrot", this.ca[i].wx - this.off, this.ca[i].y + Math.sin(now / 200 + i) * 4, 34, null, 0.5);
      for (i = 0; i < this.ob.length; i++) art(c, "jp_spikeBall1", this.ob[i].wx - this.off, this.ob[i].y, 58, null, now / 400 + i);
      c.save(); c.translate(this.x, this.y); c.rotate(clamp(this.vy / 1400, -0.25, 0.3)); c.globalAlpha = this.fadeA(); art(c, this.holding ? "jp_flyMan_fly" : "jp_flyMan_still_fly", 0, 0, 62); c.restore(); c.globalAlpha = 1;
      this.ghostHold(this.cx, this.cy + 120, now);
    }
  });
  regD("helice", "Hélice", "Mantené apretado para subir con la hélice y soltá para bajar. Esquivá los pinchos.", "#ffd23f", Helice, "sky");

  /* 16. Ranita: tocá para saltar a la plataforma de arriba y cruzá el río */
  var Ranita = G("Ranita", { jz: true, real: true,
    init: function () { this.lh = 90; this.rows = []; for (var r = 0; r < 30; r++) this.mkRow(r); this.row = 0; this.x = this.cx - 20; this.cam = 0; this.jt = 0; this.top = 0; this.fall = 0; },
    mkRow: function (r) { var bank = r === 0 || r % 6 === 0, k = 1 + Math.min(1, r * 0.03); var R = { bank: bank, dir: r % 2 ? 1 : -1, v: rnd(50, 90) * k, ps: [] }; if (!bank) { var w = rnd(100, 130), n = 2 + (Math.random() < 0.5 ? 1 : 0), gap = (this.W + 160) / n; for (var q = 0; q < n; q++) R.ps.push(q * gap + rnd(0, 40)); R.w = w; } this.rows[r] = R; },
    yOf: function (r) { return this.H - this.pb - 80 - (r - this.cam) * this.lh; },
    act: function () { if (this.jt > 0 || this.fall > 0) return; this.from = this.row; this.row++; this.jt = 0.22; smp("pluck", 0.35, 1.2); if (!this.rows[this.row + 25]) this.mkRow(this.row + 25); },
    land: function () { var R = this.rows[this.row]; if (R.bank) return true; for (var i = 0; i < R.ps.length; i++) { var px = this.px2(R, i); if (Math.abs(px - this.x) < R.w / 2 + 6) return true; } return false; },
    px2: function (R, i) { var span = this.W + 160; return ((R.ps[i] % span) + span) % span - 80; },
    step: function (dt) {
      var i, r; this.cam += (Math.max(0, this.row - 2) - this.cam) * Math.min(1, dt * 5);
      for (r = Math.max(0, Math.floor(this.cam) - 2); r < this.cam + 12; r++) { var R = this.rows[r]; if (!R || R.bank) continue; for (i = 0; i < R.ps.length; i++) R.ps[i] += R.dir * R.v * dt; }
      if (this.fall > 0) { this.fall -= dt; if (this.fall <= 0) { var b = this.row; while (b > 0 && !this.rows[b].bank) b--; this.row = b; this.x = this.cx - 20; } return; }
      if (this.jt > 0) { this.jt -= dt; if (this.jt <= 0) { if (this.land()) { smp("soft", 0.4, 1.2); if (this.row > this.top) { this.top = this.row; this.add(1); } } else { smp("drop", 0.5, 0.7); this.burst(this.x, this.yOf(this.row), "#9fe3ff", 12); this.hurt(); if (this.state !== "play") return; this.fall = 0.5; } } return; }
      var Rr = this.rows[this.row]; if (!Rr.bank) { this.x += Rr.dir * Rr.v * dt; if (this.x < 10 || this.x > this.W - 10) { smp("drop", 0.5, 0.7); this.hurt(); if (this.state !== "play") return; this.fall = 0.5; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, r, i, lh = this.lh;
      rtile(c, "pr_water", 0, 0, W, H, 70, now / 40);
      for (r = Math.max(0, Math.floor(this.cam) - 2); r < this.cam + 12; r++) { var R = this.rows[r]; if (!R) continue; var y = this.yOf(r);
        if (R.bank) { for (var x = 0; x < W + 64; x += 64) art(c, "pr_grass", x + 32, y + 6, 65); art(c, "pr_bush", 40, y - 34, 50); art(c, "pr_mushroomRed", W - 110, y - 30, 34); }
        else for (i = 0; i < R.ps.length; i++) art(c, "jp_ground_wood", this.px2(R, i), y + 8, R.w); }
      var y0 = this.yOf(this.jt > 0 ? this.from + (this.row - this.from) * (1 - this.jt / 0.22) : this.row) - 24 - (this.jt > 0 ? Math.sin((1 - this.jt / 0.22) * Math.PI) * 26 : 0);
      if (this.fall > 0) c.globalAlpha = Math.max(0, this.fall / 0.5);
      else c.globalAlpha = this.fadeA(); art(c, this.jt > 0 ? "pr_frog_move" : "pr_frog", this.x, y0, 56); c.globalAlpha = 1;
      this.ghost(this.cx + 40, this.cy + 100, now);
    }
  });
  regD("ranita", "Ranita", "Tocá para saltar a la madera de arriba y cruzá el río. Si caés al agua, perdés.", "#3ddc84", Ranita, "sea");

  /* 17. Paredes: tocá para saltar de pared a pared y esquivá los pinchos */
  var Paredes = G("Paredes", { jz: true, real: true,
    init: function () { this.side = -1; this.jx = 0; this.jt = 0; this.off = 0; this.sp = []; this.co = []; this.nx = 500; this.py = this.H * 0.62; this.ww = 60; },
    act: function () { if (this.jt > 0) return; this.side = -this.side; this.jt = 0.24; smp("pluck", 0.3, 1.3); },
    xOf: function (s) { return s < 0 ? this.ww + 26 : this.W - 62 - this.ww + 20 - 26; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), v = 230 * k, i; this.off += v * dt; if (this.jt > 0) this.jt = Math.max(0, this.jt - dt);
      while (this.nx < this.off + this.H + 200) { var s = Math.random() < 0.5 ? -1 : 1; this.sp.push({ wy: this.nx, s: s }); if (Math.random() < 0.6) this.co.push({ wy: this.nx + 110, x: this.W / 2 - 30 }); this.nx += rnd(190, 260) / Math.sqrt(k); }
      var x = this.jt > 0 ? this.xOf(-this.side) + (this.xOf(this.side) - this.xOf(-this.side)) * (1 - this.jt / 0.24) : this.xOf(this.side); this.x = x;
      for (i = this.sp.length - 1; i >= 0; i--) { var o = this.sp[i], sy = this.py - (o.wy - this.off); if (sy > this.H + 60) { this.sp.splice(i, 1); continue; }
        if (!o.hit && Math.abs(sy - this.py) < 40 && Math.abs(this.xOf(o.s) - x) < 30 && this.invuln <= 0) { o.hit = 1; smp("punch", 0.6); this.hurt(); if (this.state !== "play") return; }
        if (!o.ok && sy > this.py + 40) { o.ok = 1; if (!o.hit) this.add(1); } }
      for (i = this.co.length - 1; i >= 0; i--) { var q = this.co[i], qy = this.py - (q.wy - this.off); if (qy > this.H + 40) { this.co.splice(i, 1); continue; } if (Math.abs(qy - this.py) < 36 && Math.abs(q.x - x) < 40) { this.co.splice(i, 1); smp("select", 0.35, 1.3); this.good(1, q.x, qy - 20, false); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_shroom", W, H, 0, "#d9c2f0");
      var bw = this.ww, o = this.off % bw, rx = W - 62 - bw + 20;
      for (var y = -bw + o; y < H; y += bw) { art(c, "pr_brickGrey", bw / 2, y + bw / 2, bw + 1); art(c, "pr_brickGrey", rx + bw / 2, y + bw / 2, bw + 1); }
      for (i = 0; i < this.sp.length; i++) { var s = this.sp[i], sy = this.py - (s.wy - this.off); c.save(); c.translate(s.s < 0 ? bw + 16 : rx - 16, sy); c.rotate(s.s < 0 ? Math.PI / 2 : -Math.PI / 2); art(c, "pr_spikes", 0, 0, 56); c.restore(); }
      for (i = 0; i < this.co.length; i++) art(c, "pr_coinGold", this.co[i].x, this.py - (this.co[i].wy - this.off), 34);
      c.save(); c.translate(this.x, this.py); c.scale(this.side < 0 ? -1 : 1, 1); c.rotate(this.jt > 0 ? 0 : -Math.PI / 2 * 0); c.globalAlpha = this.fadeA(); art(c, this.jt > 0 ? "pr_alien_jump" : (Math.floor(now / 140) % 2 ? "pr_alien_climb1" : "pr_alien_climb2"), 0, 0, 60); c.restore(); c.globalAlpha = 1;
      this.ghost(this.cx, this.py + 90, now);
    }
  });
  regD("paredes", "Paredes", "Tocá para saltar de pared a pared y esquivá los pinchos.", "#c77dff", Paredes, "cave");

  /* 18. Picada: tocá rapidísimo para que tu auto gane la carrera */
  var Picada = G("Picada", { jz: true, real: true,
    init: function () { this.race = 0; this.newRace(); },
    newRace: function () { this.race++; this.me = 0; this.cpu = 0; this.vm = 0; this.vc = 0; this.go = 1.2; this.done = 0; this.len = 1400 + this.race * 100; this.cs = 160 + this.race * 18; },
    act: function () { if (this.done) return; if (this.go > 0) { return; } this.vm = Math.min(560, this.vm + 62); smp("click", 0.2, 1 + Math.min(0.6, this.vm / 900)); },
    step: function (dt) {
      if (this.done > 0) { this.done -= dt; if (this.done <= 0) this.newRace(); return; }
      if (this.go > 0) { var g0 = this.go; this.go -= dt; if (Math.ceil(g0 / 0.4) !== Math.ceil(this.go / 0.4)) smp(this.go <= 0 ? "bell" : "click", 0.35); return; }
      this.vm = Math.max(0, this.vm - this.vm * 1.2 * dt); this.vc += (this.cs - this.vc) * Math.min(1, dt * 1.5); this.me += this.vm * dt; this.cpu += this.vc * dt;
      if (this.me >= this.len || this.cpu >= this.len) { this.done = 1.2; if (this.me >= this.cpu) { smp("confirm", 0.5); this.add(3); this.burst(this.W * 0.35, this.pt + 120, "#ffd23f", 18); } else { smp("error", 0.5); this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; var cam = Math.max(this.me, this.cpu) - (H * 0.55); cam = Math.max(0, cam);
      rtile(c, "rc_grass", 0, 0, W, H, 128, cam);
      var rx = W * 0.12, rw = W * 0.62, im = ART.rc_road; if (okImg(im)) { var t = 128, sw = im.naturalWidth, sh = im.naturalHeight, oy = cam % t;
        for (var y = -t + oy; y < H; y += t) { c.drawImage(im, 0, 0, sw * 0.35, sh, rx, y, t * 0.35, t + 0.5); for (var x = rx + t * 0.35; x < rx + rw - t * 0.35; x += t * 0.3) c.drawImage(im, sw * 0.35, 0, sw * 0.3, sh, x, y, Math.min(t * 0.3, rx + rw - t * 0.35 - x) + 0.5, t + 0.5); c.drawImage(im, sw * 0.65, 0, sw * 0.35, sh, rx + rw - t * 0.35, y, t * 0.35, t + 0.5); } }
      c.fillStyle = "#ffffff"; for (var y2 = -40 + (cam % 60); y2 < H; y2 += 60) c.fillRect(rx + rw / 2 - 3, y2, 6, 30);
      var by = H - this.pb - 90, fy = by - (this.len - cam);
      for (i = 0; i < 10; i++) { c.fillStyle = i % 2 ? "#222" : "#fff"; c.fillRect(rx + 20 + i * (rw - 40) / 10, fy - 8, (rw - 40) / 10 + 1, 8); c.fillStyle = i % 2 ? "#fff" : "#222"; c.fillRect(rx + 20 + i * (rw - 40) / 10, fy, (rw - 40) / 10 + 1, 8); }
      art(c, "rc_tree_large", rx + rw + 40, fy, 70);
      art(c, "rc_car_black_1", rx + rw * 0.72, by - (this.cpu - cam), 60);
      art(c, "rc_car_red_1", rx + rw * 0.28, by - (this.me - cam), 60);
      if (this.go > 0) { art(c, "rc_lights", W * 0.4, this.pt + 140, 160); }
      if (this.go <= 0 && !this.done) this.ghost(W * 0.4, H * 0.6, now);
    }
  });
  regD("picada", "Picada", "Tocá rapidísimo para que tu auto rojo llegue antes que el negro.", "#ff4d6d", Picada, "city");

  /* 19. Sandía: tocá para tirar cuchillos a la sandía que gira; no le pegues a otro cuchillo */
  var Sandia = G("Sandia", { jz: true, real: true,
    init: function () { this.lvl = 0; this.newMelon(); this.fly = null; this.out = []; this.hv = []; },
    newMelon: function () { this.lvl++; this.ang = 0; this.av = (1.6 + this.lvl * 0.25) * (this.lvl % 2 ? 1 : -1); this.kn = []; this.need = 6 + Math.min(4, this.lvl); this.mx = this.cx - 25; this.my = this.pt + 200; this.mr = 74; for (var i = 0; i < Math.min(3, this.lvl - 1); i++) this.kn.push(rnd(0, TAU)); this.wob = 0; },
    act: function () { if (this.fly || this.brk > 0) return; this.fly = { y: this.H - this.pb - 120 }; smp("swish", 0.3, 1.4); },
    step: function (dt) {
      var i; this.ang += this.av * (1 + 0.3 * Math.sin(this.t * 1.3)) * dt; if (this.wob > 0) this.wob -= dt;
      if (this.brk > 0) { this.brk -= dt; for (i = 0; i < this.hv.length; i++) { var h = this.hv[i]; h.vy += 900 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; } if (this.brk <= 0) { this.hv = []; this.newMelon(); } }
      for (i = this.out.length - 1; i >= 0; i--) { var o = this.out[i]; o.vy += 1200 * dt; o.y += o.vy * dt; o.rot += 12 * dt; if (o.y > this.H + 60) this.out.splice(i, 1); }
      if (!this.fly) return; this.fly.y -= 1700 * dt;
      if (this.fly.y <= this.my + this.mr + 30) { var a = Math.PI / 2 - this.ang, bad = false; for (i = 0; i < this.kn.length; i++) { var d = Math.abs(((a - this.kn[i]) % TAU + TAU + Math.PI) % TAU - Math.PI); if (d < 0.2) bad = true; }
        if (bad) { this.out.push({ x: this.mx, y: this.my + this.mr + 40, vy: -300, rot: 0 }); this.fly = null; smp("metal", 0.6); this.hurt(); return; }
        this.kn.push(a); this.fly = null; this.wob = 0.12; smp("wood", 0.5, 1.2); this.good(1, this.mx, this.my + this.mr, false); this.burst(this.mx, this.my + this.mr, "#ff4d6d", 6);
        if (this.kn.length >= this.need) { this.brk = 0.9; smp("soft", 0.7, 0.8); smp("confirm", 0.4); this.add(3); this.burst(this.mx, this.my, "#ff4d6d", 20); this.hv = [{ x: this.mx, y: this.my, vx: -160, vy: -260, rot: this.ang, vr: -4, s: -1 }, { x: this.mx, y: this.my, vx: 160, vy: -260, rot: this.ang, vr: 4, s: 1 }]; this.kn = []; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "sg_bg_wood", 0, 0, W, H, 140);
      var wb = this.wob > 0 ? 4 : 0;
      if (this.brk > 0) { for (i = 0; i < this.hv.length; i++) { var h = this.hv[i]; rhalf(c, "fd_watermelon", h.x, h.y, this.mr * 2.2, 0, h.s, h.rot); } }
      else { for (i = 0; i < this.kn.length; i++) { var a = this.kn[i] + this.ang; c.save(); c.translate(this.mx + Math.cos(a) * (this.mr + 30), this.my + wb + Math.sin(a) * (this.mr + 30)); c.rotate(a + Math.PI / 2); kniv(c, 0, 0); c.restore(); }
        art(c, "fd_watermelon", this.mx, this.my + wb, this.mr * 2.2, null, this.ang); }
      for (i = 0; i < this.out.length; i++) { c.save(); c.translate(this.out[i].x, this.out[i].y); c.rotate(this.out[i].rot); kniv(c, 0, 0); c.restore(); }
      if (this.fly) { c.save(); c.translate(this.mx, this.fly.y); kniv(c, 0, 0); c.restore(); }
      else if (!(this.brk > 0)) { c.save(); c.translate(this.mx, this.H - this.pb - 120); kniv(c, 0, 0); c.restore(); }
      for (i = 0; i < this.need; i++) { c.fillStyle = i < this.kn.length ? "#ff4d6d" : "rgba(255,255,255,0.35)"; c.fillRect(W - 74, this.H - this.pb - 120 - i * 18, 10, 12); }
      this.ghost(this.cx, this.H - this.pb - 40, now);
    }
  });
  /* cuchillo de cocina (hoja gris y mango de madera), parado con la punta hacia arriba */
  function kniv(c, x, y) { c.fillStyle = "#d9dee6"; c.beginPath(); c.moveTo(x, y - 46); c.lineTo(x + 7, y - 30); c.lineTo(x + 7, y + 2); c.lineTo(x - 5, y + 2); c.lineTo(x - 5, y - 30); c.closePath(); c.fill(); c.fillStyle = "#aab3bf"; c.fillRect(x + 2, y - 30, 5, 32); c.fillStyle = "#8a5a33"; c.fillRect(x - 6, y + 2, 14, 26); c.fillStyle = "#6b4426"; c.fillRect(x - 6, y + 10, 14, 3); c.fillRect(x - 6, y + 19, 14, 3); }
  regD("sandia", "Sandía", "Tocá para tirar cuchillos a la sandía que gira. No le pegues a otro cuchillo.", "#ff4d6d", Sandia, "kitchen");

  /* 20. Dardos: el blanco se mueve; tocá para tirar cuando pasa por el medio */
  var Dardos = G("Dardos", { jz: true, real: true,
    init: function () { this.tx2 = this.cx - 25; this.ty = this.pt + 190; this.ph = 0; this.dt2 = []; this.fly = null; this.ax = this.cx - 25; },
    act: function () { if (this.fly) return; this.fly = { y: this.H - this.pb - 90 }; smp("swish", 0.25, 1.6); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.ph += dt * 1.6 * k; var amp = Math.min(this.W * 0.32, 60 + this.t * 3); this.tx2 = this.ax + Math.sin(this.ph) * amp;
      for (i = 0; i < this.dt2.length; i++) this.dt2[i].x = this.tx2 + this.dt2[i].dx;
      if (this.fly) { this.fly.y -= 1500 * dt; if (this.fly.y <= this.ty) { var d = Math.abs(this.ax - this.tx2); this.fly = null; var R = 56;
        if (d < R) { var pts = d < R * 0.25 ? 3 : (d < R * 0.6 ? 2 : 1); this.dt2.push({ dx: this.ax - this.tx2, x: this.ax }); if (this.dt2.length > 6) this.dt2.shift(); smp("wood", 0.5, 1 + pts * 0.1); this.good(pts, this.ax, this.ty - 40, pts === 3); this.burst(this.ax, this.ty, pts === 3 ? "#ffd23f" : "#ffffff", 6 + pts * 2); }
        else { smp("error", 0.4); this.hurt(); } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "sg_bg_wood", 0, 0, W, H, 128); art(c, "sg_curtain", 22, H * 0.42, 50, H * 0.9);
      art(c, "sg_stick_wood", this.tx2, this.ty + 120, 18, 160); art(c, "sg_target_red1", this.tx2, this.ty, 120);
      for (i = 0; i < this.dt2.length; i++) { art(c, "sg_shot_brown_large", this.dt2[i].x, this.ty, 22); dart(c, this.dt2[i].x, this.ty + 18, 0.6); }
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.setLineDash([6, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(this.ax, this.ty + 70); c.lineTo(this.ax, H - this.pb - 140); c.stroke(); c.setLineDash([]);
      dart(c, this.ax, this.fly ? this.fly.y : H - this.pb - 90, 1);
      this.ghost(this.cx, H - this.pb - 30, now);
    }
  });
  function dart(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "#c9ccd4"; c.beginPath(); c.moveTo(0, -34); c.lineTo(3, -18); c.lineTo(-3, -18); c.fill(); c.fillStyle = "#ff4d6d"; c.fillRect(-5, -18, 10, 30); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(0, 8); c.lineTo(12, 30); c.lineTo(0, 24); c.lineTo(-12, 30); c.closePath(); c.fill(); c.restore(); }
  regD("dardos", "Dardos", "El blanco se mueve: tocá para tirar el dardo cuando pasa por la línea. En el medio vale más.", "#ff9f1c", Dardos, "arcade");

  /* 21. Culebra: tocá a la izquierda o a la derecha para girar; comé frutas */
  var Culebra = G("Culebra", { jz: true, real: true,
    init: function () { this.cs2 = 34; this.cols = Math.floor((this.W - 70) / this.cs2); this.rws = Math.floor((this.H - this.pt - this.pb - 40) / this.cs2); this.ox = 10; this.oy = this.pt + 20; this.reset2(); },
    reset2: function () { var mx = Math.floor(this.cols / 2), my = Math.floor(this.rws * 0.6); this.body = [[mx, my], [mx, my + 1], [mx, my + 2]]; this.dir = [0, -1]; this.nd = null; this.acc = 0; this.food(); },
    food: function () { do { this.fd = [Math.floor(Math.random() * this.cols), Math.floor(Math.random() * this.rws)]; } while (this.body.some(function (b) { return b[0] === this.fd[0] && b[1] === this.fd[1]; }, this)); this.fk = ["apple", "strawberry", "cherries", "banana", "orange", "grapes"][Math.floor(Math.random() * 6)]; },
    act: function (x) { var d = this.nd || this.dir, left = x < this.W / 2; this.nd = left ? [d[1], -d[0]] : [-d[1], d[0]]; smp("click", 0.2, left ? 1 : 1.2); },
    step: function (dt) {
      var spd = 4.5 + Math.min(5, this.score * 0.15); this.acc += dt * spd; if (this.acc < 1) return; this.acc -= 1; if (this.nd) { this.dir = this.nd; this.nd = null; }
      var h = this.body[0], n = [h[0] + this.dir[0], h[1] + this.dir[1]];
      var hit = n[0] < 0 || n[1] < 0 || n[0] >= this.cols || n[1] >= this.rws || this.body.some(function (b, i) { return i < this.body.length - 1 && b[0] === n[0] && b[1] === n[1]; }, this);
      if (hit) { smp("punch", 0.6); this.hurt(); if (this.state !== "play") return; this.reset2(); return; }
      this.body.unshift(n); if (n[0] === this.fd[0] && n[1] === this.fd[1]) { smp("pop", 0.6, 1 + Math.min(0.6, this.body.length * 0.02)); this.good(1, this.ox + (n[0] + 0.5) * this.cs2, this.oy + n[1] * this.cs2, false); this.burst(this.ox + (n[0] + 0.5) * this.cs2, this.oy + (n[1] + 0.5) * this.cs2, "#ff4d6d", 8); this.food(); } else this.body.pop();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, s = this.cs2; rtile(c, "rc_grass", 0, 0, W, H, 128);
      for (var y = 0; y < this.rws; y++) for (var x = 0; x < this.cols; x++) { c.fillStyle = (x + y) % 2 ? "#cdeb9a" : "#bfe28a"; c.fillRect(this.ox + x * s, this.oy + y * s, s, s); }
      c.strokeStyle = "#8a5a33"; c.lineWidth = 6; c.strokeRect(this.ox - 3, this.oy - 3, this.cols * s + 6, this.rws * s + 6);
      art(c, "fd_" + this.fk, this.ox + (this.fd[0] + 0.5) * s, this.oy + (this.fd[1] + 0.5) * s, s * 1.15);
      var f = Math.min(1, this.acc); for (i = this.body.length - 1; i >= 1; i--) { var b = this.body[i]; c.fillStyle = "#14713d"; c.beginPath(); c.arc(this.ox + (b[0] + 0.5) * s, this.oy + (b[1] + 0.5) * s, s * 0.48, 0, TAU); c.fill(); c.fillStyle = i % 2 ? "#2fbf71" : "#27a862"; c.beginPath(); c.arc(this.ox + (b[0] + 0.5) * s, this.oy + (b[1] + 0.5) * s, s * 0.4, 0, TAU); c.fill(); }
      var hd = this.body[0]; c.globalAlpha = this.fadeA(); art(c, "an_snake", this.ox + (hd[0] + 0.5) * s, this.oy + (hd[1] + 0.5) * s, s * 1.35, null, Math.atan2(this.dir[1], this.dir[0]) + Math.PI / 2 + Math.PI); c.globalAlpha = 1;
      this.ghost(W * 0.25, H * 0.7, now);
    }
  });
  regD("culebra", "Culebra", "Tocá a la izquierda o a la derecha para girar. Comé frutas sin chocar.", "#3ddc84", Culebra, "garden");

  /* 22. Apilar: tocá para soltar el bloque justo arriba del anterior */
  var BLK = ["ph_wood_beam", "ph_stone_beam", "ph_glass_beam"];
  var Apilar = G("Apilar", { jz: true, real: true,
    init: function () { this.bh = 40; this.base = this.H - this.pb - 60; this.st3 = [{ x: this.cx - 25, w: 170, k: "ph_stone_plank" }]; this.cam = 0; this.cur = null; this.fall = []; this.next(); },
    next: function () { var top = this.st3[this.st3.length - 1]; this.cur = { x: -top.w / 2, w: top.w, k: BLK[this.st3.length % 3], dir: 1, v: 200 + Math.min(260, this.st3.length * 12) }; if (Math.random() < 0.5) { this.cur.x = this.W + top.w / 2; this.cur.dir = -1; } },
    yOf: function (i) { return this.base - i * this.bh + this.cam; },
    act: function () { if (!this.cur) return; var top = this.st3[this.st3.length - 1], cu = this.cur, l = Math.max(cu.x - cu.w / 2, top.x - top.w / 2), r = Math.min(cu.x + cu.w / 2, top.x + top.w / 2);
      if (r - l <= 6) { this.fall.push({ x: cu.x, y: this.yOf(this.st3.length), w: cu.w, k: cu.k, vy: 0, rot: 0 }); this.cur = null; smp("error", 0.4); this.hurt(); if (this.state !== "play") return; this.st3[this.st3.length - 1].w = Math.max(top.w, 110); this.next(); return; }
      var perfect = Math.abs(cu.x - top.x) < 6; if (perfect) { l = top.x - top.w / 2; r = top.x + top.w / 2; }
      if (cu.x - cu.w / 2 < l - 1) this.fall.push({ x: (cu.x - cu.w / 2 + l) / 2, y: this.yOf(this.st3.length), w: l - (cu.x - cu.w / 2), k: cu.k, vy: 0, rot: 0 });
      if (cu.x + cu.w / 2 > r + 1) this.fall.push({ x: (r + cu.x + cu.w / 2) / 2, y: this.yOf(this.st3.length), w: cu.x + cu.w / 2 - r, k: cu.k, vy: 0, rot: 0 });
      this.st3.push({ x: (l + r) / 2, w: perfect ? Math.min(220, (r - l) + 6) : r - l, k: cu.k }); smp(cu.k === "ph_glass_beam" ? "glass" : (cu.k === "ph_stone_beam" ? "plate" : "wood"), 0.5, 1 + Math.min(0.5, this.st3.length * 0.02)); this.good(1, (l + r) / 2, this.yOf(this.st3.length) - 30, perfect); this.next(); },
    step: function (dt) {
      var i; if (this.cur) { this.cur.x += this.cur.dir * this.cur.v * dt; if (this.cur.x > this.W - 40 && this.cur.dir > 0) this.cur.dir = -1; if (this.cur.x < 30 && this.cur.dir < 0) this.cur.dir = 1; }
      var want = Math.max(0, (this.st3.length - 7) * this.bh); this.cam += (want - this.cam) * Math.min(1, dt * 5);
      for (i = this.fall.length - 1; i >= 0; i--) { var f = this.fall[i]; f.vy += 1500 * dt; f.y += f.vy * dt; f.rot += dt * 2; if (f.y > this.H + 100) this.fall.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_desert", W, H, 0, "#f4e1b0");
      c.fillStyle = "#d9a066"; c.fillRect(0, this.base + this.cam + 20, W, H);
      for (i = 0; i < this.st3.length; i++) { var b = this.st3[i], y = this.yOf(i); if (y > H + 50) continue; brick(c, b.k, b.x, y, b.w, this.bh); }
      for (i = 0; i < this.fall.length; i++) { var f = this.fall[i]; c.save(); c.translate(f.x, f.y); c.rotate(f.rot * (f.x < W / 2 ? -1 : 1)); brick(c, f.k, 0, 0, f.w, this.bh); c.restore(); }
      if (this.cur) brick(c, this.cur.k, this.cur.x, this.yOf(this.st3.length), this.cur.w, this.bh);
      this.ghost(this.cx, this.yOf(this.st3.length) + 70, now);
    }
  });
  /* bloque recortado a lo ancho: se dibuja la parte central del dibujo y las dos puntas, sin estirar las esquinas */
  function brick(c, k, x, y, w, h) { var im = ART[k]; if (!okImg(im)) { c.fillStyle = "#b5693a"; c.fillRect(x - w / 2, y - h / 2, w, h); return; } var sw = im.naturalWidth, sh = im.naturalHeight, e = Math.min(w / 2, h * 0.5), es = sw * (e / (h * sw / sh));
    c.drawImage(im, 0, 0, es, sh, x - w / 2, y - h / 2, e, h); c.drawImage(im, es, 0, sw - 2 * es, sh, x - w / 2 + e, y - h / 2, Math.max(0, w - 2 * e), h); c.drawImage(im, sw - es, 0, es, sh, x + w / 2 - e, y - h / 2, e, h); }
  regD("apilar", "Apilar", "Tocá para soltar el bloque justo arriba del anterior. Lo que sobra se cae.", "#ff9f1c", Apilar, "desert");
