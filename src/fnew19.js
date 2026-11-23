  /* ---------- 100 juegos más, tanda 10 (primera mitad) ---------- */

  /* 181. Ranitas: tocá las ranitas mientras saltan */
  regD("ranitas", "Ranitas", "Tocá las ranitas mientras saltan de hoja en hoja.", "#3ddc84", n2Tap("Ranitas", { col: "#3ddc84", every: [0.6, 1.1],
    spawn: function () { var L = Math.random() < 0.5; return { x: L ? 20 : this.W - 80, y: this.H - this.pb - 80, d: L ? 1 : -1, hop: 0, r: 20, n: 0, sy: this.H - this.pb - 80 }; },
    move: function (b, dt, k) { b.hop += dt * k * 1.6; if (b.hop >= 1) { b.hop = 0; b.n++; b.sy -= 90; } b.x += b.d * 110 * k * dt; b.y = b.sy - Math.sin(b.hop * PI) * 50; if (b.x < 30) b.d = 1; if (b.x > this.W - 90) b.d = -1; return b.sy > this.pt + 60; },
    draw: function (c, b) { dot(c, b.x, b.y, 16, "#3ddc84"); dot(c, b.x - 7, b.y - 12, 6, "#3ddc84"); dot(c, b.x + 7, b.y - 12, 6, "#3ddc84"); dot(c, b.x - 7, b.y - 12, 3, "#222"); dot(c, b.x + 7, b.y - 12, 3, "#222"); },
    bg: function (c) { c.fillStyle = "rgba(77,195,255,0.3)"; c.fillRect(0, 0, this.W, this.H); for (var i = 0; i < 10; i++) { c.fillStyle = "#2fb36b"; c.beginPath(); c.ellipse(40 + (i * 97) % (this.W - 120), this.pt + 80 + i * 62, 30, 10, 0, 0, TAU); c.fill(); } }
  }), "sea");

  /* 182. Dinos: tocá los huevos que se rompen antes de que se escape el dino */
  regD("dinos", "Dinos", "Tocá el huevo que se está rompiendo antes de que salga el dino.", "#c8e86a", n2Tap("Dinos", { col: "#c8e86a", every: [0.5, 0.9],
    init: function () { this.eg = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) this.eg.push([70 + i * (this.W - 200) / 2, this.pt + 190 + j * 150]); },
    spawn: function () { var free = this.eg.filter(function (p) { return !this.ob.some(function (o) { return o.x === p[0] && o.y === p[1]; }); }, this), p = free.length ? free[ri(0, free.length)] : this.eg[0]; return { x: p[0], y: p[1], r: 30 }; },
    move: function (b, dt, k) { return b.t * k < 1.8; },
    draw: function (c, b, now) { var f = Math.min(1, b.t / 1.7), w = Math.sin(now / 30) * 3 * f; c.strokeStyle = "#5a3418"; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x - 18 + w, b.y - 4); c.lineTo(b.x - 8 + w, b.y - 4 - 10 * f); c.lineTo(b.x + w, b.y + 2); c.lineTo(b.x + 10 + w, b.y - 8 * f); c.lineTo(b.x + 18 + w, b.y - 2); c.stroke(); if (f > 0.7) { dot(c, b.x + w, b.y - 30, 12, "#3ddc84"); dot(c, b.x - 4 + w, b.y - 33, 2.5, "#222"); } },
    bg: function (c) { for (var i = 0; i < this.eg.length; i++) { var p = this.eg[i]; c.fillStyle = "#c8873d"; c.beginPath(); c.ellipse(p[0], p[1] + 30, 44, 12, 0, 0, TAU); c.fill(); c.fillStyle = "#f4e8d0"; c.beginPath(); c.ellipse(p[0], p[1], 26, 34, 0, 0, TAU); c.fill(); dot(c, p[0] - 8, p[1] - 10, 5, "#c8e86a"); dot(c, p[0] + 10, p[1] + 8, 4, "#c8e86a"); } }
  }), "volcano");

  /* 183. Astronautas: tocá a los astronautas antes de que se pierdan en el espacio */
  regD("astronautas", "Astronautas", "Tocá a los astronautas antes de que se vayan flotando.", "#f4f4f8", n2Tap("Astronautas", { col: "#f4f4f8", every: [0.7, 1.2],
    init: function () { this.sx = this.cx - 20; this.sy = this.cy; },
    spawn: function () { var a = rnd(0, TAU); return { x: this.sx, y: this.sy, vx: Math.cos(a) * rnd(50, 80), vy: Math.sin(a) * rnd(50, 80), r: 22, rot: 0 }; },
    move: function (b, dt, k) { b.x += b.vx * k * dt; b.y += b.vy * k * dt; b.rot += dt; return b.x > 0 && b.x < this.W - 60 && b.y > this.pt && b.y < this.H - this.pb; },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.rotate(b.rot); fillR(c, -12, -6, 24, 26, 8, "#f4f4f8"); dot(c, 0, -14, 13, "#f4f4f8"); dot(c, 2, -14, 8, "#4dc3ff"); fillR(c, -18, -2, 6, 14, 3, "#f4f4f8"); fillR(c, 12, -2, 6, 14, 3, "#f4f4f8"); c.restore(); },
    bg: function (c) { var x = this.sx, y = this.sy; fillR(c, x - 50, y - 18, 100, 36, 14, "#c9ccd6"); fillR(c, x - 110, y - 10, 50, 20, 2, "#4d8ad0"); fillR(c, x + 60, y - 10, 50, 20, 2, "#4d8ad0"); dot(c, x, y, 10, "#4dc3ff"); }
  }), "space");

  /* 184. Frutillas: tocá las frutillas antes de que se caigan de la mesa */
  regD("fresas", "Frutillas", "Tocá las frutillas antes de que se caigan de la mesa.", "#ff4d6d", n2Tap("Fresas", { col: "#ff4d6d", every: [0.55, 1],
    init: function () { this.ty = this.cy + 40; this.tx0 = 40; this.tx1 = this.W - 100; },
    spawn: function () { var L = Math.random() < 0.5; return { x: this.cx - 20 + rnd(-40, 40), y: this.ty - 16, d: L ? -1 : 1, v: rnd(60, 100), vy: 0, r: 20 }; },
    move: function (b, dt, k) { b.x += b.d * b.v * k * dt; if (b.x < this.tx0 || b.x > this.tx1) { b.vy += 900 * dt; b.y += b.vy * dt; } return b.y < this.ty + 160; },
    draw: function (c, b) { c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(b.x - 14, b.y - 6); c.quadraticCurveTo(b.x, b.y - 14, b.x + 14, b.y - 6); c.quadraticCurveTo(b.x + 8, b.y + 16, b.x, b.y + 18); c.quadraticCurveTo(b.x - 8, b.y + 16, b.x - 14, b.y - 6); c.fill(); c.fillStyle = "#3ddc84"; c.beginPath(); c.moveTo(b.x - 10, b.y - 8); c.lineTo(b.x, b.y - 18); c.lineTo(b.x + 10, b.y - 8); c.fill(); dot(c, b.x - 4, b.y, 1.5, "#ffd23f"); dot(c, b.x + 4, b.y + 6, 1.5, "#ffd23f"); },
    bg: function (c) { fillR(c, this.tx0 - 10, this.ty, this.tx1 - this.tx0 + 20, 20, 6, "#c8873d"); c.fillStyle = "#8a5a33"; c.fillRect(this.tx0 + 10, this.ty + 20, 12, 200); c.fillRect(this.tx1 - 22, this.ty + 20, 12, 200); }
  }), "kitchen");

  /* 185. Playa: tocá las pelotas antes de que se las lleve el mar */
  regD("playa", "Playa", "Tocá las pelotas de playa antes de que lleguen al mar.", "#ffd23f", n2Tap("Playa", { col: "#ffd23f", every: [0.6, 1.1],
    init: function () { this.sy = this.pt + 170; },
    spawn: function () { return { x: rnd(60, this.W - 120), y: this.H - this.pb - 40, vx: rnd(-50, 50), vy: -rnd(90, 130), r: 24, rot: 0 }; },
    move: function (b, dt, k) { b.x += b.vx * dt; if (b.x < 40 || b.x > this.W - 100) b.vx = -b.vx; b.y += b.vy * k * dt; b.rot += dt * 3; return b.y > this.sy + 20; },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.rotate(b.rot); var cols = ["#ff4d6d", "#fff", "#4dc3ff", "#fff", "#ffd23f", "#fff"]; for (var i = 0; i < 6; i++) { c.fillStyle = cols[i]; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 22, i * PI / 3, (i + 1) * PI / 3); c.fill(); } c.restore(); },
    bg: function (c, now) { c.fillStyle = "rgba(77,195,255,0.55)"; c.fillRect(0, this.pt, this.W, this.sy - this.pt); c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(0, this.sy - 6 + Math.sin(now / 400) * 4, this.W, 6); c.fillStyle = "#e8c98a"; c.fillRect(0, this.sy, this.W, this.H); }
  }), "beach");

  /* 186. Monstruos: tocá los monstruos que se asoman abajo de la cama */
  regD("monstruos", "Monstruos", "Tocá los monstruitos que se asoman antes de que salgan.", "#c77dff", n2Tap("Monstruos", { col: "#c77dff", every: [0.45, 0.85],
    init: function () { this.sp2 = []; for (var i = 0; i < 4; i++) this.sp2.push([50 + i * (this.W - 160) / 3, this.cy + 40]); for (var j = 0; j < 3; j++) this.sp2.push([70 + j * (this.W - 200) / 2, this.cy - 150]); },
    spawn: function () { var free = this.sp2.filter(function (p) { return !this.ob.some(function (o) { return o.x === p[0] && o.y === p[1]; }); }, this), p = free.length ? free[ri(0, free.length)] : this.sp2[0]; return { x: p[0], y: p[1], r: 26, col: ["#c77dff", "#3ddc84", "#ff5fa2", "#4dc3ff"][ri(0, 4)] }; },
    move: function (b, dt, k) { return b.t * k < 1.5; },
    draw: function (c, b) { var up = Math.min(1, b.t * 3); c.globalAlpha = 0.4 + up * 0.6; fillR(c, b.x - 22, b.y - 18, 44, 36, 16, b.col); dot(c, b.x - 8, b.y - 6, 6, "#fff"); dot(c, b.x + 8, b.y - 6, 6, "#fff"); dot(c, b.x - 8, b.y - 5, 3, "#222"); dot(c, b.x + 8, b.y - 5, 3, "#222"); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(b.x - 8, b.y + 8); c.lineTo(b.x - 4, b.y + 14); c.lineTo(b.x, b.y + 8); c.lineTo(b.x + 4, b.y + 14); c.lineTo(b.x + 8, b.y + 8); c.fill(); c.globalAlpha = 1; },
    bg: function (c) { fillR(c, 20, this.cy - 10, this.W - 100, 50, 10, "#4dc3ff"); fillR(c, 20, this.cy + 40, this.W - 100, 40, 0, "#17121f"); fillR(c, 30, this.cy - 30, 80, 30, 12, "#f4f4f8"); fillR(c, 40, this.cy - 210, this.W - 180, 130, 6, "#8a5a33"); c.fillStyle = "#17121f"; c.fillRect(50, this.cy - 200, this.W - 200, 110); }
  }), "cave");

  /* 187. Petardos: tocá los petardos antes de que se les acabe la mecha */
  regD("petardos", "Petardos", "Tocá los petardos antes de que se les acabe la mecha.", "#ff4d6d", n2Tap("Petardos", { col: "#ff4d6d", every: [0.45, 0.85],
    spawn: function () { return { x: rnd(50, this.W - 110), y: rnd(this.pt + 100, this.H - this.pb - 80), r: 24 }; },
    move: function (b, dt, k) { return b.t * k < 1.9; },
    lost: function (b) { this.burst(b.x, b.y, "#ffd23f", 12); S.thump(true); },
    draw: function (c, b, now) { var f = 1 - Math.min(1, b.t / 1.8); fillR(c, b.x - 10, b.y - 20, 20, 40, 5, "#ff4d6d"); c.fillStyle = "#fff"; c.fillRect(b.x - 10, b.y - 4, 20, 6); c.strokeStyle = "#c8a46a"; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x, b.y - 20); c.quadraticCurveTo(b.x + 8, b.y - 20 - 14 * f, b.x + 4, b.y - 20 - 26 * f); c.stroke(); dot(c, b.x + 4, b.y - 20 - 26 * f, 4 + Math.sin(now / 30) * 2, "#ffd23f"); }
  }), "city");

  /* 188. Despertadores: tocá los despertadores que suenan */
  regD("despertadores", "Despertadores", "Tocá los despertadores que suenan antes de que despierten al bebé.", "#ffd23f", n2Tap("Despertadores", { col: "#ffd23f", every: [0.5, 0.9],
    spawn: function () { return { x: rnd(50, this.W - 110), y: rnd(this.pt + 80, this.cy + 60), r: 26, col: ["#ff4d6d", "#4dc3ff", "#ffd23f", "#3ddc84"][ri(0, 4)] }; },
    move: function (b, dt, k) { return b.t * k < 1.7; },
    draw: function (c, b, now) { var w = Math.sin(now / 20) * 3 * Math.min(1, b.t * 2); dot(c, b.x + w, b.y, 22, b.col); dot(c, b.x + w, b.y, 16, "#fff"); c.strokeStyle = "#222"; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x + w, b.y); c.lineTo(b.x + w, b.y - 10); c.moveTo(b.x + w, b.y); c.lineTo(b.x + w + 7, b.y + 3); c.stroke(); dot(c, b.x - 16 + w, b.y - 20, 8, b.col); dot(c, b.x + 16 + w, b.y - 20, 8, b.col); },
    bg: function (c) { var y = this.H - this.pb - 100; fillR(c, this.cx - 90, y, 140, 60, 16, "#f4f4f8"); fillR(c, this.cx - 80, y - 10, 50, 26, 12, "#ff9fd0"); dot(c, this.cx - 50, y - 6, 14, "#ffcc99"); c.strokeStyle = "#222"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.cx - 56, y - 8); c.lineTo(this.cx - 50, y - 8); c.moveTo(this.cx - 46, y - 8); c.lineTo(this.cx - 40, y - 8); c.stroke(); }
  }), "sky");

  /* 189. Caramelos: arrastrá la bolsa para juntar caramelos, esquivá las piedras */
  regD("caramelos", "Caramelos", "Arrastrá la bolsa para juntar caramelos. Esquivá las piedras.", "#ff5fa2", n2Drag("Caramelos", { every: [0.4, 0.75], hw: 42, py: 110,
    spawn: function () { return { x: rnd(40, this.W - 100), y: this.pt, v: rnd(160, 220), bad: Math.random() < 0.3, col: ["#ff5fa2", "#ffd23f", "#3ddc84", "#4dc3ff"][ri(0, 4)] }; },
    move: function (b, dt, k) { b.y += b.v * k * dt; },
    draw: function (c, b) { if (b.bad) rockN(c, b.x, b.y, 18); else { dot(c, b.x, b.y, 12, b.col); c.fillStyle = b.col; c.beginPath(); c.moveTo(b.x - 10, b.y); c.lineTo(b.x - 22, b.y - 8); c.lineTo(b.x - 22, b.y + 8); c.fill(); c.beginPath(); c.moveTo(b.x + 10, b.y); c.lineTo(b.x + 22, b.y - 8); c.lineTo(b.x + 22, b.y + 8); c.fill(); } },
    me: function (c, x, y) { c.fillStyle = "#c8a46a"; c.beginPath(); c.moveTo(x - 36, y - 14); c.lineTo(x + 36, y - 14); c.lineTo(x + 30, y + 34); c.lineTo(x - 30, y + 34); c.fill(); c.fillStyle = "#8a6a3a"; c.fillRect(x - 36, y - 18, 72, 8); }
  }), "circus");

  /* 190. Trineo: arrastrá el trineo para juntar regalos, esquivá los árboles */
  regD("trineo", "Trineo", "Arrastrá el trineo para juntar regalos. Esquivá los árboles.", "#ff4d6d", n2Drag("Trineo", { every: [0.45, 0.8], hw: 40, py: 140,
    spawn: function (k) { return { x: rnd(40, this.W - 100), y: this.pt - 30, v: 200, bad: Math.random() < 0.4, col: ["#ff4d6d", "#3ddc84", "#4dc3ff"][ri(0, 3)] }; },
    move: function (b, dt, k) { b.y += b.v * k * dt; },
    draw: function (c, b) { if (b.bad) tree(c, b.x, b.y, 0.8); else { fillR(c, b.x - 14, b.y - 14, 28, 28, 4, b.col); c.fillStyle = "#ffd23f"; c.fillRect(b.x - 2, b.y - 14, 4, 28); c.fillRect(b.x - 14, b.y - 2, 28, 4); } },
    me: function (c, x, y) { fillR(c, x - 26, y - 10, 52, 30, 8, "#ff4d6d"); c.strokeStyle = "#ffd23f"; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 30, y + 26); c.lineTo(x + 30, y + 26); c.quadraticCurveTo(x + 40, y + 26, x + 38, y + 14); c.stroke(); kid(c, x, y - 20, "#4dc3ff", 11); }
  }), "snow");
