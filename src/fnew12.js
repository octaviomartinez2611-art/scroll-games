  /* ---------- 100 juegos más, tanda 6 (segunda mitad) ---------- */

  /* 111. Ruta: arrastrá el auto para que no se salga del camino */
  var Ruta = G("Ruta", { jz: true, ctl: "drag",
    init: function () { this.off = 0; this.py = this.H - this.pb - 140; this.x = this.rc(this.py); this.tx = this.x; this.sec1 = 0; this.cool = 0; },
    rc: function (y) { var w = this.off - y; return this.cx - 20 + Math.sin(w / 190) * 70 + Math.sin(w / 67) * 22; },
    rw: function () { return Math.max(96, 150 - this.t * 0.6); },
    drag: function (x) { this.tx = clamp(x, 20, this.W - 80); },
    step: function (dt) {
      var v = 220 * (1 + Math.min(1, this.t * 0.01)); this.off += v * dt; var m = 600 * dt; this.x += clamp(this.tx - this.x, -m, m); if (this.cool > 0) this.cool -= dt;
      this.sec1 += dt; if (this.sec1 >= 1) { this.sec1 -= 1; this.add(1); }
      if (Math.abs(this.x - this.rc(this.py)) > this.rw() / 2 - 14 && this.cool <= 0) { this.burst(this.x, this.py, "#c8873d", 8); this.hurt(); this.cool = 1; this.x = this.tx = this.rc(this.py); }
    },
    draw: function (now) {
      var c = this.ctx, y, w = this.rw();
      c.fillStyle = "#5a5f6e"; for (y = -10; y < this.H + 10; y += 8) { var cx = this.rc(y); c.fillRect(cx - w / 2, y, w, 9); }
      c.fillStyle = "#fff"; for (y = -((this.off) % 40); y < this.H; y += 40) { var x2 = this.rc(y); c.fillRect(x2 - 3, y, 6, 20); }
      c.fillStyle = "#ff4d6d"; for (y = 0; y < this.H; y += 16) { var x3 = this.rc(y); c.fillRect(x3 - w / 2 - 6, y, 6, 8); c.fillRect(x3 + w / 2, y, 6, 8); }
      c.save(); c.translate(this.x, this.py); c.rotate(clamp((this.rc(this.py - 20) - this.rc(this.py + 20)) / 60, -0.5, 0.5)); fillR(c, -18, -30, 36, 60, 12, "#ffd23f"); fillR(c, -12, -18, 24, 16, 5, "#bfe9f2"); dot(c, -18, -18, 6, "#2a2a33"); dot(c, 18, -18, 6, "#2a2a33"); dot(c, -18, 18, 6, "#2a2a33"); dot(c, 18, 18, 6, "#2a2a33"); c.restore();
      var ahead = this.rc(this.py - 120); if (Math.abs(ahead - this.x) > 30) this.ghost(ahead, this.py + 80, now);
    }
  });
  regD("ruta", "Ruta", "Arrastrá el auto de costado para que no se salga del camino.", "#ffd23f", Ruta, "desert");

  /* 112. Inflá el globo: tocá rápido hasta que explote */
  var Inflaglobo = G("Inflaglobo", { jz: true,
    init: function () { this.s = 0.35; this.col = "#ff4d6d"; this.n = 0; this.pump = 0; },
    act: function () { this.s += 0.075; this.pump = 0.1; sfx(200 + this.s * 400, 0.04, "triangle", 0.04, 1.3);
      if (this.s >= 1) { this.good(2, this.cx - 20, this.cy - 120, true); this.burst(this.cx - 20, this.cy - 60, this.col, 14); S.thump(true); this.n++; this.s = 0.35; this.col = ["#ff4d6d", "#ffd23f", "#3ddc84", "#4dc3ff", "#c77dff", "#ff9f1c"][this.n % 6]; } },
    step: function (dt) { if (this.pump > 0) this.pump -= dt; this.s -= dt * (0.16 + Math.min(0.6, this.n * 0.03)); if (this.s <= 0.12) { this.hurt(); if (this.state === "play") this.s = 0.35; } },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, y = this.cy - 60, r = 30 + this.s * 110;
      c.strokeStyle = "#e6e8ee"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + r * 1.1); c.quadraticCurveTo(x + 20, y + r * 1.1 + 60, x, this.H - this.pb - 120); c.stroke();
      c.fillStyle = this.col; c.beginPath(); c.ellipse(x, y, r * 0.9, r * 1.08, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(x - 8, y + r * 1.08); c.lineTo(x + 8, y + r * 1.08); c.lineTo(x, y + r * 1.08 - 10); c.fill();
      dot(c, x - r * 0.35, y - r * 0.45, r * 0.16, "rgba(255,255,255,0.5)");
      if (this.s > 0.8) { c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r + 10 + Math.sin(now / 40) * 3, -0.6, 0.6); c.stroke(); }
      var px = x, py = this.H - this.pb - 110, d = this.pump > 0 ? 18 : 0; fillR(c, px - 20, py - 10, 40, 80, 8, "#3a3a46"); c.fillStyle = "#c9ccd6"; c.fillRect(px - 3, py - 50 + d, 6, 44); fillR(c, px - 30, py - 56 + d, 60, 12, 6, "#ff9f1c");
      this.ghost(x, py + 90, now);
    }
  });
  regD("inflaglobo", "Inflá el globo", "Tocá rápido para inflar el globo hasta que explote.", "#ff4d6d", Inflaglobo, "circus");

  /* 113. Manzanas: tocá la manzana que se cae antes de que toque el piso */
  regD("manzanas", "Manzanas", "Tocá la manzana que se cae antes de que llegue al piso.", "#ff4d6d", n2Tap("Manzanas", { col: "#ff4d6d", every: [0.7, 1.3], first: 0.6,
    spawn: function () { var a = rnd(0, TAU), rr2 = rnd(0, 1); return { x: this.cx - 20 + Math.cos(a) * 110 * rr2, y: this.pt + 190 + Math.sin(a) * 70 * rr2, v: 0, r: 18, sh: 0.5 }; },
    move: function (b, dt, k) { if (b.sh > 0) { b.sh -= dt * k; return true; } b.v += 700 * k * dt; b.y += b.v * dt; return b.y < this.H - this.pb - 70; },
    draw: function (c, b, now) { var w = b.sh > 0 ? Math.sin(now / 25) * 4 : 0; spFruit(c, b.x + w, b.y, b.r, "#ff4d6d"); },
    bg: function (c) { var x = this.cx - 20; c.fillStyle = "#7a4a22"; c.fillRect(x - 18, this.pt + 220, 36, this.H - this.pt - this.pb - 280); dot(c, x, this.pt + 180, 130, "#2fb36b"); dot(c, x - 90, this.pt + 220, 70, "#2fb36b"); dot(c, x + 90, this.pt + 220, 70, "#2fb36b"); c.fillStyle = "#3ddc84"; c.fillRect(0, this.H - this.pb - 60, this.W, 80); for (var i = 0; i < 6; i++) spFruit(c, x - 100 + i * 40, this.pt + 140 + (i % 2) * 70, 13, "#ff4d6d"); }
  }), "farm");

  /* 114. Ratones: tocá al ratón mientras cruza de agujero a agujero */
  regD("ratones", "Ratones", "Tocá al ratón mientras corre de un agujero al otro.", "#c9ccd6", n2Tap("Ratones", { col: "#c9ccd6", every: [0.8, 1.4],
    init: function () { this.fy = this.cy + 120; },
    spawn: function () { var L = Math.random() < 0.5; return { x: L ? 40 : this.W - 100, y: this.fy, d: L ? 1 : -1, v: rnd(140, 200), r: 18 }; },
    move: function (b, dt, k) { b.x += b.d * b.v * k * dt; b.y = this.fy - Math.abs(Math.sin(b.t * 14)) * 4; return b.d > 0 ? b.x < this.W - 100 : b.x > 40; },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.scale(b.d, 1); c.fillStyle = "#a8acb8"; c.beginPath(); c.ellipse(0, 0, 22, 13, 0, 0, TAU); c.fill(); dot(c, 18, -4, 10, "#a8acb8"); dot(c, 12, -14, 7, "#ff8fa3"); dot(c, 24, -6, 2.5, "#222"); dot(c, 28, -2, 3, "#ff8fa3"); c.strokeStyle = "#ff8fa3"; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, 2); c.quadraticCurveTo(-36, -8, -44, 4); c.stroke(); c.restore(); },
    bg: function (c) { fillR(c, 0, this.fy + 14, this.W, 30, 0, "#c8873d"); c.fillStyle = "#17121f"; c.beginPath(); c.arc(40, this.fy + 14, 26, PI, TAU); c.fill(); c.beginPath(); c.arc(this.W - 100, this.fy + 14, 26, PI, TAU); c.fill(); }
  }), "kitchen");

  /* 115. Pescaditos: tocá los peces mientras saltan fuera del agua */
  regD("pescaditos", "Pescaditos", "Tocá los peces mientras saltan fuera del agua.", "#ff9f1c", n2Tap("Pescaditos", { col: "#ff9f1c", every: [0.6, 1.1],
    init: function () { this.wy = this.cy + 90; },
    spawn: function (k) { var x = rnd(40, this.W - 100), d = x < this.W / 2 - 30 ? 1 : -1; return { x: x, y: this.wy, vx: d * rnd(60, 120), vy: -rnd(560, 700), r: 18, col: ["#ff9f1c", "#ffd23f", "#ff5fa2"][ri(0, 3)] }; },
    move: function (b, dt, k) { b.vy += 900 * k * dt; b.x += b.vx * dt; b.y += b.vy * dt * Math.sqrt(k); return !(b.vy > 0 && b.y > this.wy); },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.rotate(Math.atan2(b.vy, b.vx * 4)); c.fillStyle = b.col; c.beginPath(); c.ellipse(0, 0, 22, 11, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-18, 0); c.lineTo(-32, -10); c.lineTo(-32, 10); c.fill(); dot(c, 12, -3, 3, "#222"); c.restore(); },
    bg: function (c, now) { c.fillStyle = "rgba(77,195,255,0.35)"; c.fillRect(0, this.wy, this.W, this.H); c.fillStyle = "rgba(255,255,255,0.3)"; for (var i = 0; i < this.W; i += 46) c.fillRect(i + Math.sin(now / 400 + i) * 8, this.wy, 24, 3); }
  }), "sea");

  /* 116. Marcianos: tocá a los marcianos antes de que aterricen */
  regD("marcianos", "Marcianos", "Tocá a los marcianitos antes de que aterricen.", "#7ee8a8", n2Tap("Marcianos", { col: "#7ee8a8", every: [0.7, 1.2],
    spawn: function () { return { x0: rnd(60, this.W - 120), y: this.pt + 20, v: rnd(55, 85), r: 22, ph: rnd(0, TAU) }; },
    move: function (b, dt, k) { b.y += b.v * k * dt; b.x = b.x0 + Math.sin(b.t * 2 + b.ph) * 30; return b.y < this.H - this.pb - 70; },
    draw: function (c, b) { c.fillStyle = "#ff4d6d"; c.beginPath(); c.arc(b.x, b.y - 46, 30, PI, TAU); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(b.x, b.y - 46, 30, PI + 1.1, TAU - 1.1); c.lineTo(b.x, b.y - 46); c.fill(); c.strokeStyle = "#e6e8ee"; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x - 28, b.y - 46); c.lineTo(b.x, b.y - 10); c.lineTo(b.x + 28, b.y - 46); c.stroke(); dot(c, b.x, b.y, 16, "#7ee8a8"); dot(c, b.x, b.y - 3, 7, "#fff"); dot(c, b.x, b.y - 3, 3, "#222"); c.strokeStyle = "#7ee8a8"; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x - 6, b.y - 14); c.lineTo(b.x - 10, b.y - 24); c.moveTo(b.x + 6, b.y - 14); c.lineTo(b.x + 10, b.y - 24); c.stroke(); },
    bg: function (c) { c.fillStyle = "#8a8f9c"; c.fillRect(0, this.H - this.pb - 50, this.W, 80); }
  }), "moon");

  /* 117. Pulgas: tocá las pulgas antes de que se escapen del perro */
  regD("pulgas", "Pulgas", "Tocá las pulgas que saltan en el perro.", "#5a3418", n2Tap("Pulgas", { col: "#5a3418", every: [0.5, 0.9],
    init: function () { this.dx = this.cx - 20; this.dy = this.cy + 20; },
    spawn: function () { return { x: this.dx + rnd(-90, 90), y: this.dy + rnd(-30, 30), r: 14, hop: 0 }; },
    move: function (b, dt, k) { b.hop -= dt * k; if (b.hop <= 0) { b.hop = rnd(0.3, 0.6); b.tx = clamp(b.x + rnd(-50, 50), this.dx - 110, this.dx + 110); b.ty = clamp(b.y + rnd(-30, 30), this.dy - 50, this.dy + 40); b.sx = b.x; b.sy = b.y; } var q = 1 - b.hop / 0.45; if (b.tx != null) { var p = clamp(q, 0, 1); b.x = b.sx + (b.tx - b.sx) * p; b.y = b.sy + (b.ty - b.sy) * p - Math.sin(p * PI) * 26; } return b.t < 2.8; },
    draw: function (c, b) { c.fillStyle = "#3a2418"; c.beginPath(); c.ellipse(b.x, b.y, 7, 5, 0, 0, TAU); c.fill(); c.strokeStyle = "#3a2418"; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x - 4, b.y + 3); c.lineTo(b.x - 8, b.y + 9); c.moveTo(b.x + 4, b.y + 3); c.lineTo(b.x + 8, b.y + 9); c.stroke(); },
    bg: function (c) { var x = this.dx, y = this.dy; fillR(c, x - 130, y - 60, 260, 120, 50, "#e0a95a"); dot(c, x + 140, y - 60, 52, "#e0a95a"); dot(c, x + 110, y - 100, 22, "#a8743a"); dot(c, x + 160, y - 60, 7, "#222"); dot(c, x + 188, y - 50, 10, "#3a2418"); c.fillStyle = "#e0a95a"; c.fillRect(x - 110, y + 40, 26, 70); c.fillRect(x + 80, y + 40, 26, 70); c.strokeStyle = "#e0a95a"; c.lineWidth = 14; c.beginPath(); c.moveTo(x - 126, y - 30); c.quadraticCurveTo(x - 170, y - 70, x - 150, y - 110); c.stroke(); }
  }), "garden");

  /* 118. Incendio: tocá la ventana que se prende fuego antes de que se queme toda */
  regD("incendio", "Incendio", "Tocá la ventana que se prende fuego antes de que se queme toda.", "#ff9f1c", n2Tap("Incendio", { col: "#4dc3ff", every: [0.6, 1.1],
    init: function () { this.bx = 40; this.by = this.pt + 90; this.bw = this.W - 140; },
    spawn: function () { var c3, r3, x, y, tries = 0; do { c3 = ri(0, 3); r3 = ri(0, 5); x = this.bx + 30 + c3 * (this.bw - 60) / 2; y = this.by + 50 + r3 * 90; tries++; } while (tries < 10 && this.ob.some(function (o) { return o.x === x && o.y === y; })); return { x: x, y: y, r: 30 }; },
    move: function (b, dt, k) { return b.t * k < 2.4; },
    draw: function (c, b, now) { var f = Math.min(1, b.t / 2.2), w = Math.sin(now / 60 + b.x) * 4; c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(b.x - 24, b.y + 30); c.quadraticCurveTo(b.x - 20 + w, b.y + 30 - 70 * f, b.x + w, b.y + 20 - 90 * f); c.quadraticCurveTo(b.x + 20 - w, b.y + 30 - 70 * f, b.x + 24, b.y + 30); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(b.x - 12, b.y + 30); c.quadraticCurveTo(b.x - 10, b.y + 20 - 40 * f, b.x - w, b.y + 10 - 50 * f); c.quadraticCurveTo(b.x + 10, b.y + 20 - 40 * f, b.x + 12, b.y + 30); c.fill(); },
    bg: function (c) { fillR(c, this.bx, this.by, this.bw, 480, 6, "#c8673d"); for (var i = 0; i < 3; i++) for (var j = 0; j < 5; j++) fillR(c, this.bx + 30 + i * (this.bw - 60) / 2 - 26, this.by + 50 + j * 90 - 30, 52, 60, 4, "#bfe9f2"); }
  }), "city");

  /* 119. Arañas: tocá las arañas antes de que bajen hasta la cama */
  regD("aranas", "Arañas", "Tocá las arañas antes de que bajen hasta la cama.", "#c77dff", n2Tap("Aranas", { col: "#c77dff", every: [0.7, 1.2],
    spawn: function () { return { x: rnd(50, this.W - 110), y: this.pt + 20, v: rnd(60, 90), r: 20 }; },
    move: function (b, dt, k) { b.y += b.v * k * dt * (0.6 + 0.4 * Math.abs(Math.sin(b.t * 3))); return b.y < this.H - this.pb - 140; },
    draw: function (c, b, now) { c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(b.x, this.pt); c.lineTo(b.x, b.y); c.stroke(); c.strokeStyle = "#2a2a33"; c.lineWidth = 3; for (var i = 0; i < 4; i++) { var a = 0.3 + i * 0.35, w = Math.sin(now / 80 + i) * 0.1; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - Math.cos(a + w) * 26, b.y + Math.sin(a + w) * 18 - 8); c.moveTo(b.x, b.y); c.lineTo(b.x + Math.cos(a - w) * 26, b.y + Math.sin(a - w) * 18 - 8); c.stroke(); } dot(c, b.x, b.y, 13, "#2a2a33"); dot(c, b.x - 5, b.y - 3, 3.5, "#fff"); dot(c, b.x + 5, b.y - 3, 3.5, "#fff"); },
    fg: function (c) { var y = this.H - this.pb - 110; fillR(c, 20, y, this.W - 100, 60, 14, "#4dc3ff"); fillR(c, 30, y - 16, 80, 30, 12, "#f4f4f8"); dot(c, 70, y - 10, 16, "#ffcc99"); face(c, 70, y - 10, 14, 1); }
  }), "cave");

  /* 120. Palomas: espantá las palomas antes de que ensucien la estatua */
  regD("palomas", "Palomas", "Tocá las palomas antes de que se paren mucho en la estatua.", "#c9ccd6", n2Tap("Palomas", { col: "#c9ccd6", every: [0.7, 1.3],
    init: function () { this.sx = this.cx - 20; this.sy = this.cy; this.spots = [[-50, -150], [0, -190], [50, -150], [-70, -40], [70, -40]]; },
    spawn: function () { var s = this.spots[ri(0, 5)], L = Math.random() < 0.5; return { x: L ? -30 : this.W - 40, y: this.pt + 60, tx: this.sx + s[0], ty: this.sy + s[1] - 14, r: 20, d: L ? 1 : -1, land: 0 }; },
    move: function (b, dt, k) { if (!b.land) { var dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy), v = 170 * k * dt; if (d < v) { b.x = b.tx; b.y = b.ty; b.land = 0.01; } else { b.x += dx / d * v; b.y += dy / d * v; } return true; } b.land += dt * k; return b.land < 1.8; },
    lost: function (b) { this.burst(b.x, b.y + 20, "#fff", 6); },
    draw: function (c, b, now) { c.save(); c.translate(b.x, b.y); c.scale(b.d, 1); c.fillStyle = "#8a8f9c"; c.beginPath(); c.ellipse(0, 0, 18, 12, 0, 0, TAU); c.fill(); dot(c, 14, -10, 8, "#7d8494"); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(20, -10); c.lineTo(27, -8); c.lineTo(20, -6); c.fill(); dot(c, 16, -12, 2, "#222"); if (!b.land) { var f = Math.sin(now / 40) * 12; c.fillStyle = "#a8acb8"; c.beginPath(); c.moveTo(-4, -4); c.lineTo(-14, -18 - f); c.lineTo(8, -6); c.fill(); } else if (b.land > 1.1) { dot(c, -6, -20, 5, "#ff4d6d"); } c.restore(); },
    bg: function (c) { var x = this.sx, y = this.sy; fillR(c, x - 70, y + 60, 140, 140, 8, "#7d8494"); fillR(c, x - 30, y - 120, 60, 180, 20, "#a8acb8"); dot(c, x, y - 170, 34, "#a8acb8"); c.strokeStyle = "#a8acb8"; c.lineWidth = 18; c.beginPath(); c.moveTo(x - 26, y - 90); c.lineTo(x - 70, y - 40); c.moveTo(x + 26, y - 90); c.lineTo(x + 70, y - 40); c.stroke(); }
  }), "city");
