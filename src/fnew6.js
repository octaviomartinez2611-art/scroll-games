  /* ---------- 100 juegos nuevos, tanda 3 (segunda mitad) ---------- */
  function duck(c, x, y, s, dir) { c.save(); c.translate(x, y); c.scale(dir * s, s); c.fillStyle = "#ffd23f"; c.beginPath(); c.ellipse(0, 0, 24, 15, 0, 0, TAU); c.fill(); dot(c, 16, -16, 11, "#ffd23f"); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(25, -18); c.lineTo(38, -14); c.lineTo(25, -10); c.fill(); dot(c, 19, -19, 2.5, "#222"); c.fillStyle = "#e8b82f"; c.beginPath(); c.ellipse(-4, -2, 12, 7, -0.3, 0, TAU); c.fill(); c.restore(); }

  /* 51. Tiro a los patos: tocá los patitos de la feria antes de que se acabe la barra */
  var Patos = G("Patos", { jz: true,
    init: function () { this.rows = [{ y: this.cy - 110, d: 1, v: 90, ds: [] }, { y: this.cy + 10, d: -1, v: 130, ds: [] }]; this.bar = 1; this.cd = 0;
      for (var r = 0; r < 2; r++) for (var k = 0; k < 3; k++) this.rows[r].ds.push({ x: k * (this.W + 60) / 3, up: 1 }); },
    act: function (x, y) { if (this.cd > 0) return; this.cd = 0.16; sfx(900, 0.03, "square", 0.04, 0.5);
      for (var r = 0; r < 2; r++) { var R = this.rows[r]; for (var k = 0; k < R.ds.length; k++) { var d = R.ds[k]; if (d.up > 0.9 && Math.abs(x - d.x) < 34 && Math.abs(y - (R.y - 14)) < 34) { d.up = 0; d.down = 1; this.bar = Math.min(1, this.bar + 0.22); this.good(1, d.x, R.y - 30, Math.abs(x - d.x) < 10); return; } } } },
    step: function (dt) {
      if (this.cd > 0) this.cd -= dt; var sp = 1 + Math.min(1.3, this.t * 0.014);
      this.bar -= dt * (0.11 + Math.min(0.1, this.t * 0.002)); if (this.bar <= 0) { this.hurt(); if (this.state !== "play") return; this.bar = 0.7; }
      for (var r = 0; r < 2; r++) { var R = this.rows[r]; for (var k = 0; k < R.ds.length; k++) { var d = R.ds[k]; d.x += R.d * R.v * sp * dt; var M = this.W + 60; if (d.x > M - 30) d.x -= M; if (d.x < -30) d.x += M; if (d.up < 1 && !d.down) d.up = Math.min(1, d.up + dt * 1.5); if (d.down) { d.down -= dt * 3; if (d.down <= 0) d.down = 0; } } }
    },
    draw: function (now) {
      var c = this.ctx, r, k;
      fillR(c, 0, this.cy - 230, this.W, 34, 0, "#ff4d6d"); c.fillStyle = "#fff"; for (k = 0; k < this.W; k += 60) { c.beginPath(); c.moveTo(k, this.cy - 196); c.lineTo(k + 30, this.cy - 170); c.lineTo(k + 60, this.cy - 196); c.fill(); }
      for (r = 0; r < 2; r++) { var R = this.rows[r]; for (k = 0; k < R.ds.length; k++) { var d = R.ds[k]; if (d.down) { c.save(); c.translate(d.x, R.y); c.scale(1, Math.max(0.05, d.down)); duck(c, 0, -14, 1, R.d); c.restore(); } else if (d.up > 0) { c.save(); c.beginPath(); c.rect(d.x - 60, R.y - 60, 120, 60); c.clip(); duck(c, d.x, R.y - 14 + (1 - d.up) * 50, 1, R.d); c.restore(); } }
        fillR(c, -10, R.y, this.W + 20, 26, 0, r ? "#4dc3ff" : "#c77dff"); c.fillStyle = "rgba(255,255,255,0.3)"; for (k = 0; k < this.W; k += 40) c.fillRect(k + ((now / 20 * R.d) % 40), R.y + 10, 20, 4); }
      fillR(c, 30, this.H - this.pb - 40, (this.W - 120) * Math.max(0, this.bar), 12, 6, this.bar < 0.3 ? "#ff4d6d" : "#ffd23f");
      var R0 = this.rows[0], d0 = null; for (k = 0; k < R0.ds.length; k++) if (R0.ds[k].up > 0.9 && R0.ds[k].x > 40 && R0.ds[k].x < this.W - 100) d0 = R0.ds[k]; if (d0) this.ghost(d0.x, R0.y + 40, now);
    }
  });
  regD("patos", "Tiro a los patos", "Tocá los patitos. Cada uno llena la barra.", "#ffd23f", Patos, "arcade");

  /* 52. Tejo: mantené para empujar, soltá para que se deslice hasta el centro */
  var Tejo = G("Tejo", { jz: true, ctl: "hold",
    init: function () { this.ty = this.pt + 150; this.reset1(); },
    reset1: function () { this.py = this.H - this.pb - 80; this.v = 0; this.st = 0; this.wait = 0; this.quieto = 0; this.tx = this.cx - 20 + rnd(-40, 40); },
    press: function () { if (this.st === 0) this.st = 1; },
    release: function () { if (this.st === 1) this.st = 2; },
    step: function (dt) {
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) this.reset1(); return; }
      if (this.st === 0) { this.quieto += dt; if (this.quieto > 5) { this.hurt(); this.quieto = 0; } }
      if (this.st === 1) { this.v = Math.min(1000, this.v + 1400 * dt); this.py -= this.v * dt; if (this.py < this.H - this.pb - 200) this.st = 2; }
      else if (this.st === 2) { this.v = Math.max(0, this.v - 520 * dt); this.py -= this.v * dt;
        if (this.py < this.pt + 40) { this.hurt(); this.wait = 0.6; this.st = 3; }
        else if (this.v <= 0) { var d = Math.abs(this.py - this.ty), p = d < 18 ? 3 : d < 44 ? 2 : d < 72 ? 1 : 0; if (p) this.good(p, this.cx - 20, this.ty - 40, p === 3); else this.hurt(); this.wait = 0.7; this.st = 3; } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, ty = this.ty;
      fillR(c, x - 90, this.pt + 30, 180, this.H - this.pt - this.pb - 40, 20, "#bfe9f2"); c.fillStyle = "#e8f6ff"; c.fillRect(x - 80, this.pt + 40, 160, 8);
      dot(c, x, ty, 72, "#4dc3ff"); dot(c, x, ty, 44, "#fff"); dot(c, x, ty, 18, "#ff4d6d");
      c.fillStyle = "#ff4d6d"; c.fillRect(x - 90, this.H - this.pb - 200, 180, 4);
      dot(c, x, this.py, 24, "#3a3a46"); dot(c, x, this.py, 16, "#ffd23f"); fillR(c, x - 6, this.py - 26, 12, 14, 6, "#3a3a46");
      if (this.st === 0) this.ghost(x, this.py + 50, now);
    }
  });
  regD("tejo", "Tejo", "Mantené para empujar y soltá. Que el tejo pare en el centro.", "#4dc3ff", Tejo, "snow");

  /* 53. Rápidos: mantené para ir a la derecha, soltá para ir a la izquierda */
  var Rapidos = G("Rapidos", { jz: true, ctl: "hold",
    init: function () { this.bx = this.cx - 20; this.by = this.H - this.pb - 150; this.ob = []; this.sp = 0.4; this.off = 0; },
    press: function () {}, release: function () {},
    step: function (dt) {
      var v = 200 * (1 + Math.min(1.2, this.t * 0.012)); this.off += v * dt;
      this.bx = clamp(this.bx + (this.holding ? 230 : -230) * dt, 40, this.W - 100);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.65, 1.05) * 200 / v; this.ob.push({ x: rnd(40, this.W - 100), y: this.pt - 30, r: rnd(18, 30), log: Math.random() < 0.25 }); }
      for (var i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], py = o.y; o.y += v * dt;
        var hw = o.log ? 60 : o.r; if (Math.abs(o.y - this.by) < (o.log ? 14 : o.r) + 16 && Math.abs(o.x - this.bx) < hw + 14 && !o.hit) { o.hit = 1; this.burst(this.bx, this.by, "#fff", 8); this.hurt(); if (this.state !== "play") return; }
        if (py < this.by + 30 && o.y >= this.by + 30 && !o.hit) this.add(1);
        if (o.y > this.H + 40) this.ob.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i;
      c.fillStyle = "#2fb36b"; c.fillRect(0, 0, 26, this.H); c.fillRect(this.W - 86, 0, 26, this.H);
      c.fillStyle = "rgba(255,255,255,0.22)"; for (i = 0; i < 16; i++) { var y = ((i * 67 + this.off) % (this.H + 40)) - 20; c.fillRect(40 + (i * 97) % (this.W - 160), y, 28, 4); }
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i]; if (o.log) { fillR(c, o.x - 60, o.y - 14, 120, 28, 14, "#8a5a33"); dot(c, o.x - 60, o.y, 14, "#c89a6a"); } else { rockN(c, o.x, o.y, o.r); c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 3; c.beginPath(); c.arc(o.x, o.y + 6, o.r + 6, 0.3, PI - 0.3); c.stroke(); } }
      var x = this.bx, y = this.by, tilt = this.holding ? 0.25 : -0.25; c.save(); c.translate(x, y); c.rotate(tilt); fillR(c, -18, -34, 36, 68, 18, "#ff9f1c"); fillR(c, -12, -24, 24, 48, 12, "#c8673d"); c.restore(); kid(c, x, y + 4, "#4dc3ff", 10);
      this.ghost(this.holding ? x - 60 : x + 60, y + 80, now);
    }
  });
  regD("rapidos", "Rápidos", "Mantené para ir a la derecha, soltá para ir a la izquierda. Esquivá las piedras.", "#ff9f1c", Rapidos, "forest");

  /* 54. Tambor: tocá cuando el aro llega justo al tambor */
  var Tambor = G("Tambor", { jz: true,
    init: function () { this.R = 56; this.rg = []; this.sp = 0.6; this.hit = 0; },
    act: function () {
      var best = null; for (var i = 0; i < this.rg.length; i++) { var g = this.rg[i]; if (!best || Math.abs(g.r - this.R) < Math.abs(best.r - this.R)) best = g; }
      this.hit = 0.1; if (best && Math.abs(best.r - this.R) < 16) { this.rg.splice(this.rg.indexOf(best), 1); var p = Math.abs(best.r - this.R) < 6; this.good(1, this.cx - 20, this.cy - this.R - 40, p); sfx(p ? 110 : 90, 0.12, "sine", 0.12, 0.5); }
      else { this.hurt(); }
    },
    step: function (dt) {
      if (this.hit > 0) this.hit -= dt; var sp = 1 + Math.min(1.4, this.t * 0.015);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.55, 0.95) / sp; this.rg.push({ r: 220, v: 150 * sp, col: ["#ff4d6d", "#ffd23f", "#3ddc84", "#c77dff"][ri(0, 4)] }); }
      for (var i = this.rg.length - 1; i >= 0; i--) { var g = this.rg[i]; g.r -= g.v * dt; if (g.r < this.R - 18) { this.rg.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, y = this.cy, R = this.R, i, s = this.hit > 0 ? 0.92 : 1;
      for (i = 0; i < this.rg.length; i++) { var g = this.rg[i]; c.strokeStyle = g.col; c.lineWidth = 8; c.beginPath(); c.arc(x, y, g.r, 0, TAU); c.stroke(); }
      c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, R, 0, TAU); c.stroke();
      dot(c, x, y + 10, R * s, "#c8673d"); dot(c, x, y, R * s, "#f4e8d0"); dot(c, x, y, R * 0.3 * s, "#e8d3a8");
      c.strokeStyle = "#8a3a2a"; c.lineWidth = 4; for (i = 0; i < 8; i++) { var a = i * TAU / 8; c.beginPath(); c.moveTo(x + Math.cos(a) * R * s, y + Math.sin(a) * R * s); c.lineTo(x + Math.cos(a + 0.4) * R * s, y + 10 + Math.sin(a + 0.4) * R * s); c.stroke(); }
      this.ghost(x, y + R + 70, now);
    }
  });
  regD("tambor", "Tambor", "Tocá justo cuando el aro de color llega al tambor.", "#c8673d", Tambor, "circus");

  /* 55. Trapecio: tocá para soltarte y agarrar el trapecio de al lado */
  var Trapecio = G("Trapecio", { jz: true,
    init: function () { this.py = this.pt + 70; this.L = 170; this.gap = 190; this.p0 = 80; this.on = 1; this.fly = null; this.shift = 0; this.t0 = 0; this.w = 2.4; this.A = 0.75; },
    pos: function (k) { var ph = this.t0 * this.w + (k ? PI : 0), a = this.A * Math.sin(ph), ad = this.A * this.w * Math.cos(ph); var px = this.p0 + k * this.gap - this.shift; return { x: px + Math.sin(a) * this.L, y: this.py + Math.cos(a) * this.L, vx: Math.cos(a) * this.L * ad, vy: -Math.sin(a) * this.L * ad, a: a, px: px }; },
    act: function () { if (!this.on) return; var p = this.pos(0); this.on = 0; this.fly = { x: p.x, y: p.y + 20, vx: p.vx, vy: p.vy }; sfx(600, 0.06, "triangle", 0.05, 1.4); },
    step: function (dt) {
      this.t0 += dt; if (this.shift > 0) { var d = Math.min(this.shift, 600 * dt); this.shift -= d; }
      if (this.fly) { var f = this.fly; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; var n = this.pos(1);
        if (Math.hypot(f.x - n.x, f.y - 20 - n.y) < 40) { this.fly = null; this.on = 1; this.t0 += PI / this.w; this.shift = this.gap; this.good(1, n.x, n.y - 30, false); this.w = Math.min(3.4, this.w + 0.05); }
        else if (f.y > this.H - this.pb - 40 || f.x < -40 || f.x > this.W) { this.fly = null; this.burst(f.x, this.H - this.pb - 50, "#fff", 6); this.hurt(); if (this.state === "play") this.on = 1; } }
    },
    draw: function (now) {
      var c = this.ctx, k, i;
      c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 2; for (i = 0; i < this.W; i += 24) { c.beginPath(); c.moveTo(i, this.H - this.pb - 40); c.lineTo(i + 12, this.H - this.pb - 26); c.lineTo(i + 24, this.H - this.pb - 40); c.stroke(); }
      for (k = 0; k < 2; k++) { var p = this.pos(k); c.strokeStyle = "#e6e8ee"; c.lineWidth = 3; c.beginPath(); c.moveTo(p.px, this.py); c.lineTo(p.x - 20 * Math.cos(p.a), p.y + 20 * Math.sin(p.a)); c.moveTo(p.px, this.py); c.lineTo(p.x + 20 * Math.cos(p.a), p.y - 20 * Math.sin(p.a)); c.stroke(); c.save(); c.translate(p.x, p.y); c.rotate(-p.a); fillR(c, -24, -4, 48, 8, 4, "#ffd23f"); c.restore(); dot(c, p.px, this.py, 6, "#c9ccd6"); }
      c.fillStyle = "#c9ccd6"; c.fillRect(0, this.py - 6, this.W, 6);
      var b = this.on ? this.pos(0) : null, x = b ? b.x : this.fly.x, y = b ? b.y + 20 : this.fly.y;
      c.save(); c.translate(x, y); if (b) c.rotate(-b.a); fillR(c, -10, -6, 20, 36, 8, "#ff4d6d"); dot(c, 0, 40, 11, "#ffcc99"); c.strokeStyle = "#ffcc99"; c.lineWidth = 6; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -20); c.moveTo(6, 0); c.lineTo(6, -20); c.stroke(); c.restore();
      if (this.on) this.ghost(this.cx - 20, this.H - this.pb - 100, now);
    }
  });
  regD("trapecio", "Trapecio", "Tocá para soltarte y agarrar el trapecio de al lado.", "#ffd23f", Trapecio, "circus");

  /* 56. Tiro al plato: tocá los platos que vuelan antes de que caigan */
  var Platos = G("Platos", { jz: true,
    init: function () { this.pl = []; this.sp = 0.5; this.cd = 0; this.shots = []; },
    act: function (x, y) { if (this.cd > 0) return; this.cd = 0.18; this.shots.push({ x: x, y: y, t: 0.15 }); sfx(160, 0.08, "square", 0.06, 0.4);
      for (var i = this.pl.length - 1; i >= 0; i--) { var p = this.pl[i]; if (Math.hypot(p.x - x, p.y - y) < 40) { this.pl.splice(i, 1); this.good(1, p.x, p.y, Math.hypot(p.x - x, p.y - y) < 14); this.burst(p.x, p.y, "#ff9f1c", 8); return; } } },
    step: function (dt) {
      if (this.cd > 0) this.cd -= dt; var sp = 1 + Math.min(1.2, this.t * 0.012), i;
      for (i = this.shots.length - 1; i >= 0; i--) { this.shots[i].t -= dt; if (this.shots[i].t <= 0) this.shots.splice(i, 1); }
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / sp; var L = Math.random() < 0.5; this.pl.push({ x: L ? -10 : this.W - 60, y: this.H - this.pb - 60, vx: (L ? 1 : -1) * rnd(120, 200) * Math.sqrt(sp), vy: -rnd(620, 760), a: 0 }); }
      for (i = this.pl.length - 1; i >= 0; i--) { var p = this.pl[i]; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += dt * 8;
        if (p.vy > 0 && p.y > this.H - this.pb - 40) { this.pl.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      for (i = 0; i < this.pl.length; i++) { var p = this.pl[i]; c.fillStyle = "#ff9f1c"; c.beginPath(); c.ellipse(p.x, p.y, 22, 8 + Math.abs(Math.sin(p.a)) * 6, 0, 0, TAU); c.fill(); c.fillStyle = "#c8673d"; c.beginPath(); c.ellipse(p.x, p.y + 3, 12, 4, 0, 0, TAU); c.fill(); }
      for (i = 0; i < this.shots.length; i++) { var s = this.shots[i]; c.strokeStyle = "rgba(255,255,255," + s.t * 5 + ")"; c.lineWidth = 3; c.beginPath(); c.arc(s.x, s.y, 14, 0, TAU); c.moveTo(s.x - 22, s.y); c.lineTo(s.x + 22, s.y); c.moveTo(s.x, s.y - 22); c.lineTo(s.x, s.y + 22); c.stroke(); }
      c.fillStyle = "#3a3a46"; c.fillRect(-10, this.H - this.pb - 70, 40, 30); c.fillRect(this.W - 90, this.H - this.pb - 70, 40, 30);
      if (this.pl[0]) this.ghost(this.pl[0].x, this.pl[0].y + 30, now);
    }
  });
  regD("platos", "Tiro al plato", "Tocá los platos que vuelan antes de que caigan.", "#ff9f1c", Platos, "sky");

  /* 57. Pájaro carpintero: tocá rápido para picar, pará cuando aparece el halcón */
  var Carpintero = G("Carpintero", { jz: true,
    init: function () { this.tx = this.cx + 10; this.hun = 1; this.hawk = 0; this.next = rnd(2.5, 4); this.peck = 0; this.hole = 0; this.warn = 0; },
    act: function () {
      this.peck = 0.08; if (this.hawk > 0 || this.warn > 0) { this.hurt(); this.hawk = 0; this.warn = 0; this.next = rnd(2, 3.5); return; }
      this.hun = Math.min(1, this.hun + 0.06); this.hole += 1; this.add(1); this.burst(this.tx - 40, this.cy - 20, "#c89a6a", 2); sfx(1100, 0.02, "square", 0.04, 0.8);
    },
    step: function (dt) {
      if (this.peck > 0) this.peck -= dt;
      if (this.warn > 0) { this.warn -= dt; if (this.warn <= 0) this.hawk = rnd(0.9, 1.5); }
      else if (this.hawk > 0) { this.hawk -= dt; if (this.hawk <= 0) { this.good(2, this.tx - 40, this.cy - 90, true); this.next = rnd(2, 4) / (1 + Math.min(1, this.t * 0.01)); } }
      else { this.next -= dt; if (this.next <= 0) this.warn = Math.max(0.25, 0.45 - this.t * 0.003); this.hun -= dt * (0.25 + Math.min(0.2, this.t * 0.004)); if (this.hun <= 0) { this.hurt(); if (this.state === "play") this.hun = 0.8; } }
    },
    draw: function (now) {
      var c = this.ctx, tx = this.tx, y = this.cy, i;
      fillR(c, tx, this.pt, 90, this.H, 0, "#8a5a33"); c.fillStyle = "rgba(0,0,0,0.12)"; for (i = 0; i < 12; i++) c.fillRect(tx + 10 + (i * 23) % 70, this.pt + i * 60, 6, 40);
      dot(c, tx + 2, y - 20, 8 + Math.min(14, this.hole * 0.15), "#3a2418");
      var bx = tx - 40 + (this.peck > 0 ? 18 : 0); fillR(c, bx - 18, y - 30, 36, 70, 18, "#2a2a33"); dot(c, bx + 4, y - 36, 18, "#2a2a33"); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(bx - 6, y - 54); c.lineTo(bx + 16, y - 52); c.lineTo(bx + 4, y - 40); c.fill();
      c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(bx + 18, y - 40); c.lineTo(bx + 44, y - 34); c.lineTo(bx + 18, y - 30); c.fill(); dot(c, bx + 10, y - 40, 4, this.warn > 0 || this.hawk > 0 ? "#fff" : "#222"); if (this.warn > 0 || this.hawk > 0) dot(c, bx + 10, y - 40, 2, "#222");
      if (this.warn > 0 || this.hawk > 0) { var hx = this.hawk > 0 ? this.cx - 60 : this.W + 40 - (1 - this.warn / 0.45) * 100, hy = this.pt + 120; c.fillStyle = "#5a3418"; c.beginPath(); c.moveTo(hx - 90, hy - 10); c.lineTo(hx, hy + 10); c.lineTo(hx + 90, hy - 10); c.lineTo(hx, hy - 30); c.fill(); dot(c, hx, hy - 16, 20, "#5a3418"); dot(c, hx - 6, hy - 20, 4, "#ffd23f"); dot(c, hx + 6, hy - 20, 4, "#ffd23f"); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(hx - 5, hy - 10); c.lineTo(hx + 5, hy - 10); c.lineTo(hx, hy); c.fill(); }
      fillR(c, 30, this.H - this.pb - 40, (this.W - 120) * Math.max(0, this.hun), 12, 6, this.hun < 0.3 ? "#ff4d6d" : "#3ddc84");
      if (!(this.warn > 0 || this.hawk > 0)) this.ghost(this.cx - 40, y + 120, now);
    }
  });
  regD("carpintero", "Pájaro carpintero", "Tocá rápido para picar el árbol. Pará cuando aparece el halcón.", "#ff4d6d", Carpintero, "forest");

  /* 58. Bocón: mantené para abrir la boca cuando cae un caramelo, cerrala si cae una piedra */
  var Bocon = G("Bocon", { jz: true, ctl: "hold",
    init: function () { this.mx = this.cx - 20; this.my = this.H - this.pb - 130; this.it = []; this.sp = 0.6; this.chew = 0; },
    press: function () {}, release: function () {},
    step: function (dt) {
      if (this.chew > 0) this.chew -= dt; var v = 240 * (1 + Math.min(1.2, this.t * 0.012));
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.55, 1) * 240 / v; this.it.push({ y: this.pt - 20, bad: Math.random() < 0.33 && this.t > 2, col: ["#ff4d6d", "#ffd23f", "#3ddc84", "#c77dff"][ri(0, 4)] }); }
      for (var i = this.it.length - 1; i >= 0; i--) { var o = this.it[i]; o.y += v * dt;
        if (o.y >= this.my - 20) { this.it.splice(i, 1);
          if (this.holding) { if (o.bad) { this.burst(this.mx, this.my, "#8a8f9c", 8); this.hurt(); if (this.state !== "play") return; } else { this.chew = 0.25; this.good(1, this.mx, this.my - 60, false); } }
          else { if (o.bad) { this.burst(this.mx, this.my - 30, "#8a8f9c", 5); S.thump(false); this.add(1); } else { this.burst(this.mx, this.my - 30, o.col, 5); this.hurt(); if (this.state !== "play") return; } } } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.mx, y = this.my, i, open = this.holding;
      for (i = 0; i < this.it.length; i++) { var o = this.it[i]; if (o.bad) rockN(c, x, o.y, 20); else { dot(c, x, o.y, 15, o.col); c.fillStyle = o.col; c.beginPath(); c.moveTo(x - 14, o.y); c.lineTo(x - 30, o.y - 10); c.lineTo(x - 30, o.y + 10); c.fill(); c.beginPath(); c.moveTo(x + 14, o.y); c.lineTo(x + 30, o.y - 10); c.lineTo(x + 30, o.y + 10); c.fill(); } }
      dot(c, x, y + 40, 90, "#ffcc99"); dot(c, x - 34, y - 6, 12, "#fff"); dot(c, x + 34, y - 6, 12, "#fff"); dot(c, x - 32, y - 4, 6, "#222"); dot(c, x + 36, y - 4, 6, "#222");
      if (open) { c.fillStyle = "#7a2030"; c.beginPath(); c.ellipse(x, y + 50, 46, 36, 0, 0, TAU); c.fill(); dot(c, x, y + 70, 20, "#ff8fa3"); c.fillStyle = "#fff"; c.fillRect(x - 30, y + 14, 60, 10); }
      else { c.strokeStyle = "#7a2030"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(x - 36, y + 46); c.quadraticCurveTo(x, y + (this.chew > 0 ? 40 : 60), x + 36, y + 46); c.stroke(); c.lineCap = "butt"; }
      var n = this.it[0]; if (n && !n.bad) this.ghost(x + 80, y + 40, now);
    }
  });
  regD("bocon", "Bocón", "Mantené para abrir la boca cuando cae un caramelo. Soltá si cae una piedra.", "#ffcc99", Bocon, "kitchen");

  /* 59. Guerra de almohadas: tocá cuando levanta la almohada, no cuando se tapa */
  var Almohada = G("Almohada", { jz: true,
    init: function () { this.st = 0; this.tm = rnd(0.8, 1.6); this.dz = 0; this.hitMe = 0; },
    act: function () {
      if (this.dz > 0 || this.hitMe > 0) return;
      if (this.st === 1) { this.st = 0; this.tm = rnd(0.7, 1.5) / (1 + Math.min(1, this.score * 0.03)); this.dz = 0.4; this.good(1, this.cx - 20, this.cy - 160, this.op < 0.25); this.burst(this.cx - 20, this.cy - 80, "#fff", 6); }
      else { this.hitMe = 0.5; this.hurt(); }
    },
    step: function (dt) {
      if (this.dz > 0) this.dz -= dt; if (this.hitMe > 0) this.hitMe -= dt;
      this.tm -= dt; if (this.st === 1) this.op += dt;
      if (this.tm <= 0) { if (this.st === 0) { this.st = 1; this.op = 0; this.tm = Math.max(0.45, 0.85 - this.score * 0.01); } else { this.st = 0; this.tm = rnd(0.7, 1.5); this.hitMe = 0.5; this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, y = this.cy - 40, sh = this.dz > 0 ? Math.sin(now / 30) * 8 : 0;
      fillR(c, x - 60 + sh, y + 20, 120, 160, 40, "#c77dff"); dot(c, x + sh, y - 20, 50, "#ffcc99"); face(c, x + sh, y - 20, 44, this.dz > 0 ? 2 : 1);
      c.fillStyle = "#3a2418"; c.beginPath(); c.arc(x + sh, y - 34, 50, PI, TAU); c.fill();
      if (this.st === 1) { c.save(); c.translate(x + 50, y - 70); c.rotate(-0.5 - Math.min(0.6, this.op)); fillR(c, -20, -80, 70, 100, 24, "#fff"); c.restore(); }
      else fillR(c, x - 70, y - 40, 140, 100, 30, "#f4f4f8");
      fillR(c, x - 60, this.H - this.pb - 120, 110, 80, 26, "#fff"); dot(c, x - 70, this.H - this.pb - 70, 18, "#ffcc99");
      if (this.st === 1) this.ghost(x, y + 140, now);
    }
  });
  regD("almohada", "Guerra de almohadas", "Tocá cuando levanta la almohada. Si se tapa, esperá.", "#c77dff", Almohada, "sky");

  /* 60. Mozo: arrastrá la bandeja para que no se caiga la pila de vasos */
  var Mozo = G("Mozo", { jz: true, ctl: "drag",
    init: function () { this.tx = this.cx - 20; this.fx = this.tx; this.vx = 0; this.ang = 0.05; this.w = 0; this.seg = 0; this.n = 4; this.ty = this.H - this.pb - 120; },
    drag: function (x) { this.fx = clamp(x, 50, this.W - 110); },
    step: function (dt) {
      var nx = this.tx + (this.fx - this.tx) * Math.min(1, dt * 14), dx = nx - this.tx; this.tx = nx;
      var k = 2.2 + Math.min(2.5, this.t * 0.02), L = 40 + this.n * 26;
      this.w += k * Math.sin(this.ang) * dt - dx * 0.016 * Math.cos(this.ang) + rnd(-0.6, 0.6) * dt; this.w *= Math.pow(0.6, dt); this.ang += this.w * dt;
      this.seg += dt; if (this.seg >= 1) { this.seg -= 1; this.add(1); if (this.score % 10 === 0) { this.n = Math.min(8, this.n + 1); this.good(1, this.tx, this.ty - L - 40, true); } }
      if (Math.abs(this.ang) > 0.85) { this.burst(this.tx + Math.sin(this.ang) * L, this.ty - Math.cos(this.ang) * L, "#bfe9f2", 12); this.hurt(); if (this.state === "play") { this.ang = 0.05 * (Math.random() < 0.5 ? 1 : -1); this.w = 0; this.n = 4; } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.tx, y = this.ty, i;
      c.strokeStyle = "#ffcc99"; c.lineWidth = 14; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x + 30, y + 90); c.stroke(); c.lineCap = "butt";
      fillR(c, x + 10, y + 70, 80, 120, 20, "#2a2a33"); fillR(c, x + 34, y + 70, 30, 60, 6, "#fff");
      c.save(); c.translate(x, y); c.rotate(this.ang);
      fillR(c, -60, -6, 120, 10, 5, "#c9ccd6");
      for (i = 0; i < this.n; i++) { var gy = -10 - i * 26; c.fillStyle = "rgba(191,233,242,0.75)"; c.beginPath(); c.moveTo(-16, gy); c.lineTo(16, gy); c.lineTo(20, gy - 24); c.lineTo(-20, gy - 24); c.fill(); c.fillStyle = i % 2 ? "#ff9f1c" : "#ff4d6d"; c.fillRect(-14, gy - 12, 28, 10); c.fillStyle = "#c9ccd6"; c.fillRect(-22, gy - 26, 44, 3); }
      c.restore();
      this.ghost(this.ang > 0 ? x + 70 : x - 70, y + 60, now);
    }
  });
  regD("mozo", "Mozo", "Arrastrá la bandeja de costado para que no se caiga la pila de vasos.", "#bfe9f2", Mozo, "kitchen");
