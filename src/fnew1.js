  /* ---------- 100 juegos nuevos, tanda 1 (18/11: "100 juegos nuevos distintos y simples y hermosos") ----------
     Cada uno es su propio tipo (id sin "_"), se entiende en 3 segundos y tiene los efectos de golpe (jz). */
  function nearIn(list, x, y, pad) { var b = null, bd = 1e9; for (var i = 0; i < list.length; i++) { var o = list[i], d = Math.hypot(o.x - x, o.y - y); if (d < (o.r || 20) + pad && d < bd) { bd = d; b = o; } } return b; }
  function popcorn(c, x, y, r) { dot(c, x - r * 0.35, y + r * 0.15, r * 0.6, "#fff6dc"); dot(c, x + r * 0.35, y + r * 0.1, r * 0.62, "#fff"); dot(c, x, y - r * 0.3, r * 0.6, "#fffbe9"); dot(c, x + r * 0.05, y + r * 0.35, r * 0.28, "#ffcf4a"); }

  /* 1. Pochoclo: saltan de la olla, tocalos antes de que vuelvan a caer */
  var Pochoclo = G("Pochoclo", { jz: true,
    init: function () { this.ks = []; this.sp = 0.6; this.potY = this.H - this.pb - 80; },
    step: function (dt) {
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.5, 0.95) / (1 + Math.min(1.2, this.t * 0.012)); this.ks.push({ x: this.cx + rnd(-40, 40), y: this.potY - 24, vx: rnd(-110, 110), vy: -rnd(640, 860), r: 20 }); }
      for (var i = this.ks.length - 1; i >= 0; i--) { var k = this.ks[i]; k.vy += 980 * dt; k.x += k.vx * dt; k.y += k.vy * dt; if (k.x < 26 || k.x > this.W - 86) k.vx *= -1;
        if (k.vy > 0 && k.y > this.potY - 10) { this.ks.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    act: function (x, y) { var k = nearIn(this.ks, x, y, 18); if (!k) return; this.ks.splice(this.ks.indexOf(k), 1); this.good(1, k.x, k.y, k.vy > -120 && k.vy < 120); },
    draw: function (now) {
      var c = this.ctx, py = this.potY, i;
      fillR(c, this.cx - 70, py - 10, 140, 70, 14, "#ff4d6d"); for (i = 0; i < 4; i++) { c.fillStyle = "#fff"; c.fillRect(this.cx - 52 + i * 32, py - 10, 14, 70); }
      fillR(c, this.cx - 80, py - 18, 160, 16, 8, "#e23a5a");
      for (i = 0; i < this.ks.length; i++) popcorn(c, this.ks[i].x, this.ks[i].y, this.ks[i].r);
      if (this.ks[0]) this.ghost(this.ks[0].x, this.ks[0].y, now);
    }
  });
  regD("pochoclo", "Pochoclo", "Tocá cada pochoclo antes de que vuelva a caer a la olla.", "#ffd23f", Pochoclo, "kitchen");

  /* 2. Mosquito: uno solo que vuela loco; aplastalo antes de que te pique */
  function mosq(c, x, y, s, warn) {
    c.fillStyle = "rgba(255,255,255,0.7)"; c.beginPath(); c.ellipse(x - 9 * s, y - 10 * s, 11 * s, 6 * s, -0.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 9 * s, y - 10 * s, 11 * s, 6 * s, 0.5, 0, TAU); c.fill();
    c.strokeStyle = "#2a2a33"; c.lineWidth = 2; for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x + i * 5 * s, y + 4 * s); c.lineTo(x + i * 12 * s, y + 16 * s); c.stroke(); }
    dot(c, x, y, 8 * s, "#3a3a46"); dot(c, x, y + 10 * s, 6 * s, "#4a4a58"); dot(c, x, y - 9 * s, 6 * s, "#3a3a46");
    c.strokeStyle = warn ? "#ff4d6d" : "#2a2a33"; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y - 14 * s); c.lineTo(x, y - 26 * s); c.stroke(); dot(c, x - 3 * s, y - 10 * s, 2 * s, "#ff4d6d"); dot(c, x + 3 * s, y - 10 * s, 2 * s, "#ff4d6d");
  }
  var Mosquito = G("Mosquito", { jz: true,
    init: function () { this.mq = { x: this.cx, y: this.cy, vx: 120, vy: 80, r: 26 }; this.turn = 0; this.bite = 4; this.swat = null; },
    place: function () { var q = this.mq; q.x = rnd(40, this.W - 100); q.y = rnd(this.pt + 60, this.H - this.pb - 60); this.bite = Math.max(2.2, 4 - this.score * 0.06); },
    step: function (dt) {
      var q = this.mq, sp = 170 + Math.min(220, this.score * 9);
      this.turn -= dt; if (this.turn <= 0) { this.turn = rnd(0.2, 0.6); var a = rnd(0, TAU); q.vx = Math.cos(a) * sp; q.vy = Math.sin(a) * sp; }
      q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.x < 30 || q.x > this.W - 90) { q.vx *= -1; q.x = clamp(q.x, 30, this.W - 90); } if (q.y < this.pt + 50 || q.y > this.H - this.pb - 40) { q.vy *= -1; q.y = clamp(q.y, this.pt + 50, this.H - this.pb - 40); }
      this.bite -= dt; if (this.bite <= 0) { this.hurt(); if (this.state !== "play") return; this.place(); }
      if (this.swat) { this.swat.t -= dt; if (this.swat.t <= 0) this.swat = null; }
    },
    act: function (x, y) { this.swat = { x: x, y: y, t: 0.12 }; var q = this.mq; if (Math.hypot(q.x - x, q.y - y) < 40) { this.good(1, q.x, q.y, Math.hypot(q.x - x, q.y - y) < 16); this.place(); } },
    draw: function (now) {
      var q = this.mq; mosq(this.ctx, q.x, q.y, 1.3, this.bite < 1);
      if (this.swat) { var c = this.ctx; fillR(c, this.swat.x - 30, this.swat.y - 30, 60, 60, 10, "rgba(255,255,255,0.25)"); }
      this.ghost(q.x, q.y, now);
    }
  });
  regD("mosquito", "Mosquito", "Aplastá al mosquito antes de que te pique.", "#ff4d6d", Mosquito, "garden");

  /* 3. Cohetes: suben y frenan; tocalos arriba de todo para que exploten */
  var ROCK_COLS = ["#ff4d6d", "#ffd23f", "#3ddc84", "#c77dff", "#ff9f1c"];
  var Cohetes = G("Cohetes", { jz: true,
    init: function () { this.rk = []; this.sp = 0.4; this.base = this.H - this.pb - 20; },
    step: function (dt) {
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.7, 1.2) / (1 + Math.min(1, this.t * 0.01)); this.rk.push({ x: rnd(40, this.W - 100), y: this.base, vy: -rnd(560, 700), r: 22, col: ROCK_COLS[ri(0, ROCK_COLS.length)] }); }
      for (var i = this.rk.length - 1; i >= 0; i--) { var k = this.rk[i]; k.vy += 430 * dt; k.y += k.vy * dt; if (k.vy > 0 && k.y > this.base + 10) { this.rk.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    act: function (x, y) { var k = nearIn(this.rk, x, y, 20); if (!k) return; this.rk.splice(this.rk.indexOf(k), 1); var top = Math.abs(k.vy) < 110; this.burst(k.x, k.y, k.col, top ? 20 : 8); this.good(top ? 2 : 1, k.x, k.y, top); },
    draw: function (now) {
      var c = this.ctx;
      for (var i = 0; i < this.rk.length; i++) { var k = this.rk[i];
        c.fillStyle = "#c8a46a"; c.fillRect(k.x - 2, k.y + 16, 4, 30);
        fillR(c, k.x - 9, k.y - 14, 18, 32, 4, k.col); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(k.x - 9, k.y - 14); c.lineTo(k.x, k.y - 30); c.lineTo(k.x + 9, k.y - 14); c.fill();
        if (k.vy < 0) { c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(k.x - 5, k.y + 46); c.lineTo(k.x, k.y + 60 + Math.random() * 8); c.lineTo(k.x + 5, k.y + 46); c.fill(); } }
      if (this.rk[0]) this.ghost(this.rk[0].x, this.rk[0].y, now);
    }
  });
  regD("cohetes", "Fuegos artificiales", "Tocá los cohetes. Arriba de todo explotan más grande.", "#c77dff", Cohetes, "city");

  /* 4. Martillo: el martillo va y viene; tocá cuando está justo arriba del clavo (3 golpes por clavo) */
  var Martillo = G("Martillo", { jz: true,
    init: function () { this.ph = 0; this.sw = 2.2; this.hits = 0; this.perf = 0; this.strike = 0; this.nx = this.cx; this.by = this.cy + 80; },
    hx: function () { return this.cx - 20 + Math.sin(this.ph) * (this.W * 0.36); },
    step: function (dt) { this.ph += dt * this.sw; if (this.strike > 0) this.strike -= dt; },
    act: function () {
      if (this.strike > 0) return; this.strike = 0.12; var d = Math.abs(this.hx() - this.nx);
      if (d < 26) { this.hits++; if (d < 9) this.perf++; S.thump(false); this.burst(this.nx, this.by - 40 + this.hits * 14, "#d9d9e0", 5);
        if (this.hits >= 3) { this.good(1, this.nx, this.by - 30, this.perf >= 3); this.hits = 0; this.perf = 0; this.sw = Math.min(5, this.sw + 0.18); this.nx = this.cx - 20 + rnd(-60, 60); } }
      else { this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, by = this.by, hx = this.hx(), up = 46 - this.hits * 14;
      fillR(c, 24, by, this.W - 110, 60, 10, "#b07a45"); c.fillStyle = "#9a6638"; c.fillRect(24, by + 26, this.W - 110, 4);
      c.fillStyle = "#c9ccd6"; c.fillRect(this.nx - 3, by - up, 6, up); fillR(c, this.nx - 11, by - up - 6, 22, 7, 3, "#e6e8ee");
      var hy = by - up - (this.strike > 0 ? 18 : 120);
      fillR(c, hx - 5, hy - 10, 10, 80, 4, "#c8873d"); fillR(c, hx - 30, hy - 26, 60, 26, 6, "#7d8494"); fillR(c, hx - 30, hy - 26, 14, 26, 4, "#5f6676");
      this.ghost(this.nx, by + 30, now);
    }
  });
  regD("martillo", "Martillo", "Tocá cuando el martillo esté justo arriba del clavo.", "#c8873d", Martillo, "workshop");

  /* 5. Saltar la soga: tocá para saltar cada vez que la soga pasa por abajo */
  var Soga = G("Soga", { jz: true,
    init: function () { this.ph = 0.4; this.w = 3.2; this.jy = 0; this.jv = 0; this.fy = this.H - this.pb - 150; this.tripT = 0; },
    step: function (dt) {
      var p0 = this.ph; this.ph += dt * this.w;
      if (this.jy > 0 || this.jv > 0) { this.jv -= 2300 * dt; this.jy = Math.max(0, this.jy + this.jv * dt); if (this.jy === 0) this.jv = 0; }
      if (this.tripT > 0) this.tripT -= dt;
      if (Math.floor((p0 - PI) / TAU) !== Math.floor((this.ph - PI) / TAU)) { // la soga pasa por los pies
        if (this.jy > 14) { this.good(1, this.cx, this.fy - 60, this.jy > 60); this.w = Math.min(7, this.w + 0.12); } else { this.tripT = 0.5; this.hurt(); }
      }
    },
    act: function () { if (this.jy === 0 && this.jv === 0) { this.jv = 760; sfx(500, 0.06, "triangle", 0.05, 1.5); } },
    draw: function (now) {
      var c = this.ctx, fy = this.fy, cx = this.cx - 20, ry = fy + 4 - 160 * (1 + Math.cos(this.ph)) / 2, front = Math.sin(this.ph) < 0;
      var rope = function () { c.strokeStyle = "#ffd23f"; c.lineWidth = 6; c.beginPath(); c.moveTo(cx - 130, fy - 40); c.quadraticCurveTo(cx, 2 * ry - (fy - 40), cx + 130, fy - 40); c.stroke(); };
      fillR(c, 20, fy + 8, this.W - 100, 14, 6, "rgba(0,0,0,0.25)");
      dot(c, cx - 140, fy - 60, 16, "#ffcc99"); fillR(c, cx - 152, fy - 44, 24, 50, 8, "#3ddc84"); dot(c, cx + 140, fy - 60, 16, "#ffcc99"); fillR(c, cx + 128, fy - 44, 24, 50, 8, "#c77dff");
      if (!front) rope();
      var py = fy - this.jy; fillR(c, cx - 15, py - 52, 30, 46, 10, this.tripT > 0 ? "#888" : "#ff4d6d"); c.fillStyle = "#333"; c.fillRect(cx - 12, py - 8, 8, 10); c.fillRect(cx + 4, py - 8, 8, 10);
      dot(c, cx, py - 70, 18, "#ffcc99"); face(c, cx, py - 70, 18, 1);
      if (front) rope();
      this.ghost(cx, fy - 20, now);
    }
  });
  regD("soga", "Saltar la soga", "Tocá para saltar cuando la soga pasa por abajo.", "#ffd23f", Soga, "court");

  /* 6. Paraguas: mové el paraguas para que no se moje el nene */
  var Paraguas = G("Paraguas", { jz: true, ctl: "drag",
    init: function () { this.ux = this.cx; this.kx = this.cx; this.kv = 55; this.dr = []; this.sp = 0.3; this.ky = this.H - this.pb - 60; },
    drag: function (x) { this.ux = clamp(x, 40, this.W - 100); },
    step: function (dt) {
      this.kx += this.kv * dt; this.kt = (this.kt || 1.5) - dt; if (this.kt <= 0) { this.kt = rnd(0.8, 2); this.kv = (Math.random() < 0.5 ? -1 : 1) * rnd(70, 140); } if (this.kx < 50 || this.kx > this.W - 110) { this.kv *= -1; this.kx = clamp(this.kx, 50, this.W - 110); }
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.12, 0.3) / (1 + Math.min(1.5, this.t * 0.02)); this.dr.push({ x: rnd(20, this.W - 80), y: this.pt + 10, v: rnd(380, 520) }); }
      var uy = this.ky - 110;
      for (var i = this.dr.length - 1; i >= 0; i--) { var d = this.dr[i], py = d.y; d.y += d.v * dt;
        if (py < uy && d.y >= uy && Math.abs(d.x - this.ux) < 62) { this.dr.splice(i, 1); this.add(1); this.burst(d.x, uy, "#9fd8ff", 3); continue; }
        if (d.y > this.ky - 40 && Math.abs(d.x - this.kx) < 20) { this.dr.splice(i, 1); this.hurt(); if (this.state !== "play") return; continue; }
        if (d.y > this.ky + 30) this.dr.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, ky = this.ky, kx = this.kx, ux = this.ux, uy = ky - 110, i;
      for (i = 0; i < this.dr.length; i++) { var d = this.dr[i]; c.fillStyle = "#9fd8ff"; c.beginPath(); c.moveTo(d.x, d.y - 12); c.quadraticCurveTo(d.x + 6, d.y, d.x, d.y + 4); c.quadraticCurveTo(d.x - 6, d.y, d.x, d.y - 12); c.fill(); }
      fillR(c, kx - 14, ky - 30, 28, 40, 10, "#ffd23f"); dot(c, kx, ky - 44, 15, "#ffcc99"); face(c, kx, ky - 44, 15, 1); c.fillStyle = "#333"; c.fillRect(kx - 10, ky + 10, 7, 10); c.fillRect(kx + 3, ky + 10, 7, 10);
      c.strokeStyle = "#5b3a1e"; c.lineWidth = 4; c.beginPath(); c.moveTo(ux, uy); c.lineTo(ux, uy + 60); c.arc(ux - 8, uy + 60, 8, 0, PI); c.stroke();
      for (i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#fff" : "#ff4d6d"; c.beginPath(); c.moveTo(ux, uy - 2); c.arc(ux, uy, 64, PI + i * PI / 4, PI + (i + 1) * PI / 4); c.closePath(); c.fill(); }
      this.ghost(ux, uy + 40, now);
    }
  });
  regD("paraguas", "Paraguas", "Arrastrá el paraguas para que no se moje el nene.", "#ff4d6d", Paraguas, "city");

  /* 7. Grúa de peluches: la garra va y viene; tocá para bajarla y agarrar un peluche */
  var TOY_COLS = ["#ff9f1c", "#c77dff", "#3ddc84", "#ff5fd2", "#ffd23f"];
  var Grua = G("Grua", { jz: true,
    init: function () { this.ph = 0; this.cw = 1.6; this.cy0 = this.pt + 60; this.dropY = 0; this.mode = 0; this.got = null; this.toys = []; this.fy = this.H - this.pb - 70; for (var i = 0; i < 5; i++) this.toys.push({ x: 40 + i * 80, col: TOY_COLS[i % 5], r: 24 }); this.belt = 50; },
    gx: function () { return this.cx - 20 + Math.sin(this.ph) * (this.W * 0.36); },
    step: function (dt) {
      var i, t; for (i = 0; i < this.toys.length; i++) { t = this.toys[i]; t.x += this.belt * dt; if (t.x > this.W - 40) t.x -= (this.W + 20); }
      if (this.mode === 0) this.ph += dt * this.cw;
      else if (this.mode === 1) { this.dropY += 900 * dt; var bottom = this.fy - this.cy0 - 26; if (this.dropY >= bottom) { this.dropY = bottom; var gx = this.gx(), best = null; for (i = 0; i < this.toys.length; i++) { t = this.toys[i]; if (Math.abs(t.x - gx) < 26) best = t; }
          if (best) { this.got = best; this.toys.splice(this.toys.indexOf(best), 1); this.mode = 2; S.thump(false); } else { this.mode = 2; this.hurt(); if (this.state !== "play") return; } } }
      else if (this.mode === 2) { this.dropY -= 700 * dt; if (this.dropY <= 0) { this.dropY = 0; this.mode = 0; if (this.got) { this.good(1, this.gx(), this.cy0 + 30, false); this.toys.push({ x: -40, col: this.got.col, r: 24 }); this.got = null; this.cw = Math.min(4, this.cw + 0.15); this.belt = Math.min(140, this.belt + 6); } } }
    },
    act: function () { if (this.mode === 0) this.mode = 1; },
    draw: function (now) {
      var c = this.ctx, gx = this.gx(), y = this.cy0 + this.dropY, i;
      fillR(c, 10, this.cy0 - 30, this.W - 80, 12, 6, "#c9ccd6");
      c.strokeStyle = "#d9d9e0"; c.lineWidth = 3; c.beginPath(); c.moveTo(gx, this.cy0 - 20); c.lineTo(gx, y); c.stroke();
      fillR(c, gx - 16, y - 6, 32, 14, 5, "#7d8494"); c.strokeStyle = "#7d8494"; c.lineWidth = 5; c.beginPath(); c.moveTo(gx - 12, y + 6); c.lineTo(gx - 22, y + 30); c.moveTo(gx + 12, y + 6); c.lineTo(gx + 22, y + 30); c.stroke();
      if (this.got) { dot(c, gx, y + 34, 22, this.got.col); face(c, gx, y + 34, 22, 1); }
      fillR(c, 0, this.fy + 26, this.W, 20, 4, "#3a3a46");
      for (i = 0; i < this.toys.length; i++) { var t = this.toys[i]; dot(c, t.x - 14, this.fy - 18, 8, t.col); dot(c, t.x + 14, this.fy - 18, 8, t.col); dot(c, t.x, this.fy, 24, t.col); face(c, t.x, this.fy, 24, 1); }
      this.ghost(gx, this.cy0 + 40, now);
    }
  });
  regD("grua", "Grúa de peluches", "Tocá para bajar la garra cuando esté arriba de un peluche.", "#ff5fd2", Grua, "arcade");

  /* 8. Llená el vaso: mantené para servir, soltá cuando llegue a la raya */
  var Vaso = G("Vaso", { jz: true, ctl: "hold",
    init: function () { this.flow = 0.55; this.next(); },
    next: function () { this.lv = 0; this.pour = false; this.gw = rnd(70, 110); this.gh = rnd(150, 210); this.band = rnd(0.55, 0.8); this.bw = 0.12; this.wait = 0; },
    press: function () { if (this.wait <= 0) { this.pour = true; } },
    release: function () {
      if (!this.pour) return; this.pour = false; var d = Math.abs(this.lv - this.band);
      if (d <= this.bw / 2) { this.good(1, this.cx - 20, this.gy() - this.gh * this.lv, d < this.bw / 6); this.flow = Math.min(1.3, this.flow + 0.05); this.wait = 0.5; } else { this.hurt(); this.wait = 0.5; }
    },
    gy: function () { return this.H - this.pb - 90; },
    step: function (dt) { if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.next(); return; } if (this.pour) { this.lv += this.flow * dt; if (this.lv >= 1) { this.pour = false; this.lv = 1; this.burst(this.cx - 20, this.gy() - this.gh, "#ff9f1c", 10); this.hurt(); this.wait = 0.6; } } },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, gy = this.gy(), w = this.gw, h = this.gh;
      fillR(c, x - 80, this.pt + 40, 120, 40, 10, "#c9ccd6"); fillR(c, x - 8, this.pt + 76, 16, 24, 4, "#9aa0ad");
      if (this.pour) { c.fillStyle = "#ff9f1c"; c.fillRect(x - 5, this.pt + 100, 10, gy - (this.pt + 100) - h * this.lv); }
      c.fillStyle = "rgba(255,255,255,0.22)"; c.beginPath(); c.moveTo(x - w / 2, gy - h); c.lineTo(x + w / 2, gy - h); c.lineTo(x + w * 0.4, gy); c.lineTo(x - w * 0.4, gy); c.fill();
      var lh = h * this.lv, k = this.lv; c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(x - w * (0.4 + 0.1 * k), gy - lh); c.lineTo(x + w * (0.4 + 0.1 * k), gy - lh); c.lineTo(x + w * 0.4, gy); c.lineTo(x - w * 0.4, gy); c.fill();
      var b0 = gy - h * (this.band + this.bw / 2), b1 = gy - h * (this.band - this.bw / 2);
      c.fillStyle = "rgba(61,220,132,0.35)"; c.fillRect(x - w / 2 - 10, b0, w + 20, b1 - b0); c.fillStyle = "#3ddc84"; c.fillRect(x - w / 2 - 16, b0, 10, b1 - b0); c.fillRect(x + w / 2 + 6, b0, 10, b1 - b0);
      this.ghost(x, gy - h - 30, now);
    }
  });
  regD("vaso", "Llená el vaso", "Mantené apretado para servir y soltá en la franja verde.", "#ff9f1c", Vaso, "kitchen");

  /* 9. Cortá la soga: el caramelo se hamaca; tocá para cortar y que caiga en la boca */
  var CortaSoga = G("CortaSoga", { jz: true,
    init: function () { this.mx = this.cx; this.mv = 60; this.next(); },
    next: function () { this.ax = this.cx - 20; this.ay = this.pt + 50; this.L = rnd(150, 200); this.A = rnd(0.5, 0.9); this.ph = rnd(0, TAU); this.w = rnd(2.2, 3.2); this.free = null; this.wait = 0; },
    pos: function () { var a = this.A * Math.sin(this.ph); return { x: this.ax + Math.sin(a) * this.L, y: this.ay + Math.cos(a) * this.L, a: a }; },
    act: function () { if (this.free || this.wait > 0) return; var p = this.pos(), av = this.A * this.w * Math.cos(this.ph); this.free = { x: p.x, y: p.y, vx: Math.cos(p.a) * av * this.L, vy: -Math.sin(p.a) * av * this.L }; sfx(900, 0.05, "square", 0.04, 0.5); },
    step: function (dt) {
      this.mx += this.mv * dt; if (this.mx < 60 || this.mx > this.W - 120) this.mv *= -1;
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.next(); return; }
      if (!this.free) { this.ph += this.w * dt; return; }
      var f = this.free; f.vy += 1100 * dt; f.x += f.vx * dt; f.y += f.vy * dt; var my = this.H - this.pb - 80;
      if (f.y > my - 20 && f.vy > 0) { if (Math.abs(f.x - this.mx) < 44) { this.good(1, this.mx, my - 30, Math.abs(f.x - this.mx) < 14); this.mv = Math.sign(this.mv) * Math.min(220, Math.abs(this.mv) + 12); this.wait = 0.4; this.free = null; } else if (f.y > my + 40) { this.hurt(); this.wait = 0.4; this.free = null; } }
    },
    draw: function (now) {
      var c = this.ctx, my = this.H - this.pb - 80, p = this.free || this.pos();
      dot(c, this.ax, this.ay, 8, "#c9ccd6");
      if (!this.free && this.wait <= 0) { c.strokeStyle = "#e8d3a8"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.ax, this.ay); c.lineTo(p.x, p.y); c.stroke(); }
      if (this.wait <= 0) { c.fillStyle = "#ff5fd2"; c.beginPath(); c.moveTo(p.x - 14, p.y); c.lineTo(p.x - 28, p.y - 10); c.lineTo(p.x - 28, p.y + 10); c.fill(); c.beginPath(); c.moveTo(p.x + 14, p.y); c.lineTo(p.x + 28, p.y - 10); c.lineTo(p.x + 28, p.y + 10); c.fill(); dot(c, p.x, p.y, 16, "#ff4d6d"); dot(c, p.x - 5, p.y - 5, 5, "#fff"); }
      dot(c, this.mx, my, 44, "#3ddc84"); dot(c, this.mx - 16, my - 30, 10, "#fff"); dot(c, this.mx + 16, my - 30, 10, "#fff"); dot(c, this.mx - 16, my - 30, 5, "#222"); dot(c, this.mx + 16, my - 30, 5, "#222");
      c.fillStyle = "#1a1a22"; c.beginPath(); c.ellipse(this.mx, my + 6, 26, 16, 0, 0, TAU); c.fill(); c.fillStyle = "#ff4d6d"; c.beginPath(); c.ellipse(this.mx, my + 14, 14, 7, 0, 0, TAU); c.fill();
      this.ghost(this.ax, this.ay + 60, now);
    }
  });
  regD("cortasoga", "Cortá la soga", "Tocá para cortar la soga y que el caramelo caiga en la boca.", "#3ddc84", CortaSoga, "garden");

  /* 10. Piñata: pegale todo lo que puedas antes de que se acabe el tiempo; con 6 golpes se rompe */
  var Pinata = G("Pinata", { jz: true,
    init: function () { this.next(); },
    next: function () { this.pa = 0; this.pv = 1.2; this.hits = 0; this.tm = 7; this.ax = this.cx - 20; this.ay = this.pt + 40; this.L = 170; this.boom = 0; },
    pos: function () { return { x: this.ax + Math.sin(this.pa) * this.L, y: this.ay + Math.cos(this.pa) * this.L }; },
    step: function (dt) {
      if (this.boom > 0) { this.boom -= dt; if (this.boom <= 0) this.next(); return; }
      this.pv += -Math.sin(this.pa) * 9 * dt; this.pv *= 0.995; this.pa += this.pv * dt;
      this.tm -= dt; if (this.tm <= 0) { this.hurt(); if (this.state !== "play") return; this.next(); }
    },
    act: function (x, y) {
      if (this.boom > 0) return; var p = this.pos(); if (Math.hypot(p.x - x, p.y - y) > 52) return;
      this.hits++; this.pv += (x < p.x ? 1 : -1) * 2.4; this.add(1); this.burst(p.x, p.y, "#ffd23f", 6); S.thump(false);
      if (this.hits >= 6) { this.boom = 0.7; for (var i = 0; i < 4; i++) this.burst(p.x + rnd(-20, 20), p.y + rnd(-20, 20), ROCK_COLS[i], 10); this.good(3, p.x, p.y, true); }
    },
    draw: function (now) {
      var c = this.ctx, p = this.pos(), i;
      fillR(c, 20, this.pt + 14, (this.W - 100) * Math.max(0, this.tm / 7), 8, 4, "#ffd23f");
      if (this.boom > 0) return;
      c.strokeStyle = "#e8d3a8"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.ax, this.ay); c.lineTo(p.x, p.y - 40); c.stroke();
      c.save(); c.translate(p.x, p.y); c.rotate(-this.pa * 0.6);
      for (i = 0; i < 5; i++) { c.fillStyle = ROCK_COLS[i]; c.beginPath(); c.moveTo(0, 0); var a0 = -PI / 2 + i * TAU / 5; c.lineTo(Math.cos(a0 - 0.32) * 22, Math.sin(a0 - 0.32) * 22); c.lineTo(Math.cos(a0) * 54, Math.sin(a0) * 54); c.lineTo(Math.cos(a0 + 0.32) * 22, Math.sin(a0 + 0.32) * 22); c.fill(); }
      dot(c, 0, 0, 26, "#fff"); face(c, 0, 0, 22, this.hits > 3 ? 2 : 1); c.restore();
      for (i = 0; i < this.hits; i++) dot(c, 30 + i * 18, this.pt + 40, 6, "#ffd23f");
      this.ghost(p.x, p.y, now);
    }
  });
  regD("pinata", "Piñata", "Pegale a la piñata. Con 6 golpes se rompe.", "#ffd23f", Pinata, "circus");
