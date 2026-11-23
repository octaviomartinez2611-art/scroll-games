  /* ---------- 100 juegos más, tanda 7 (primera mitad): tocá lo que aparece ---------- */

  /* 121. Hojas: tocá las hojas antes de que lleguen al piso */
  regD("hojas", "Hojas", "Tocá las hojas antes de que lleguen al piso.", "#ff9f1c", n2Tap("Hojas", { col: "#ff9f1c", every: [0.5, 0.95],
    spawn: function () { return { x0: rnd(50, this.W - 110), x: 0, y: this.pt, v: rnd(50, 80), r: 18, ph: rnd(0, TAU), col: ["#ff9f1c", "#ff4d6d", "#ffd23f", "#c8673d"][ri(0, 4)] }; },
    move: function (b, dt, k) { b.y += b.v * k * dt; b.x = b.x0 + Math.sin(b.t * 2 + b.ph) * 50; b.a = Math.cos(b.t * 2 + b.ph) * 0.8; return b.y < this.H - this.pb - 60; },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.fillStyle = b.col; c.beginPath(); c.moveTo(0, -20); c.quadraticCurveTo(16, -4, 0, 20); c.quadraticCurveTo(-16, -4, 0, -20); c.fill(); c.strokeStyle = "rgba(0,0,0,0.25)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -16); c.lineTo(0, 24); c.stroke(); c.restore(); },
    bg: function (c) { c.fillStyle = "#2fb36b"; c.fillRect(0, this.H - this.pb - 40, this.W, 60); }
  }), "forest");

  /* 122. Globos: reventá los globos antes de que se escapen */
  regD("globos", "Globos", "Tocá los globos antes de que se vayan volando.", "#ff4d6d", n2Tap("Globos", { col: "#ff4d6d", every: [0.5, 0.95],
    spawn: function () { return { x: rnd(50, this.W - 110), y: this.H - this.pb + 20, v: rnd(80, 120), r: 24, col: ["#ff4d6d", "#ffd23f", "#3ddc84", "#4dc3ff", "#c77dff"][ri(0, 5)], ph: rnd(0, TAU) }; },
    move: function (b, dt, k) { b.y -= b.v * k * dt; b.x += Math.sin(b.t * 1.6 + b.ph) * 18 * dt; return b.y > this.pt + 10; },
    draw: function (c, b) { c.strokeStyle = "#e6e8ee"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(b.x, b.y + 28); c.quadraticCurveTo(b.x + 8, b.y + 44, b.x, b.y + 60); c.stroke(); c.fillStyle = b.col; c.beginPath(); c.ellipse(b.x, b.y, 22, 27, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(b.x - 5, b.y + 30); c.lineTo(b.x + 5, b.y + 30); c.lineTo(b.x, b.y + 24); c.fill(); dot(c, b.x - 8, b.y - 10, 5, "rgba(255,255,255,0.45)"); }
  }), "sky");

  /* 123. Fantasmitas: tocá los fantasmas mientras se ven en las ventanas */
  regD("fantasmitas", "Fantasmitas", "Tocá los fantasmas mientras se asoman por las ventanas.", "#f4f4f8", n2Tap("Fantasmitas", { col: "#f4f4f8", every: [0.6, 1.1],
    init: function () { this.wins = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 4; j++) this.wins.push([60 + i * (this.W - 180) / 2, this.pt + 150 + j * 110]); },
    spawn: function () { var w = this.wins[ri(0, this.wins.length)]; return { x: w[0], y: w[1], r: 26 }; },
    move: function (b, dt, k) { b.al = Math.sin(Math.min(1, b.t * k / 1.5) * PI); return b.t * k < 1.5; },
    draw: function (c, b, now) { c.globalAlpha = 0.25 + b.al * 0.75; c.fillStyle = "#f4f4f8"; c.beginPath(); c.arc(b.x, b.y - 4, 22, PI, TAU); c.lineTo(b.x + 22, b.y + 22); c.lineTo(b.x + 11, b.y + 14); c.lineTo(b.x, b.y + 22); c.lineTo(b.x - 11, b.y + 14); c.lineTo(b.x - 22, b.y + 22); c.fill(); dot(c, b.x - 8, b.y - 6, 4, "#222"); dot(c, b.x + 8, b.y - 6, 4, "#222"); c.globalAlpha = 1; },
    bg: function (c) { fillR(c, 20, this.pt + 80, this.W - 100, 480, 8, "#3a2a4a"); c.fillStyle = "#2a1a3a"; c.beginPath(); c.moveTo(10, this.pt + 84); c.lineTo(this.cx - 20, this.pt + 20); c.lineTo(this.W - 70, this.pt + 84); c.fill(); for (var i = 0; i < this.wins.length; i++) fillR(c, this.wins[i][0] - 32, this.wins[i][1] - 36, 64, 70, 6, "#17121f"); }
  }), "cave");

  /* 124. Caracoles: tocá los caracoles antes de que lleguen a la lechuga */
  regD("caracoles", "Caracoles", "Tocá los caracoles antes de que lleguen a la lechuga.", "#c8873d", n2Tap("Caracoles", { col: "#c8873d", every: [0.8, 1.3],
    init: function () { this.lx = this.cx - 20; this.ly = this.cy + 40; },
    spawn: function () { var a = rnd(0, TAU); return { x: this.lx + Math.cos(a) * 260, y: this.ly + Math.sin(a) * 300, r: 22, v: rnd(30, 45) }; },
    move: function (b, dt, k) { var dx = this.lx - b.x, dy = this.ly - b.y, d = Math.hypot(dx, dy); b.d = dx > 0 ? 1 : -1; var v = b.v * k * (0.6 + 0.4 * Math.abs(Math.sin(b.t * 3))); b.x += dx / d * v * dt; b.y += dy / d * v * dt; return d > 50; },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.scale(b.d || 1, 1); fillR(c, -24, 6, 48, 12, 6, "#c8e86a"); dot(c, -4, 0, 16, "#c8873d"); c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.beginPath(); c.arc(-4, 0, 9, 0, 5); c.stroke(); c.strokeStyle = "#c8e86a"; c.beginPath(); c.moveTo(20, 8); c.lineTo(24, -8); c.moveTo(16, 8); c.lineTo(16, -6); c.stroke(); dot(c, 24, -9, 3, "#222"); c.restore(); },
    bg: function (c) { var x = this.lx, y = this.ly; for (var i = 0; i < 7; i++) { var a = i * TAU / 7; dot(c, x + Math.cos(a) * 22, y + Math.sin(a) * 18, 24, i % 2 ? "#3ddc84" : "#7ee8a8"); } dot(c, x, y, 20, "#c8ffa0"); }
  }), "garden");

  /* 125. Goteras: tocá las gotas antes de que caigan al piso */
  regD("goteras", "Goteras", "Tocá las gotas del techo antes de que lleguen al piso.", "#4dc3ff", n2Tap("Goteras", { col: "#4dc3ff", every: [0.5, 0.9],
    spawn: function () { return { x: rnd(40, this.W - 100), y: this.pt + 50, v: 0, r: 16, grow: 0.5 }; },
    move: function (b, dt, k) { if (b.grow > 0) { b.grow -= dt * k; return true; } b.v += 500 * k * dt; b.y += b.v * dt; return b.y < this.H - this.pb - 70; },
    draw: function (c, b) { var s = b.grow > 0 ? 1 - b.grow : 1; c.fillStyle = "#4dc3ff"; c.beginPath(); c.moveTo(b.x, b.y - 18 * s); c.quadraticCurveTo(b.x + 12 * s, b.y, b.x, b.y + 10 * s); c.quadraticCurveTo(b.x - 12 * s, b.y, b.x, b.y - 18 * s); c.fill(); dot(c, b.x - 3 * s, b.y - 2 * s, 3 * s, "rgba(255,255,255,0.6)"); },
    bg: function (c) { fillR(c, 0, this.pt + 20, this.W, 30, 0, "#7d8494"); c.fillStyle = "#c8873d"; c.fillRect(0, this.H - this.pb - 60, this.W, 80); }
  }), "kitchen");

  /* 126. Abejas: tocá las abejas antes de que lleguen a la flor */
  regD("abejas", "Abejas", "Tocá las abejas antes de que lleguen a la flor.", "#ffd23f", n2Tap("Abejas", { col: "#ffd23f", every: [0.6, 1.1],
    init: function () { this.fx = this.cx - 20; this.fy = this.H - this.pb - 140; },
    spawn: function () { var L = Math.random() < 0.5; return { x: L ? -20 : this.W - 40, y: rnd(this.pt + 60, this.cy), r: 18, ph: rnd(0, TAU), v: rnd(60, 90) }; },
    move: function (b, dt, k) { var dx = this.fx - b.x, dy = this.fy - b.y, d = Math.hypot(dx, dy), v = b.v * k; b.x += (dx / d * v + Math.cos(b.t * 6 + b.ph) * 70) * dt; b.y += (dy / d * v + Math.sin(b.t * 7 + b.ph) * 70) * dt; return d > 36; },
    draw: function (c, b, now) { var w = Math.sin(now / 30) * 5; c.fillStyle = "rgba(230,245,255,0.8)"; c.beginPath(); c.ellipse(b.x - 4, b.y - 12, 7, 10 + w * 0.3, -0.3, 0, TAU); c.ellipse(b.x + 6, b.y - 12, 7, 10 - w * 0.3, 0.3, 0, TAU); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.ellipse(b.x, b.y, 15, 11, 0, 0, TAU); c.fill(); c.fillStyle = "#2a2a33"; c.fillRect(b.x - 4, b.y - 10, 4, 20); c.fillRect(b.x + 5, b.y - 9, 3, 18); dot(c, b.x + 12, b.y - 2, 2.5, "#222"); },
    bg: function (c) { var x = this.fx, y = this.fy; c.strokeStyle = "#2fb36b"; c.lineWidth = 8; c.beginPath(); c.moveTo(x, y); c.lineTo(x, this.H); c.stroke(); for (var i = 0; i < 6; i++) { var a = i * TAU / 6; dot(c, x + Math.cos(a) * 26, y + Math.sin(a) * 26, 18, "#ff5fa2"); } dot(c, x, y, 16, "#ffd23f"); }
  }), "garden");

  /* 127. Pajaritos: tocá los pajaritos mientras están en el cable */
  regD("pajaritos", "Pajaritos", "Tocá los pajaritos que se paran en el cable antes de que se vuelen.", "#4dc3ff", n2Tap("Pajaritos", { col: "#4dc3ff", every: [0.5, 0.9],
    init: function () { this.wy = [this.cy - 120, this.cy + 40]; },
    spawn: function () { var w = ri(0, 2); return { x: rnd(40, this.W - 100), y: this.wy[w] - 16, r: 20, col: ["#4dc3ff", "#ff4d6d", "#ffd23f", "#c77dff"][ri(0, 4)] }; },
    move: function (b, dt, k) { return b.t * k < 1.8; },
    draw: function (c, b, now) { var hop = b.t < 0.15 ? (0.15 - b.t) * 120 : 0, y = b.y - hop; c.fillStyle = b.col; c.beginPath(); c.ellipse(b.x, y, 15, 12, 0, 0, TAU); c.fill(); dot(c, b.x + 10, y - 9, 8, b.col); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(b.x + 16, y - 10); c.lineTo(b.x + 24, y - 8); c.lineTo(b.x + 16, y - 6); c.fill(); dot(c, b.x + 12, y - 11, 2, "#222"); if (b.t > 1.3) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x - 4, y - 24); c.lineTo(b.x - 4, y - 30); c.stroke(); } },
    bg: function (c) { c.strokeStyle = "#2a2a33"; c.lineWidth = 3; for (var i = 0; i < 2; i++) { c.beginPath(); c.moveTo(0, this.wy[i]); c.quadraticCurveTo(this.W / 2, this.wy[i] + 20, this.W, this.wy[i]); c.stroke(); } c.fillStyle = "#7a4a22"; c.fillRect(14, this.wy[0] - 30, 12, this.H); }
  }), "city");

  /* 128. Lucecitas: tocá las lucecitas que se apagan para prenderlas de nuevo */
  regD("lucecitas", "Lucecitas", "Tocá la lucecita que titila antes de que se apague.", "#ffd23f", n2Tap("Lucecitas", { col: "#ffd23f", every: [0.45, 0.85],
    init: function () { this.pos = []; for (var i = 0; i < 18; i++) { var x = 30 + (i % 6) * (this.W - 120) / 5, row = Math.floor(i / 6); this.pos.push([x, this.pt + 160 + row * 170 + Math.sin(i) * 20]); } },
    spawn: function () { var free = this.pos.filter(function (p) { return !this.ob.some(function (o) { return o.x === p[0] && o.y === p[1]; }); }, this), p = free.length ? free[ri(0, free.length)] : this.pos[0]; return { x: p[0], y: p[1], r: 18 }; },
    move: function (b, dt, k) { return b.t * k < 1.6; },
    draw: function (c, b, now) { var on = Math.floor(now / (120 - b.t * 50)) % 2; dot(c, b.x, b.y + 4, 22, on ? "rgba(255,210,63,0.35)" : "rgba(0,0,0,0)"); c.fillStyle = on ? "#ffd23f" : "#5a5f6e"; c.beginPath(); c.ellipse(b.x, b.y + 6, 10, 14, 0, 0, TAU); c.fill(); },
    bg: function (c) { var cols = ["#ff4d6d", "#3ddc84", "#4dc3ff", "#c77dff", "#ff9f1c", "#ffd23f"]; c.strokeStyle = "#2fb36b"; c.lineWidth = 3; for (var r = 0; r < 3; r++) { c.beginPath(); for (var i = 0; i < 6; i++) c.lineTo(this.pos[r * 6 + i][0], this.pos[r * 6 + i][1] - 8); c.stroke(); } for (var j = 0; j < this.pos.length; j++) { var p = this.pos[j]; c.fillStyle = "#3a3a46"; c.fillRect(p[0] - 5, p[1] - 12, 10, 8); c.fillStyle = cols[j % 6]; c.beginPath(); c.ellipse(p[0], p[1] + 6, 10, 14, 0, 0, TAU); c.fill(); } }
  }), "snow");

  /* 129. Copos: tocá los copos de nieve antes de que toquen el piso */
  regD("copos", "Copos", "Tocá los copos de nieve antes de que lleguen al piso.", "#e8f6ff", n2Tap("Copos", { col: "#e8f6ff", every: [0.45, 0.85],
    spawn: function () { return { x0: rnd(50, this.W - 110), y: this.pt, v: rnd(55, 85), r: 18, ph: rnd(0, TAU) }; },
    move: function (b, dt, k) { b.y += b.v * k * dt; b.x = b.x0 + Math.sin(b.t * 1.5 + b.ph) * 30; return b.y < this.H - this.pb - 60; },
    draw: function (c, b) { c.strokeStyle = "#e8f6ff"; c.lineWidth = 3; c.lineCap = "round"; for (var i = 0; i < 3; i++) { var a = i * PI / 3 + b.t; c.beginPath(); c.moveTo(b.x - Math.cos(a) * 16, b.y - Math.sin(a) * 16); c.lineTo(b.x + Math.cos(a) * 16, b.y + Math.sin(a) * 16); c.stroke(); } c.lineCap = "butt"; dot(c, b.x, b.y, 4, "#fff"); },
    bg: function (c) { c.fillStyle = "#f4f4f8"; c.beginPath(); c.ellipse(this.W / 2, this.H - this.pb - 20, this.W * 0.7, 50, 0, 0, TAU); c.fill(); }
  }), "snow");

  /* 130. Cangrejos: tocá los cangrejos antes de que lleguen al mar */
  regD("cangrejos", "Cangrejos", "Tocá los cangrejos antes de que lleguen al mar.", "#ff4d6d", n2Tap("Cangrejos", { col: "#ff4d6d", every: [0.6, 1.1],
    init: function () { this.sy = this.pt + 170; },
    spawn: function () { return { x: rnd(50, this.W - 110), y: this.H - this.pb - 40, v: rnd(45, 70), r: 22, ph: rnd(0, TAU) }; },
    move: function (b, dt, k) { b.y -= b.v * k * dt; b.x += Math.sin(b.t * 5 + b.ph) * 90 * dt; b.x = clamp(b.x, 30, this.W - 90); return b.y > this.sy + 20; },
    draw: function (c, b, now) { c.strokeStyle = "#ff4d6d"; c.lineWidth = 3; for (var i = -1; i <= 1; i += 2) for (var j = 0; j < 3; j++) { var w = Math.sin(now / 50 + j) * 3; c.beginPath(); c.moveTo(b.x + i * 10, b.y + 2 + j * 4); c.lineTo(b.x + i * 24, b.y + 8 + j * 5 + w); c.stroke(); } c.fillStyle = "#ff4d6d"; c.beginPath(); c.ellipse(b.x, b.y, 18, 12, 0, 0, TAU); c.fill(); dot(c, b.x - 22, b.y - 14, 7, "#ff4d6d"); dot(c, b.x + 22, b.y - 14, 7, "#ff4d6d"); dot(c, b.x - 6, b.y - 12, 4, "#fff"); dot(c, b.x + 6, b.y - 12, 4, "#fff"); dot(c, b.x - 6, b.y - 12, 2, "#222"); dot(c, b.x + 6, b.y - 12, 2, "#222"); },
    bg: function (c, now) { c.fillStyle = "rgba(77,195,255,0.55)"; c.fillRect(0, this.pt, this.W, this.sy - this.pt); c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(0, this.sy - 6 + Math.sin(now / 400) * 4, this.W, 6); c.fillStyle = "#e8c98a"; c.fillRect(0, this.sy, this.W, this.H); }
  }), "beach");
