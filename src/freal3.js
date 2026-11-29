  /* ---------- juegos con dibujos reales, tanda 3 (Kenney) ---------- */

  /* 9. Corredor: corre solo, tocá para saltar los bichos; agarrá monedas */
  var ENE = [["pr_slimeGreen", "pr_slimeGreen_move", 54, 0], ["pr_snail", "pr_snail_move", 58, 0], ["pr_sawHalf", "pr_sawHalf_move", 60, 0], ["pr_mouse", "pr_mouse_move", 56, 0], ["pr_bee", "pr_bee_move", 50, 1]];
  var Corredor = G("Corredor", { jz: true, real: true,
    init: function () { this.gy = this.H - this.pb - 90; this.x = this.W * 0.26; this.y = this.gy; this.vy = 0; this.jn = 0; this.off = 0; this.ob = []; this.co = []; this.nx = this.W + 80; },
    act: function () { if (this.jn < 2) { this.vy = this.jn ? -620 : -760; this.jn++; smp("pluck", 0.3, this.jn > 1 ? 1.4 : 1.1); } },
    step: function (dt) {
      var k = 1 + Math.min(0.9, this.t * 0.01), v = 300 * k, i; this.off += v * dt; this.vy += 2300 * dt; this.y += this.vy * dt; if (this.y >= this.gy) { this.y = this.gy; this.vy = 0; this.jn = 0; }
      while (this.nx - this.off < this.W + 100) { var e = ENE[Math.floor(Math.random() * (this.t > 6 ? 5 : 4))]; this.ob.push({ wx: this.nx, e: e, fly: e[3] }); if (Math.random() < 0.6) for (var q = 0; q < 3; q++) this.co.push({ wx: this.nx + 120 + q * 46, y: this.gy - 120 - Math.sin(q / 2 * Math.PI) * 40 }); this.nx += rnd(330, 470) * Math.sqrt(k); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.wx - this.off, oy = o.fly ? this.gy - 95 : this.gy;
        if (!o.hit && Math.abs(sx - this.x) < 34 && Math.abs(oy - this.y) < 50 && this.invuln <= 0) { o.hit = 1; smp("punch", 0.5); this.hurt(); if (this.state !== "play") return; }
        if (!o.ok && sx < this.x - 40) { o.ok = 1; if (!o.hit) { this.add(1); smp("swish", 0.12, 1.5); } } if (sx < -80) this.ob.splice(i, 1); }
      for (i = this.co.length - 1; i >= 0; i--) { var cc = this.co[i], cx = cc.wx - this.off; if (cx < -40) { this.co.splice(i, 1); continue; } if (Math.hypot(cx - this.x, cc.y - (this.y - 40)) < 40) { this.co.splice(i, 1); smp("select", 0.35, 1.3 + (this.combo % 5) * 0.08); this.good(1, cx, cc.y - 20, false); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_grass", W, H, this.off * 0.2, "#cfeaf7");
      var gw = 64, o = this.off % gw; for (var x = -o; x < W + gw; x += gw) { art(c, "pr_grass", x + gw / 2, this.gy + 32 + gw / 2 - 2, gw + 1); for (var y = this.gy + 32 + gw; y < H; y += gw) art(c, "pr_grassCenter", x + gw / 2, y + gw / 2 - 2, gw + 1); }
      for (i = 0; i < this.co.length; i++) art(c, "pr_coinGold", this.co[i].wx - this.off, this.co[i].y, 36);
      var fr = Math.floor(now / 160) % 2;
      for (i = 0; i < this.ob.length; i++) { var ob = this.ob[i], sx = ob.wx - this.off, oy = ob.fly ? this.gy - 95 : this.gy; c.save(); c.translate(sx, oy + 32); if (ob.hit) c.globalAlpha = 0.4; art(c, ob.e[fr], 0, -ob.e[2] * 0.42, ob.e[2]); c.restore(); }
      var pk = this.y < this.gy ? "pr_alien_jump" : (Math.floor(now / 110) % 2 ? "pr_alien_walk1" : "pr_alien_walk2"); c.globalAlpha = this.fadeA(); art(c, pk, this.x, this.y - 10, 58); c.globalAlpha = 1;
      this.ghost(this.x + 60, this.y - 120, now);
    }
  });
  regD("corredor", "Corredor", "Corre solo: tocá para saltar los bichos (podés saltar dos veces) y agarrá monedas.", "#3ddc84", Corredor, "sky");

  /* 10. Pecesito: mantené apretado para subir, soltá para bajar; esquivá los peces globo */
  var Pecesito = G("Pecesito", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = this.W * 0.26; this.y = this.cy; this.vy = 0; this.off = 0; this.ob = []; this.bb = []; this.nx = this.W + 60; this.fl = 0; },
    step: function (dt) {
      var k = 1 + Math.min(0.9, this.t * 0.01), v = 170 * k, i; this.off += v * dt;
      this.vy += (this.holding ? -900 : 650) * dt; this.vy = clamp(this.vy, -330, 330); this.y += this.vy * dt; this.fl += dt;
      var top = this.pt + 50, bot = this.H - this.pb - 70;
      if (this.y < top) { this.y = top; this.vy = 0; } if (this.y > bot) { this.y = bot; this.vy = 0; }
      if (this.holding && Math.random() < dt * 14) this.bb.push({ x: this.x - 26, y: this.y + rnd(-6, 6), t: 0, s: rnd(8, 14) });
      while (this.nx - this.off < this.W + 80) { var gap = Math.max(150, 220 - this.t * 1.2), gy = rnd(top + gap / 2, bot - gap / 2); if (Math.random() < 0.65) this.ob.push({ wx: this.nx, y: gy - gap / 2 - 30, k: "fs_puffer", r: 34, ph: rnd(0, 6) }); if (Math.random() < 0.65) this.ob.push({ wx: this.nx + rnd(-30, 30), y: gy + gap / 2 + 30, k: "fs_puffer", r: 34, ph: rnd(0, 6) }); if (Math.random() < 0.35) this.ob.push({ wx: this.nx + 140, y: rnd(top, bot), k: "fs_eel", r: 26, eel: 1, ph: 0 }); this.ob.push({ wx: this.nx + 70, y: gy, k: "fs_fishorange", r: 18, food: 1, ph: rnd(0, 6) }); this.nx += rnd(250, 320); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.wx - this.off - (o.eel ? this.t * 40 % 1 : 0); o.ph += dt; var oy = o.y + Math.sin(o.ph * 2) * 10;
        if (Math.hypot(sx - this.x, oy - this.y) < o.r + 20) { if (o.food) { this.ob.splice(i, 1); smp("pop", 0.5, 1.4); this.good(1, sx, oy - 20, false); this.burst(sx, oy, "#ff9f1c", 6); continue; } else if (this.invuln <= 0) { smp("punch", 0.5); this.hurt(); if (this.state !== "play") return; } }
        if (!o.ok && !o.food && sx < this.x - 40) { o.ok = 1; } if (sx < -60) this.ob.splice(i, 1); }
      this.mt = (this.mt || 0) + v * dt; if (this.mt > 280) { this.mt -= 280; this.add(1); }
      for (i = this.bb.length - 1; i >= 0; i--) { var b = this.bb[i]; b.t += dt; b.y -= 60 * dt; b.x -= v * dt * 0.6; if (b.t > 1) this.bb.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, o = this.off; SC(c, W, H, now / 1000, "underwater", { off: o });
      c.fillStyle = "rgba(255,255,255,0.08)"; for (i = 0; i < 4; i++) { var lx = ((i * 140 - o * 0.3) % (W + 200) + W + 200) % (W + 200) - 100; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx + 60, 0); c.lineTo(lx + 160, H); c.lineTo(lx + 100, H); c.fill(); }
      var sw = 64, so = o % sw, by = H - this.pb - 30; for (var x = -so; x < W + sw; x += sw) { art(c, "fs_sand", x + sw / 2, by + sw / 2, sw + 1); c.fillStyle = "#e9d9a8"; c.fillRect(x, by + sw, sw + 1, H); }
      for (i = 0; i < 6; i++) { var wx = ((i * 97 - o) % (W + 120) + W + 120) % (W + 120) - 60; art(c, ["fs_weed1", "fs_weed2", "fs_weed3", "fs_coral", "fs_rock", "fs_weed1"][i], wx, by - 10, 48); }
      for (i = 0; i < this.bb.length; i++) { var b = this.bb[i]; c.globalAlpha = 1 - b.t; art(c, "fs_bubble", b.x, b.y, b.s); } c.globalAlpha = 1;
      for (i = 0; i < this.ob.length; i++) { var q = this.ob[i], sx = q.wx - this.off, oy = q.y + Math.sin(q.ph * 2) * 10; c.save(); c.translate(sx, oy); if (!q.food) c.scale(1 + Math.sin(q.ph * 3) * 0.05, 1 + Math.sin(q.ph * 3) * 0.05); else c.scale(-1, 1); art(c, q.eel ? (Math.floor(now / 200) % 2 ? "fs_eel" : "fs_eel2") : q.k, 0, 0, q.r * (q.food ? 3 : 2.6)); c.restore(); }
      c.save(); c.translate(this.x, this.y); c.rotate(clamp(this.vy / 900, -0.4, 0.4)); c.scale(-1, 1); c.globalAlpha = this.fadeA(); art(c, "fs_fishgreen", 0, 0, 86); c.restore(); c.globalAlpha = 1;
      this.ghostHold(this.cx, this.cy + 120, now);
    }
  });
  regD("pecesito", "Pecesito", "Mantené apretado para subir y soltá para bajar. Comé pececitos y esquivá los peces globo.", "#3ddc84", Pecesito, "sea");

  /* 11. Pinchos: arrastrá al conejo y esquivá las bolas de pinchos que caen */
  var Pinchos = G("Pinchos", { jz: true, real: true, ctl: "drag",
    init: function () { this.x = this.cx; this.tx = this.cx; this.gy = this.H - this.pb - 80; this.ob = []; this.sp = 0.6; this.face = 1; this.ca = []; },
    drag: function (x) { this.tx = clamp(x, 26, this.W - 26); },
    step: function (dt) {
      var k = 1 + Math.min(1.4, this.t * 0.014), i, ox = this.x; this.x += clamp(this.tx - this.x, -800 * dt, 800 * dt); if (Math.abs(this.x - ox) > 0.5) this.face = this.x > ox ? 1 : -1; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.35, 0.6) / k; this.ob.push({ x: rnd(26, this.W - 26), y: this.pt - 30, vy: rnd(160, 240) * k, a: 0, r: rnd(22, 30) }); if (Math.random() < 0.25) this.ca.push({ x: rnd(30, this.W - 60), y: this.pt - 30, vy: 150 * k }); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i]; o.vy += 200 * dt; o.y += o.vy * dt; o.a += dt * 4;
        if (Math.hypot(o.x - this.x, o.y - (this.gy - 28)) < o.r + 22 && this.invuln <= 0) { this.ob.splice(i, 1); smp("punch", 0.6); this.burst(this.x, this.gy - 30, "#ff4d6d", 12); this.hurt(); if (this.state !== "play") return; continue; }
        if (o.y > this.gy + 20) { this.ob.splice(i, 1); this.add(1); smp("wood", 0.25, 1.4); } }
      for (i = this.ca.length - 1; i >= 0; i--) { var q = this.ca[i]; q.y += q.vy * dt; if (Math.hypot(q.x - this.x, q.y - (this.gy - 28)) < 44) { this.ca.splice(i, 1); smp("select", 0.4, 1.2); this.good(2, q.x, q.y - 30, false); continue; } if (q.y > this.gy + 20) this.ca.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "jp_bg_layer1", W, H, 0, "#b9e6f7"); rbg(c, "jp_bg_layer3", W, H, 0); rbg(c, "jp_bg_layer4", W, H, 0);
      art(c, "jp_sun1", W - 90, this.pt + 70, 70, null, now / 3000);
      var gw = 120; for (var x = 0; x < W + gw; x += gw - 4) art(c, "jp_ground_grass", x + gw / 2, this.gy + 26, gw);
      c.fillStyle = "#c98a4b"; c.fillRect(0, this.gy + 40, W, H);
      for (i = 0; i < this.ca.length; i++) art(c, "jp_carrot", this.ca[i].x, this.ca[i].y, 36, null, 0.5);
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i]; art(c, "jp_spikeBall1", o.x, o.y, o.r * 2.3, null, o.a); }
      c.save(); c.translate(this.x, this.gy - 26); c.scale(this.face, 1); c.globalAlpha = this.fadeA(); art(c, this.invuln > 0 ? "jp_bunny2_jump" : "jp_bunny2_stand", 0, 0, 58); c.restore(); c.globalAlpha = 1;
      this.ghostDrag(this.gy + 50, now);
    }
  });
  regD("pinchos", "Lluvia de pinchos", "Arrastrá a la coneja de costado: esquivá los pinchos y agarrá zanahorias.", "#c77dff", Pinchos, "sky");

  /* 12. Gallina: tocá para avanzar y cruzá las calles sin que te pisen */
  var Gallina = G("Gallina", { jz: true, real: true,
    init: function () { this.lh = 76; this.rows = []; this.row = 0; this.cam = 0; this.camT = 0; this.mv = 0; this.x = this.cx - 20; for (var r = 0; r < 40; r++) this.mkRow(r); },
    mkRow: function (r) { var road = r > 1 && Math.random() < 0.62, k = 1 + Math.min(1.2, r * 0.03); var R = { road: road, dir: Math.random() < 0.5 ? -1 : 1, v: rnd(90, 160) * k, cs: [], sp: rnd(0, 1.5), car: CARS[Math.floor(Math.random() * CARS.length)], tr: [] }; if (!road) for (var q = 0; q < 2; q++) if (Math.random() < 0.5) R.tr.push(rnd(30, this.W - 90)); this.rows[r] = R; },
    yOf: function (r) { return this.H - this.pb - 90 - (r - this.cam) * this.lh; },
    act: function () { if (this.mv > 0) return; this.row++; this.mv = 0.12; if (!this.rows[this.row + 30]) this.mkRow(this.row + 30); smp("grass", 0.4, 1.3); if (this.row > (this.top || 0)) { this.top = this.row; this.add(1); } },
    step: function (dt) {
      var i, r; if (this.mv > 0) this.mv = Math.max(0, this.mv - dt); this.camT = Math.max(0, this.row - 3); this.cam += (this.camT - this.cam) * Math.min(1, dt * 6);
      for (r = Math.max(0, Math.floor(this.cam) - 2); r < this.cam + 14; r++) { var R = this.rows[r]; if (!R || !R.road) continue; R.sp -= dt;
        if (R.sp <= 0) { R.sp = rnd(0.9, 1.9) * 150 / R.v; R.cs.push(R.dir > 0 ? -50 : this.W + 50); }
        for (i = R.cs.length - 1; i >= 0; i--) { R.cs[i] += R.dir * R.v * dt; if (R.cs[i] < -80 || R.cs[i] > this.W + 80) R.cs.splice(i, 1); else if (r === this.row && this.mv <= 0 && Math.abs(R.cs[i] - this.x) < 46 && this.invuln <= 0) { smp("punch", 0.6); smp("metal", 0.4); this.burst(this.x, this.yOf(r), "#ffffff", 14); this.hurt(); if (this.state !== "play") return; this.row = Math.max(0, this.row - 1); while (this.row > 0 && this.rows[this.row].road) this.row--; } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, r, i, lh = this.lh;
      for (r = Math.max(0, Math.floor(this.cam) - 2); r < this.cam + 14; r++) { var R = this.rows[r]; if (!R) continue; var y = this.yOf(r);
        if (R.road) { c.fillStyle = "#5d6570"; c.fillRect(0, y - lh / 2, W, lh + 1); c.fillStyle = "#e8e8e8"; for (var x = (now / 30 % 1) - 10; x < W; x += 60) c.fillRect(x, y - 2, 30, 4); }
        else { c.fillStyle = r % 2 ? "#7ed957" : "#73cf4d"; c.fillRect(0, y - lh / 2, W, lh + 1); for (i = 0; i < R.tr.length; i++) art(c, "rc_tree_small", R.tr[i], y, 46); } }
      for (r = Math.max(0, Math.floor(this.cam) - 2); r < this.cam + 14; r++) { var R2 = this.rows[r]; if (!R2 || !R2.road) continue; var y2 = this.yOf(r); for (i = 0; i < R2.cs.length; i++) art(c, R2.car, R2.cs[i], y2, 52, null, R2.dir > 0 ? Math.PI / 2 : -Math.PI / 2); }
      var hy = this.yOf(this.row) + (this.mv > 0 ? this.lh * this.mv / 0.12 : 0) - Math.sin((this.mv / 0.12) * Math.PI) * 14;
      c.globalAlpha = this.fadeA(); art(c, "an_chicken", this.x, hy, 60); c.globalAlpha = 1;
      this.ghost(this.cx + 40, this.cy + 100, now);
    }
  });
  regD("gallina", "Gallina", "Tocá para avanzar y cruzá las calles sin que te pisen los autos.", "#ffd23f", Gallina, "city");

  /* pelota de fútbol dibujada una vez en un canvas aparte */
  var SOCC = null;
  function soccerBall(c, x, y, r, a) {
    if (!SOCC) { SOCC = document.createElement("canvas"); SOCC.width = SOCC.height = 128; var b = SOCC.getContext("2d"), R = 60, i, j;
      b.translate(64, 64); b.fillStyle = "#ffffff"; b.beginPath(); b.arc(0, 0, R, 0, TAU); b.fill(); b.save(); b.clip();
      var pent = function (cx, cy, s, rot) { b.beginPath(); for (var q = 0; q < 5; q++) { var an = rot + q * TAU / 5 - Math.PI / 2; b.lineTo(cx + Math.cos(an) * s, cy + Math.sin(an) * s); } b.closePath(); b.fill(); };
      b.fillStyle = "#2b2d33"; pent(0, 0, 17, 0); for (i = 0; i < 5; i++) { var an = i * TAU / 5 - Math.PI / 2 + Math.PI / 5; pent(Math.cos(an) * 50, Math.sin(an) * 50, 17, Math.PI / 5 + i * TAU / 5); }
      b.strokeStyle = "#c9ccd4"; b.lineWidth = 2.5; for (i = 0; i < 5; i++) { var a1 = i * TAU / 5 - Math.PI / 2, a2 = a1 + Math.PI / 5; b.beginPath(); b.moveTo(Math.cos(a1) * 17, Math.sin(a1) * 17); b.lineTo(Math.cos(a1) * 33, Math.sin(a1) * 33); b.lineTo(Math.cos(a2) * 40, Math.sin(a2) * 40); b.stroke(); }
      b.fillStyle = "rgba(20,30,60,0.13)"; b.beginPath(); b.arc(14, 14, R, 0, TAU); b.arc(-6, -6, R, 0, TAU, true); b.fill("evenodd"); b.restore();
      b.strokeStyle = "#2b2d33"; b.lineWidth = 4; b.beginPath(); b.arc(0, 0, R, 0, TAU); b.stroke(); }
    c.save(); c.translate(x, y); c.rotate(a || 0); c.drawImage(SOCC, -r, -r, r * 2, r * 2); c.restore();
  }

  /* 13. Jueguito: tocá la pelota para hacer jueguito, que no toque el piso */
  var Jueguito = G("Jueguito", { jz: true, real: true,
    init: function () { this.bx = this.cx; this.by = this.cy - 40; this.vx = 0; this.vy = -200; this.a = 0; this.va = 0; this.r = 34; this.gy = this.H - this.pb - 70; this.wait = 0; },
    act: function (x, y) {
      if (this.wait > 0) return; var d = Math.hypot(x - this.bx, y - this.by); if (d > this.r + 46) return;
      var off = clamp((this.bx - x) / (this.r + 20), -1, 1); this.vy = -rnd(760, 840) * (1 + Math.min(0.25, this.t * 0.003)); this.vx = off * 260 + rnd(-40, 40); this.va = off * 8; smp("punch", 0.5, 1.1 + Math.random() * 0.2); this.good(1, this.bx, this.by - 50, d < 16);
    },
    step: function (dt) {
      var g = 1400 * (1 + Math.min(0.5, this.t * 0.006)); if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { this.bx = this.cx; this.by = this.pt + 80; this.vx = 0; this.vy = 0; } return; }
      this.vy += g * dt; this.bx += this.vx * dt; this.by += this.vy * dt; this.a += this.va * dt;
      if (this.bx < this.r) { this.bx = this.r; this.vx = Math.abs(this.vx) * 0.8; smp("soft", 0.3); } if (this.bx > this.W - 60) { this.bx = this.W - 60; this.vx = -Math.abs(this.vx) * 0.8; smp("soft", 0.3); }
      if (this.by > this.gy - this.r) { smp("soft", 0.6, 0.7); this.by = this.gy - this.r; this.hurt(); if (this.state !== "play") return; this.wait = 0.5; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rbg(c, "pr_bg_colored_land", W, H, 0, "#cfeaf7");
      c.fillStyle = "#4cbf5a"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#3fae4d"; for (var x = 0; x < W; x += 40) c.fillRect(x, this.gy, 20, H); c.fillStyle = "#ffffff"; c.fillRect(0, this.gy, W, 5);
      art(c, "pr_fence", 40, this.gy - 26, 70); art(c, "pr_fence", W - 110, this.gy - 26, 70);
      var sh = clamp(1 - (this.gy - this.by) / 600, 0.2, 1); c.fillStyle = "rgba(0,0,0,0.18)"; c.beginPath(); c.ellipse(this.bx, this.gy + 6, this.r * sh, this.r * 0.25 * sh, 0, 0, TAU); c.fill();
      if (this.wait > 0) c.globalAlpha = 0.4; soccerBall(c, this.bx, this.by, this.r, this.a); c.globalAlpha = 1;
      this.ghost(this.bx + 6, this.by + 20, now);
    }
  });
  regD("jueguito", "Jueguito", "Tocá la pelota para hacer jueguito. Que no toque el piso.", "#3ddc84", Jueguito, "court");
