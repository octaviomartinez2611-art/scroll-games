  /* ---------- 100 juegos más, tanda 9 (primera mitad): tocá lo que aparece ---------- */

  /* 161. Platillos: tocá los platillos voladores antes de que aterricen */
  regD("platillos", "Platillos", "Tocá los platillos voladores antes de que aterricen.", "#7ee8a8", n2Tap("Platillos", { col: "#7ee8a8", every: [0.6, 1.1],
    spawn: function () { return { x: rnd(60, this.W - 120), y: this.pt + 20, v: rnd(60, 90), r: 28, d: Math.random() < 0.5 ? 1 : -1 }; },
    move: function (b, dt, k) { b.y += b.v * k * dt; b.x += b.d * 120 * dt; if (b.x < 50) b.d = 1; if (b.x > this.W - 110) b.d = -1; return b.y < this.H - this.pb - 80; },
    draw: function (c, b, now) { c.fillStyle = "#c9ccd6"; c.beginPath(); c.ellipse(b.x, b.y, 30, 10, 0, 0, TAU); c.fill(); c.fillStyle = "#7ee8a8"; c.beginPath(); c.arc(b.x, b.y - 4, 14, PI, TAU); c.fill(); for (var i = 0; i < 3; i++) dot(c, b.x - 16 + i * 16, b.y + 2, 3, Math.floor(now / 120 + i) % 2 ? "#ffd23f" : "#ff4d6d"); },
    bg: function (c) { c.fillStyle = "#3ddc84"; c.fillRect(0, this.H - this.pb - 60, this.W, 80); }
  }), "space");

  /* 162. Huevitos: tocá los huevitos de pascua mientras se asoman en el pasto */
  regD("huevitos", "Huevitos", "Tocá los huevitos que se asoman en el pasto antes de que se escondan.", "#ffd23f", n2Tap("Huevitos", { col: "#ffd23f", every: [0.45, 0.85],
    spawn: function () { return { x: rnd(50, this.W - 110), y: rnd(this.pt + 120, this.H - this.pb - 80), r: 22, col: ["#ff5fa2", "#4dc3ff", "#ffd23f", "#3ddc84", "#c77dff"][ri(0, 5)] }; },
    move: function (b, dt, k) { b.up = Math.min(1, Math.sin(Math.min(1, b.t * k / 1.4) * PI) * 2); return b.t * k < 1.4; },
    draw: function (c, b) { var h = b.up * 30; c.save(); c.beginPath(); c.rect(b.x - 30, b.y - 50, 60, 52); c.clip(); c.fillStyle = b.col; c.beginPath(); c.ellipse(b.x, b.y + 22 - h, 16, 21, 0, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,0.6)"; c.fillRect(b.x - 16, b.y + 16 - h, 32, 5); c.restore(); c.fillStyle = "#2fb36b"; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(b.x + i * 10 - 5, b.y + 4); c.lineTo(b.x + i * 10, b.y - 12); c.lineTo(b.x + i * 10 + 5, b.y + 4); c.fill(); } }
  }), "garden");

  /* 163. Gusanos: tocá los gusanos que salen de las manzanas */
  regD("gusanos", "Gusanos", "Tocá los gusanitos que se asoman de las manzanas.", "#ff5fa2", n2Tap("Gusanos", { col: "#ff5fa2", every: [0.45, 0.85],
    init: function () { this.ap = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) this.ap.push([70 + i * (this.W - 200) / 2, this.pt + 190 + j * 150]); },
    spawn: function () { var free = this.ap.filter(function (p) { return !this.ob.some(function (o) { return o.ax === p[0] && o.ay === p[1]; }); }, this), p = free.length ? free[ri(0, free.length)] : this.ap[0]; return { ax: p[0], ay: p[1], x: p[0] + 14, y: p[1] - 20, r: 22 }; },
    move: function (b, dt, k) { b.up = Math.min(1, Math.sin(Math.min(1, b.t * k / 1.3) * PI) * 1.6); return b.t * k < 1.3; },
    draw: function (c, b, now) { var h = b.up * 26, w = Math.sin(now / 80) * 4; for (var i = 0; i < 3; i++) dot(c, b.ax + 14 + w * (i / 3), b.ay - 4 - h * (i + 1) / 3, 7, "#ff8fa3"); dot(c, b.ax + 14 + w, b.ay - 6 - h, 9, "#ff5fa2"); dot(c, b.ax + 11 + w, b.ay - 9 - h, 2, "#222"); dot(c, b.ax + 17 + w, b.ay - 9 - h, 2, "#222"); },
    bg: function (c) { for (var i = 0; i < this.ap.length; i++) { var p = this.ap[i]; spFruit(c, p[0], p[1], 34, "#ff4d6d"); dot(c, p[0] + 14, p[1] - 6, 6, "#7a2030"); } }
  }), "farm");

  /* 164. Misiles: tocá los misiles antes de que lleguen a la base */
  regD("misiles", "Misiles", "Tocá los misiles antes de que lleguen a la base.", "#ff4d6d", n2Tap("Misiles", { col: "#ff9f1c", every: [0.6, 1.1],
    init: function () { this.bx = this.cx - 20; this.by = this.H - this.pb - 70; },
    spawn: function () { var x = rnd(20, this.W - 80); return { x: x, y: this.pt, sx: x, r: 18, v: rnd(90, 130) }; },
    move: function (b, dt, k) { var dx = this.bx - b.x, dy = this.by - b.y, d = Math.hypot(dx, dy); b.a = Math.atan2(dy, dx); b.x += dx / d * b.v * k * dt; b.y += dy / d * b.v * k * dt; return d > 40; },
    draw: function (c, b) { c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 3; c.beginPath(); c.moveTo(b.sx, this.pt); c.lineTo(b.x, b.y); c.stroke(); c.save(); c.translate(b.x, b.y); c.rotate(b.a); fillR(c, -16, -5, 30, 10, 5, "#c9ccd6"); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(14, -5); c.lineTo(22, 0); c.lineTo(14, 5); c.fill(); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(-16, -4); c.lineTo(-26, 0); c.lineTo(-16, 4); c.fill(); c.restore(); },
    bg: function (c) { var x = this.bx, y = this.by; c.fillStyle = "#5a5f6e"; c.fillRect(0, y + 20, this.W, 80); c.fillStyle = "#4dc3ff"; c.beginPath(); c.arc(x, y + 20, 40, PI, TAU); c.fill(); dot(c, x, y, 10, "#ffd23f"); }
  }), "storm");

  /* 165. Ventanas: tocá las pelotas antes de que rompan una ventana */
  regD("ventanas", "Ventanas", "Tocá las pelotas antes de que rompan una ventana.", "#ff9f1c", n2Tap("Ventanas", { col: "#ff9f1c", every: [0.6, 1.1],
    init: function () { this.wy = this.pt + 120; },
    spawn: function () { return { x: rnd(60, this.W - 120), y: this.H - this.pb - 40, vx: rnd(-80, 80), vy: -rnd(380, 460), r: 18 }; },
    move: function (b, dt, k) { b.vy += 120 * dt; b.x += b.vx * dt; b.y += b.vy * k * dt; if (b.x < 30 || b.x > this.W - 90) b.vx = -b.vx; return b.y > this.wy + 60; },
    lost: function (b) { this.burst(b.x, this.wy + 30, "#bfe9f2", 10); },
    draw: function (c, b) { dot(c, b.x, b.y, 16, "#ff9f1c"); c.strokeStyle = "#7a3a12"; c.lineWidth = 2; c.beginPath(); c.moveTo(b.x - 16, b.y); c.lineTo(b.x + 16, b.y); c.moveTo(b.x, b.y - 16); c.lineTo(b.x, b.y + 16); c.stroke(); },
    bg: function (c) { fillR(c, 0, this.pt + 40, this.W, 140, 0, "#c8673d"); for (var i = 0; i < 4; i++) fillR(c, 20 + i * (this.W - 100) / 3 - 2, this.wy - 50, 64, 80, 4, "#bfe9f2"); c.fillStyle = "#2fb36b"; c.fillRect(0, this.H - this.pb - 40, this.W, 60); }
  }), "city");

  /* 166. Chispas: tocá las chispas antes de que lleguen a la carpa */
  regD("chispas", "Chispas", "Tocá las chispas de la fogata antes de que lleguen a la carpa.", "#ffd23f", n2Tap("Chispas", { col: "#ffd23f", every: [0.4, 0.8],
    init: function () { this.fx = this.cx - 20; this.fy = this.H - this.pb - 80; this.tx = this.W - 130; },
    spawn: function () { return { x: this.fx, y: this.fy - 40, vx: rnd(30, 90), vy: -rnd(80, 140), r: 14, ph: rnd(0, TAU) }; },
    move: function (b, dt, k) { b.x += (b.vx + Math.sin(b.t * 6 + b.ph) * 50) * k * dt; b.y += b.vy * k * dt; return !(b.x > this.tx - 40 && b.y > this.fy - 140) && b.y > this.pt; },
    draw: function (c, b) { dot(c, b.x, b.y, 9, "rgba(255,159,28,0.5)"); dot(c, b.x, b.y, 5, "#ffd23f"); },
    bg: function (c) { var x = this.fx, y = this.fy; c.fillStyle = "#7a4a22"; c.fillRect(x - 40, y + 4, 80, 12); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(x - 26, y + 4); c.quadraticCurveTo(x, y - 70, x + 26, y + 4); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(x - 12, y + 4); c.quadraticCurveTo(x, y - 36, x + 12, y + 4); c.fill(); var tx = this.tx; c.fillStyle = "#3ddc84"; c.beginPath(); c.moveTo(tx - 50, y + 16); c.lineTo(tx + 10, y - 100); c.lineTo(tx + 70, y + 16); c.fill(); c.fillStyle = "#2fb36b"; c.beginPath(); c.moveTo(tx - 6, y + 16); c.lineTo(tx + 10, y - 30); c.lineTo(tx + 26, y + 16); c.fill(); }
  }), "forest");

  /* 167. Lava: tocá las burbujas de lava antes de que salpiquen */
  regD("lava", "Lava", "Tocá las burbujas de lava antes de que exploten.", "#ff4d6d", n2Tap("Lava", { col: "#ff9f1c", every: [0.45, 0.85],
    init: function () { this.ly = this.cy - 40; },
    spawn: function () { return { x: rnd(50, this.W - 110), y: rnd(this.ly + 40, this.H - this.pb - 60), r: 26 }; },
    move: function (b, dt, k) { return b.t * k < 1.6; },
    lost: function (b) { this.burst(b.x, b.y, "#ff4d6d", 8); },
    draw: function (c, b) { var s = 8 + Math.min(1, b.t / 1.5) * 22; dot(c, b.x, b.y, s, "#ff9f1c"); dot(c, b.x - s * 0.3, b.y - s * 0.3, s * 0.3, "#ffd23f"); },
    bg: function (c, now) { c.fillStyle = "#ff4d6d"; c.fillRect(0, this.ly, this.W, this.H); c.fillStyle = "#c83a55"; for (var i = 0; i < 8; i++) c.fillRect((i * 67 + now / 20) % this.W, this.ly + 30 + (i * 53) % 400, 40, 6); }
  }), "volcano");

  /* 168. Piñas: tocá las piñas de pino antes de que le caigan al oso */
  regD("pinas", "Piñas", "Tocá las piñas antes de que le caigan al oso que duerme.", "#8a5a33", n2Tap("Pinas", { col: "#c89a6a", every: [0.5, 0.95],
    init: function () { this.oy = this.H - this.pb - 90; },
    spawn: function () { return { x: rnd(60, this.W - 120), y: this.pt + 140, v: 0, r: 18, sh: 0.4 }; },
    move: function (b, dt, k) { if (b.sh > 0) { b.sh -= dt * k; return true; } b.v += 600 * k * dt; b.y += b.v * dt; return b.y < this.oy - 40; },
    draw: function (c, b, now) { var w = b.sh > 0 ? Math.sin(now / 25) * 3 : 0; c.fillStyle = "#8a5a33"; c.beginPath(); c.ellipse(b.x + w, b.y, 12, 18, 0, 0, TAU); c.fill(); c.strokeStyle = "#5a3418"; c.lineWidth = 2; for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(b.x - 11 + w, b.y + i * 7); c.lineTo(b.x + 11 + w, b.y + i * 7 + 4); c.stroke(); } },
    bg: function (c) { c.fillStyle = "#2fb36b"; c.beginPath(); c.moveTo(0, this.pt + 160); c.lineTo(this.W / 2, this.pt + 40); c.lineTo(this.W, this.pt + 160); c.fill(); var x = this.cx - 20, y = this.oy; fillR(c, x - 80, y - 30, 160, 70, 34, "#8a5a33"); dot(c, x + 70, y - 20, 34, "#8a5a33"); dot(c, x + 54, y - 50, 12, "#8a5a33"); dot(c, x + 90, y - 50, 12, "#8a5a33"); c.strokeStyle = "#222"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 62, y - 22); c.lineTo(x + 72, y - 22); c.moveTo(x + 82, y - 22); c.lineTo(x + 92, y - 22); c.stroke(); dot(c, x + 92, y - 6, 6, "#3a2418"); }
  }), "forest");

  /* 169. Barcos piratas: tocá los barcos antes de que lleguen a la isla */
  regD("barcos", "Barcos piratas", "Tocá los barcos piratas antes de que lleguen a la isla.", "#c8873d", n2Tap("Barcos", { col: "#c8873d", every: [0.8, 1.3],
    init: function () { this.ix = this.cx - 20; this.iy = this.cy + 30; },
    spawn: function () { var a = rnd(0, TAU); return { x: this.ix + Math.cos(a) * 280, y: this.iy + Math.sin(a) * 320, r: 30, v: rnd(40, 60) }; },
    move: function (b, dt, k) { var dx = this.ix - b.x, dy = this.iy - b.y, d = Math.hypot(dx, dy); b.d = dx > 0 ? 1 : -1; b.x += dx / d * b.v * k * dt; b.y += dy / d * b.v * k * dt; return d > 80; },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.scale(b.d || 1, 1); c.fillStyle = "#8a5a33"; c.beginPath(); c.moveTo(-30, 0); c.lineTo(30, 0); c.lineTo(22, 14); c.lineTo(-22, 14); c.fill(); c.fillStyle = "#e6e8ee"; c.fillRect(-2, -40, 4, 40); c.fillStyle = "#2a2a33"; c.beginPath(); c.moveTo(2, -38); c.lineTo(26, -20); c.lineTo(2, -6); c.fill(); dot(c, 12, -22, 3, "#fff"); c.restore(); },
    bg: function (c) { var x = this.ix, y = this.iy; c.fillStyle = "#e8c98a"; c.beginPath(); c.ellipse(x, y, 70, 40, 0, 0, TAU); c.fill(); c.fillStyle = "#7a4a22"; c.fillRect(x - 4, y - 70, 8, 60); c.fillStyle = "#3ddc84"; for (var i = 0; i < 4; i++) { c.save(); c.translate(x, y - 70); c.rotate(i * 1.2 - 1.8); c.beginPath(); c.ellipse(24, 0, 26, 7, 0, 0, TAU); c.fill(); c.restore(); } }
  }), "sea");

  /* 170. Corchos: tocá los corchos que saltan de las botellas */
  regD("corchos", "Corchos", "Tocá los corchos mientras vuelan.", "#c89a6a", n2Tap("Corchos", { col: "#c89a6a", every: [0.5, 0.9],
    init: function () { this.bs = []; for (var i = 0; i < 5; i++) this.bs.push(40 + i * (this.W - 140) / 4); this.gy = this.H - this.pb - 60; },
    spawn: function () { var x = this.bs[ri(0, 5)]; return { x: x, y: this.gy - 110, vx: rnd(-90, 90), vy: -rnd(520, 640), r: 16, rot: 0 }; },
    move: function (b, dt, k) { b.vy += 800 * k * dt; b.x += b.vx * dt; b.y += b.vy * dt * Math.sqrt(k); b.rot += dt * 10; return !(b.vy > 0 && b.y > this.gy - 20); },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.rotate(b.rot); fillR(c, -8, -12, 16, 24, 5, "#c89a6a"); c.restore(); },
    bg: function (c) { c.fillStyle = "#c8873d"; c.fillRect(0, this.gy, this.W, 80); for (var i = 0; i < this.bs.length; i++) { var x = this.bs[i]; fillR(c, x - 18, this.gy - 80, 36, 80, 10, "#2fb36b"); c.fillStyle = "#2fb36b"; c.fillRect(x - 7, this.gy - 112, 14, 36); fillR(c, x - 16, this.gy - 60, 32, 26, 4, "#ffd23f"); } }
  }), "table");
