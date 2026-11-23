  /* ---------- 100 juegos más, tanda 8 (primera mitad): tocá lo que aparece ---------- */

  /* 141. Fuegos artificiales: tocá los cohetes para que exploten antes de irse */
  regD("artificiales", "Fuegos artificiales", "Tocá los cohetes para que exploten antes de que se vayan.", "#ffd23f", n2Tap("Artificiales", { col: "#ffd23f", every: [0.5, 0.95],
    init: function () { this.boom = []; },
    spawn: function () { return { x: rnd(50, this.W - 110), y: this.H - this.pb - 20, v: rnd(220, 300), r: 16, col: ["#ff4d6d", "#ffd23f", "#3ddc84", "#4dc3ff", "#c77dff"][ri(0, 5)] }; },
    hit: function (b) { this.boom.push({ x: b.x, y: b.y, t: 0, col: b.col }); },
    tick: function (dt) { for (var i = this.boom.length - 1; i >= 0; i--) { this.boom[i].t += dt; if (this.boom[i].t > 0.6) this.boom.splice(i, 1); } },
    move: function (b, dt, k) { b.y -= b.v * k * dt; b.v *= Math.pow(0.8, dt); return b.y > this.pt + 30; },
    draw: function (c, b) { c.fillStyle = "rgba(255,210,63,0.6)"; c.fillRect(b.x - 2, b.y + 14, 4, 26); fillR(c, b.x - 7, b.y - 14, 14, 30, 4, b.col); c.fillStyle = b.col; c.beginPath(); c.moveTo(b.x - 7, b.y - 14); c.lineTo(b.x, b.y - 26); c.lineTo(b.x + 7, b.y - 14); c.fill(); },
    fg: function (c) { for (var i = 0; i < this.boom.length; i++) { var q = this.boom[i], r = 20 + q.t * 140; c.fillStyle = q.col; for (var j = 0; j < 12; j++) { var a = j * TAU / 12; dot(c, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r, 5 * (1 - q.t / 0.6) + 1, q.col); } } }
  }), "city");

  /* 142. Tumbas: tocá las manos de zombi que salen de las tumbas */
  regD("tumbas", "Tumbas", "Tocá las manos de zombi que salen de las tumbas.", "#7ee8a8", n2Tap("Tumbas", { col: "#7ee8a8", every: [0.5, 0.95],
    init: function () { this.gs = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) this.gs.push([60 + i * (this.W - 180) / 2, this.pt + 200 + j * 160]); },
    spawn: function () { var free = this.gs.filter(function (p) { return !this.ob.some(function (o) { return o.x === p[0] && o.gy === p[1]; }); }, this), p = free.length ? free[ri(0, free.length)] : this.gs[0]; return { x: p[0], y: p[1] - 30, gy: p[1], r: 26 }; },
    move: function (b, dt, k) { b.up = Math.min(1, b.t * k * 3); return b.t * k < 1.4; },
    draw: function (c, b, now) { var h = b.up * 46, w = Math.sin(now / 60) * 3; c.save(); c.beginPath(); c.rect(b.x - 40, b.gy - 90, 80, 90); c.clip(); c.fillStyle = "#7ee8a8"; c.fillRect(b.x - 7 + w, b.gy - h, 14, h); for (var i = 0; i < 4; i++) fillR(c, b.x - 12 + i * 7 + w, b.gy - h - 18, 6, 20, 3, "#7ee8a8"); c.restore(); },
    bg: function (c) { for (var i = 0; i < this.gs.length; i++) { var p = this.gs[i]; fillR(c, p[0] - 26, p[1] - 80, 52, 60, 20, "#8a8f9c"); c.fillStyle = "#6c7180"; c.fillRect(p[0] - 3, p[1] - 70, 6, 24); c.fillRect(p[0] - 10, p[1] - 62, 20, 6); c.fillStyle = "#5a3418"; c.beginPath(); c.ellipse(p[0], p[1], 34, 10, 0, 0, TAU); c.fill(); } }
  }), "cave");

  /* 143. Nubes: tocá las nubes de lluvia antes de que lleguen al picnic */
  regD("nubes", "Nubes", "Tocá las nubes de lluvia antes de que lleguen arriba del picnic.", "#7d8494", n2Tap("Nubes", { col: "#c9ccd6", every: [0.7, 1.2],
    init: function () { this.px = this.cx - 20; },
    spawn: function () { var L = Math.random() < 0.5; return { x: L ? -40 : this.W, y: this.pt + rnd(60, 220), d: L ? 1 : -1, v: rnd(50, 80), r: 34 }; },
    move: function (b, dt, k) { b.x += b.d * b.v * k * dt; return Math.abs(b.x - this.px) > 30; },
    lost: function (b) { this.burst(this.px, this.H - this.pb - 100, "#4dc3ff", 10); },
    draw: function (c, b, now) { dot(c, b.x - 22, b.y, 22, "#7d8494"); dot(c, b.x + 4, b.y - 12, 28, "#7d8494"); dot(c, b.x + 28, b.y + 2, 20, "#7d8494"); c.fillStyle = "rgba(77,195,255,0.7)"; for (var i = 0; i < 4; i++) c.fillRect(b.x - 24 + i * 16, b.y + 26 + ((now / 4 + i * 13) % 30), 3, 10); },
    bg: function (c) { var x = this.px, y = this.H - this.pb - 90; fillR(c, x - 90, y, 180, 40, 6, "#ff4d6d"); c.fillStyle = "#fff"; for (var i = 0; i < 6; i++) c.fillRect(x - 90 + i * 30, y + (i % 2) * 20, 15, 20); dot(c, x - 30, y - 10, 14, "#ffd23f"); dot(c, x + 30, y - 12, 16, "#ff9f1c"); kid(c, x + 70, y - 6, "#4dc3ff", 12); c.strokeStyle = "rgba(255,255,255,0.25)"; c.setLineDash([5, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(x, this.pt); c.lineTo(x, y - 20); c.stroke(); c.setLineDash([]); }
  }), "garden");

  /* 144. Caries: tocá las manchas en los dientes antes de que se pongan negras */
  regD("caries", "Caries", "Tocá las manchitas en los dientes antes de que se pongan negras.", "#f4f4f8", n2Tap("Caries", { col: "#f4f4f8", every: [0.45, 0.85],
    init: function () { this.th2 = []; for (var i = 0; i < 5; i++) { this.th2.push([50 + i * (this.W - 160) / 4, this.cy - 70]); this.th2.push([50 + i * (this.W - 160) / 4, this.cy + 70]); } },
    spawn: function () { var p = this.th2[ri(0, this.th2.length)]; return { x: p[0] + rnd(-10, 10), y: p[1] + rnd(-14, 14), r: 18 }; },
    move: function (b, dt, k) { return b.t * k < 2; },
    draw: function (c, b) { var f = Math.min(1, b.t / 1.8); dot(c, b.x, b.y, 6 + f * 10, f < 0.6 ? "#c8a46a" : "#5a3418"); },
    bg: function (c) { var x = this.cx - 20; fillR(c, 20, this.cy - 140, this.W - 100, 280, 80, "#c83a55"); fillR(c, 30, this.cy - 20, this.W - 120, 40, 20, "#7a2030"); for (var i = 0; i < this.th2.length; i++) { var p = this.th2[i]; fillR(c, p[0] - 26, p[1] - 34, 52, 68, 16, "#f4f4f8"); } }
  }), "kitchen");

  /* 145. Murciélagos: tocá los murciélagos que cruzan la cueva */
  regD("murcielagos", "Murciélagos", "Tocá los murciélagos antes de que crucen la cueva.", "#c77dff", n2Tap("Murcielagos", { col: "#c77dff", every: [0.6, 1.1],
    spawn: function () { var L = Math.random() < 0.5; return { x: L ? -20 : this.W - 40, y: rnd(this.pt + 80, this.H - this.pb - 120), y0: 0, d: L ? 1 : -1, v: rnd(100, 150), r: 22, ph: rnd(0, TAU) }; },
    move: function (b, dt, k) { if (!b.y0) b.y0 = b.y; b.x += b.d * b.v * k * dt; b.y = b.y0 + Math.sin(b.t * 6 + b.ph) * 40; return b.d > 0 ? b.x < this.W - 40 : b.x > -30; },
    draw: function (c, b, now) { var f = Math.sin(now / 40 + b.ph) * 14; c.fillStyle = "#3a2a4a"; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - 30, b.y - 10 - f); c.lineTo(b.x - 20, b.y + 4); c.lineTo(b.x - 10, b.y - 2); c.fill(); c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x + 30, b.y - 10 - f); c.lineTo(b.x + 20, b.y + 4); c.lineTo(b.x + 10, b.y - 2); c.fill(); dot(c, b.x, b.y, 10, "#3a2a4a"); dot(c, b.x - 4, b.y - 2, 2.5, "#ffd23f"); dot(c, b.x + 4, b.y - 2, 2.5, "#ffd23f"); }
  }), "cave");

  /* 146. Aletas: tocá los tiburones antes de que lleguen al bañista */
  regD("aletas", "Aletas", "Tocá las aletas de tiburón antes de que lleguen al bañista.", "#8a96a8", n2Tap("Aletas", { col: "#bfe9f2", every: [0.7, 1.2],
    init: function () { this.bx = this.cx - 20; this.by = this.cy + 30; },
    spawn: function () { var a = rnd(0, TAU); return { a: a, rr: 260, x: 0, y: 0, r: 24, v: rnd(35, 50) }; },
    move: function (b, dt, k) { b.rr -= b.v * k * dt; b.a += dt * 0.8; b.x = this.bx + Math.cos(b.a) * b.rr; b.y = this.by + Math.sin(b.a) * b.rr * 0.8; return b.rr > 40; },
    draw: function (c, b) { c.fillStyle = "#5a6e8a"; c.beginPath(); c.moveTo(b.x - 16, b.y + 8); c.quadraticCurveTo(b.x - 4, b.y - 26, b.x + 12, b.y - 28); c.lineTo(b.x + 16, b.y + 8); c.fill(); c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x - 24, b.y + 10); c.lineTo(b.x + 24, b.y + 10); c.stroke(); },
    bg: function (c) { var x = this.bx, y = this.by; dot(c, x, y + 6, 26, "rgba(255,255,255,0.25)"); dot(c, x, y + 6, 22, "#ff4d6d"); dot(c, x, y + 6, 12, "rgba(77,195,255,0.6)"); dot(c, x, y - 10, 13, "#ffcc99"); face(c, x, y - 10, 12, 1); }
  }), "sea");

  /* 147. Polillas: tocá las polillas antes de que lleguen a la lámpara */
  regD("polillas", "Polillas", "Tocá las polillas antes de que lleguen a la lámpara.", "#e8d3a8", n2Tap("Polillas", { col: "#e8d3a8", every: [0.5, 0.9],
    init: function () { this.lx = this.cx - 20; this.ly = this.pt + 170; },
    spawn: function () { var a = rnd(0, TAU); return { x: this.lx + Math.cos(a) * 300, y: this.ly + 120 + Math.sin(a) * 300, r: 18, ph: rnd(0, TAU), v: rnd(60, 90) }; },
    move: function (b, dt, k) { var dx = this.lx - b.x, dy = this.ly - b.y, d = Math.hypot(dx, dy); b.x += (dx / d * b.v * k + Math.cos(b.t * 9 + b.ph) * 90) * dt; b.y += (dy / d * b.v * k + Math.sin(b.t * 11 + b.ph) * 90) * dt; return d > 40; },
    draw: function (c, b, now) { var f = Math.sin(now / 30 + b.ph) * 6; c.fillStyle = "#e8d3a8"; c.beginPath(); c.ellipse(b.x - 9, b.y, 10, 7 + f * 0.4, -0.4, 0, TAU); c.ellipse(b.x + 9, b.y, 10, 7 - f * 0.4, 0.4, 0, TAU); c.fill(); fillR(c, b.x - 3, b.y - 8, 6, 16, 3, "#8a6a3a"); },
    bg: function (c) { var x = this.lx, y = this.ly; dot(c, x, y + 20, 70, "rgba(255,240,170,0.12)"); c.fillStyle = "#3a3a46"; c.fillRect(x - 2, this.pt, 4, y - this.pt - 30); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(x - 40, y); c.lineTo(x - 20, y - 34); c.lineTo(x + 20, y - 34); c.lineTo(x + 40, y); c.fill(); dot(c, x, y + 6, 14, "#ffe27a"); }
  }), "forest");

  /* 148. Conejos: tocá los conejos antes de que lleguen a las zanahorias */
  regD("conejos", "Conejos", "Tocá los conejos antes de que lleguen a las zanahorias.", "#f4f4f8", n2Tap("Conejos", { col: "#f4f4f8", every: [0.6, 1.1],
    init: function () { this.zy = this.H - this.pb - 90; },
    spawn: function () { return { x: rnd(50, this.W - 110), y: this.pt + 60, r: 24, hop: 0, v: rnd(55, 80) }; },
    move: function (b, dt, k) { b.y += b.v * k * dt; b.hop = Math.abs(Math.sin(b.t * 7)) * 14; return b.y < this.zy - 30; },
    draw: function (c, b) { var y = b.y - b.hop; dot(c, b.x, y, 16, "#f4f4f8"); dot(c, b.x, y - 16, 11, "#f4f4f8"); fillR(c, b.x - 8, y - 46, 6, 24, 3, "#f4f4f8"); fillR(c, b.x + 2, y - 46, 6, 24, 3, "#f4f4f8"); dot(c, b.x - 4, y - 18, 2, "#222"); dot(c, b.x + 4, y - 18, 2, "#222"); dot(c, b.x, y - 13, 2.5, "#ff8fa3"); },
    bg: function (c) { c.fillStyle = "#8a5a33"; c.fillRect(0, this.zy, this.W, 70); for (var i = 0; i < 7; i++) { var x = 30 + i * (this.W - 110) / 6; c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(x - 9, this.zy + 4); c.lineTo(x + 9, this.zy + 4); c.lineTo(x, this.zy + 40); c.fill(); c.fillStyle = "#3ddc84"; c.beginPath(); c.moveTo(x, this.zy + 4); c.lineTo(x - 8, this.zy - 16); c.lineTo(x + 8, this.zy - 16); c.fill(); } }
  }), "farm");

  /* 149. Pelusas: tocá las pelusas antes de que se metan abajo del sillón */
  regD("pelusas", "Pelusas", "Tocá las pelusas antes de que se metan abajo del sillón.", "#c9ccd6", n2Tap("Pelusas", { col: "#c9ccd6", every: [0.5, 0.95],
    init: function () { this.sy = this.cy - 120; },
    spawn: function () { return { x: rnd(50, this.W - 110), y: this.H - this.pb - 30, r: 20, v: rnd(70, 110), ph: rnd(0, TAU) }; },
    move: function (b, dt, k) { b.y -= b.v * k * dt; b.x += Math.sin(b.t * 4 + b.ph) * 60 * dt; b.rot = b.t * 5; return b.y > this.sy + 50; },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.rotate(b.rot); for (var i = 0; i < 8; i++) { var a = i * TAU / 8; dot(c, Math.cos(a) * 12, Math.sin(a) * 12, 8, "#a8acb8"); } dot(c, 0, 0, 13, "#c9ccd6"); c.restore(); dot(c, b.x - 5, b.y - 3, 2.5, "#222"); dot(c, b.x + 5, b.y - 3, 2.5, "#222"); },
    bg: function (c) { var y = this.sy; fillR(c, 10, y - 60, this.W - 80, 90, 20, "#c77dff"); fillR(c, 0, y - 110, this.W - 60, 60, 20, "#a85fe0"); c.fillStyle = "#17121f"; c.fillRect(20, y + 30, this.W - 100, 22); c.fillStyle = "#8a5a33"; c.fillRect(24, y + 30, 10, 30); c.fillRect(this.W - 100, y + 30, 10, 30); }
  }), "table");

  /* 150. Manchas: tocá las manchas de pintura antes de que crezcan mucho */
  regD("manchas", "Manchas", "Tocá las manchas de pintura antes de que crezcan mucho.", "#ff5fa2", n2Tap("Manchas", { col: "#f4f4f8", every: [0.45, 0.85],
    spawn: function () { return { x: rnd(50, this.W - 110), y: rnd(this.pt + 80, this.H - this.pb - 80), r: 24, col: ["#ff5fa2", "#4dc3ff", "#3ddc84", "#ff9f1c", "#c77dff"][ri(0, 5)], b: [rnd(0, 6), rnd(0, 6), rnd(0, 6), rnd(0, 6)] }; },
    move: function (b, dt, k) { return b.t * k < 2; },
    draw: function (c, b) { var s = 8 + Math.min(1, b.t / 1.9) * 26; dot(c, b.x, b.y, s, b.col); for (var i = 0; i < 4; i++) dot(c, b.x + Math.cos(b.b[i]) * s, b.y + Math.sin(b.b[i]) * s, s * 0.4, b.col); },
    bg: function (c) { fillR(c, 20, this.pt + 40, this.W - 100, this.H - this.pt - this.pb - 70, 10, "#f4f4f8"); }
  }), "build");
