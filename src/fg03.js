  /* ---------- 150 juegos nuevos, tanda C ---------- */
  function nightCity(c, W, H, gy, seed) { c.fillStyle = "#1b1530"; c.fillRect(0, 0, W, H); c.fillStyle = "#fff"; for (var i = 0; i < 30; i++) c.fillRect((i * 97) % W, (i * 53) % (gy * 0.6), 2, 2); dot(c, W * 0.75, H * 0.14, 26, "#fff6c9"); var x = 0, k = 0; while (x < W) { var w = 40 + ((k * 37 + (seed || 0)) % 40), h = 80 + ((k * 61) % 140); c.fillStyle = k % 2 ? "#2d2650" : "#3a3166"; c.fillRect(x, gy - h, w, h + 2); c.fillStyle = "#ffd96a"; for (var yy = gy - h + 10; yy < gy - 10; yy += 18) for (var xx = x + 6; xx < x + w - 8; xx += 12) if (((xx * 7 + yy * 3 + k) % 5) < 2) c.fillRect(xx, yy, 6, 8); x += w + 2; k++; } }

  /* C1. Defensa aérea: tocá el cielo para hacer explotar los misiles antes de que caigan en la ciudad */
  RG("antiaerea", "Defensa aérea", "Tocá el cielo para hacer explotar los misiles antes de que lleguen a la ciudad.", "#ff4d6d", G("Antiaerea", { jz: true, real: true,
    init: function () { this.gy = this.H - this.pb - 60; this.ms = []; this.ex = []; this.sp = 1; },
    act: function (x, y) { if (y > this.gy - 20) return; this.ex.push({ x: x, y: y, t: 0 }); syn("thud", 0.4, 0.7); smp("boom", 0.4, 0.9 + Math.random() * 0.2); },
    step: function (dt) {
      var k = 1 + Math.min(1.4, this.t * 0.014), i, j; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.8, 1.4) / k; var x0 = rnd(20, this.W - 80), x1 = rnd(30, this.W - 90), v = rnd(70, 100) * k, d = Math.hypot(x1 - x0, this.gy - this.pt); this.ms.push({ x: x0, y: this.pt, vx: (x1 - x0) / d * v, vy: (this.gy - this.pt) / d * v, k: ["sx_mis001", "sx_mis004", "sx_mis010", "sx_mis019"][Math.floor(Math.random() * 4)] }); }
      for (i = this.ex.length - 1; i >= 0; i--) { var e = this.ex[i]; e.t += dt; var r = e.t < 0.25 ? e.t / 0.25 * 52 : 52 * (1 - (e.t - 0.25) / 0.5); for (j = this.ms.length - 1; j >= 0; j--) { var m = this.ms[j]; if (Math.hypot(m.x - e.x, m.y - e.y) < r + 10) { this.ms.splice(j, 1); this.ex.push({ x: m.x, y: m.y, t: 0.05, ch: 1 }); syn("crack", 0.3, 1.2); this.good(1, m.x, m.y - 20, false); } } if (e.t > 0.75) this.ex.splice(i, 1); }
      for (i = this.ms.length - 1; i >= 0; i--) { var q = this.ms[i]; q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > this.gy - 10) { this.ms.splice(i, 1); this.ex.push({ x: q.x, y: this.gy - 10, t: 0, bad: 1 }); syn("rumble", 0.6); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; nightCity(c, W, H, this.gy, 3); c.fillStyle = "#2b2d33"; c.fillRect(0, this.gy, W, H);
      for (i = 0; i < this.ms.length; i++) { var m = this.ms[i]; c.strokeStyle = "rgba(255,255,255,0.25)"; c.lineWidth = 2; c.beginPath(); c.moveTo(m.x - m.vx * 0.6, m.y - m.vy * 0.6); c.lineTo(m.x, m.y); c.stroke(); art(c, m.k, m.x, m.y, 18, null, Math.atan2(m.vy, m.vx) - Math.PI / 2 + Math.PI); }
      for (i = 0; i < this.ex.length; i++) { var e = this.ex[i], r = e.t < 0.25 ? e.t / 0.25 * 52 : 52 * (1 - (e.t - 0.25) / 0.5); c.globalAlpha = 0.85; dot(c, e.x, e.y, Math.max(0, r), e.bad ? "#ff4d6d" : "#ffd23f"); dot(c, e.x, e.y, Math.max(0, r * 0.6), "#fff3c4"); c.globalAlpha = 1; }
      var w = this.ms[0]; if (w) this.ghost(w.x + w.vx * 0.8, w.y + w.vy * 0.8 + 40, now);
    }
  }), "city", ["Tocá el cielo", "Hacé explotar los misiles", "Perdés si llegan a la ciudad"]);

  /* C2. Curling: la piedra se desliza; mantené para barrer y que llegue al centro */
  RG("curling", "Curling", "La piedra se desliza sola y frena: mantené apretado para barrer y que llegue al centro del blanco.", "#4dc3ff", G("Curling", { jz: true, real: true, noRamp: true, ctl: "hold",
    init: function () { this.tx7 = this.cx - 25; this.ty7 = this.pt + 170; this.shot(); this.lp = synLoop("wind"); },
    shot: function () { this.sy = this.H - this.pb - 60; this.sx = this.tx7 + rnd(-30, 30); this.v = rnd(250, 330); this.st9 = "go"; this.tm = 0; this.rot = 0; syn("whoosh", 0.3, 0.6); },
    step: function (dt) {
      this.tm += dt; if (this.st9 === "go") { var fr = this.holding ? 18 : 95; this.v = Math.max(0, this.v - fr * dt); this.sy -= this.v * dt; this.rot += dt * 0.8; if (this.holding) this.lp.set(0.12, 2.2); if (this.v <= 0 || this.sy < this.pt + 20) { this.st9 = "end"; this.tm = 0; var d = Math.hypot(this.sx - this.tx7, this.sy - this.ty7); if (d < 18) { syn("cheer", 0.35); this.good(3, this.sx, this.sy - 40, true); } else if (d < 45) { smp("confirm", 0.35); this.good(2, this.sx, this.sy - 40, false); } else if (d < 75) { smp("select", 0.35); this.good(1, this.sx, this.sy - 40, false); } else { smp("error", 0.4); this.hurt(); } } }
      else if (this.tm > 1) this.shot();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#eef8ff"; c.fillRect(0, 0, W, H); c.fillStyle = "#d6ecf7"; for (var i = 0; i < 6; i++) c.fillRect(0, (i * 140 + 20) % H, W, 2);
      c.fillStyle = "#3a3a46"; c.fillRect(14, 0, 6, H); c.fillRect(W - 80, 0, 6, H);
      var x = this.tx7, y = this.ty7; dot(c, x, y, 75, "#4a90d9"); dot(c, x, y, 58, "#ffffff"); dot(c, x, y, 45, "#ff4d6d"); dot(c, x, y, 28, "#ffffff"); dot(c, x, y, 12, "#4a90d9"); c.fillStyle = "#c1d9e8"; c.fillRect(0, y - 1, W - 80, 2);
      if (this.holding && this.st9 === "go") { c.fillStyle = "rgba(255,255,255,0.8)"; for (var q = 0; q < 6; q++) c.fillRect(this.sx - 30 + Math.sin(now / 40 + q) * 20, this.sy - 50 - q * 6, 12, 3); art(c, "tn_f_hold", this.sx + 40, this.sy - 40, 60); c.strokeStyle = "#8a5a33"; c.lineWidth = 4; c.beginPath(); c.moveTo(this.sx + 34, this.sy - 50); c.lineTo(this.sx + Math.sin(now / 40) * 18, this.sy - 44); c.stroke(); }
      c.fillStyle = "rgba(0,0,0,0.15)"; c.beginPath(); c.ellipse(this.sx + 3, this.sy + 5, 22, 22, 0, 0, TAU); c.fill(); dot(c, this.sx, this.sy, 22, "#7a838d"); dot(c, this.sx, this.sy, 16, "#9aa3ad"); c.save(); c.translate(this.sx, this.sy); c.rotate(this.rot); c.fillStyle = "#ff4d6d"; c.fillRect(-4, -12, 8, 18); c.fillRect(-4, -12, 16, 6); c.restore();
      if (this.st9 === "go") this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "snow", ["Mantené para barrer", "Que llegue al centro", "Perdés si queda lejos"]);

  /* C3. Pool: tocá hacia dónde tirar la bola blanca; embocá las demás */
  RG("pool", "Pool", "Tocá hacia dónde querés tirar la bola blanca y embocá las de colores en los agujeros.", "#3ddc84", G("Pool", { jz: true, real: true, noRamp: true,
    init: function () { var M = Matter; this.l = 18; this.r = this.W - 78; this.t2 = this.pt + 70; this.b = this.H - this.pb - 50; this.rack(); },
    rack: function () { var M = Matter, e = this.eng = M.Engine.create(); e.gravity.y = 0; var l = this.l, r = this.r, t = this.t2, b = this.b, o = { isStatic: true, restitution: 0.9 }; M.Composite.add(e.world, [M.Bodies.rectangle((l + r) / 2, t - 10, r - l, 20, o), M.Bodies.rectangle((l + r) / 2, b + 10, r - l, 20, o), M.Bodies.rectangle(l - 10, (t + b) / 2, 20, b - t, o), M.Bodies.rectangle(r + 10, (t + b) / 2, 20, b - t, o)]);
      var bo = { restitution: 0.92, frictionAir: 0.018, friction: 0.01 }; this.cue = M.Bodies.circle((l + r) / 2, b - 90, 12, bo); this.bs = [this.cue]; var C = ["#ffd23f", "#4a90d9", "#ff4d6d", "#c77dff", "#ff9f1c", "#3ddc84"], n = 0; for (var row = 0; row < 3; row++) for (var q = 0; q <= row; q++) { var bb = M.Bodies.circle((l + r) / 2 + (q - row / 2) * 26, t + 110 - row * 23, 12, bo); bb.col = C[n++ % 6]; this.bs.push(bb); }
      M.Composite.add(e.world, this.bs); this.pk = [[l, t], [r, t], [l, (t + b) / 2], [r, (t + b) / 2], [l, b], [r, b]]; this.shots = 4; this.wait = 0; },
    act: function (x, y) { if (this.wait > 0 || this.moving()) return; var M = Matter, p = this.cue.position, d = Math.hypot(x - p.x, y - p.y) || 1; M.Body.setVelocity(this.cue, { x: (x - p.x) / d * 17, y: (y - p.y) / d * 17 }); this.shots--; this.wait = 0.4; smp("wood", 0.5, 1.6); },
    moving: function () { for (var i = 0; i < this.bs.length; i++) if (this.bs[i].speed > 0.15) return true; return false; },
    step: function (dt) {
      var M = Matter, i, j; var n = Math.max(1, Math.round(dt * 60)); for (var q = 0; q < n; q++) M.Engine.update(this.eng, 1000 / 60); if (this.wait > 0) this.wait -= dt;
      for (i = 0; i < this.bs.length; i++) { var b = this.bs[i]; if (b.speed > 3 && !b.snd) { b.snd = 1; } else if (b.speed < 1) b.snd = 0; }
      for (i = this.bs.length - 1; i >= 0; i--) { var bb = this.bs[i], p = bb.position; for (j = 0; j < 6; j++) if (Math.hypot(p.x - this.pk[j][0], p.y - this.pk[j][1]) < 20) { M.Composite.remove(this.eng.world, bb); this.bs.splice(i, 1); syn("thud", 0.5, 0.9); if (bb === this.cue) { smp("error", 0.4); this.hurt(); if (this.state !== "play") return; this.cue = M.Bodies.circle((this.l + this.r) / 2, this.b - 90, 12, { restitution: 0.92, frictionAir: 0.018 }); this.bs.push(this.cue); M.Composite.add(this.eng.world, this.cue); } else { smp("tin", 0.3, 1.4); this.good(1, p.x, p.y - 20, false); } break; } }
      if (this.bs.length === 1) { syn("cheer", 0.35); this.add(3); this.rack(); return; }
      if (this.shots <= 0 && !this.moving() && this.wait <= 0) { smp("error", 0.4); this.hurt(); if (this.state !== "play") return; this.rack(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "sg_bg_wood", 0, 0, W, H, 128); c.fillStyle = "#6b3a1d"; c.fillRect(this.l - 16, this.t2 - 16, this.r - this.l + 32, this.b - this.t2 + 32); c.fillStyle = "#1f8a4d"; c.fillRect(this.l, this.t2, this.r - this.l, this.b - this.t2);
      for (i = 0; i < 6; i++) dot(c, this.pk[i][0], this.pk[i][1], 16, "#111");
      for (i = 0; i < this.bs.length; i++) { var b = this.bs[i], p = b.position; c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.arc(p.x + 3, p.y + 3, 12, 0, TAU); c.fill(); dot(c, p.x, p.y, 12, b === this.cue ? "#ffffff" : b.col); dot(c, p.x - 4, p.y - 4, 4, "rgba(255,255,255,0.6)"); }
      for (i = 0; i < this.shots; i++) dot(c, this.l + 10 + i * 22, this.b + 40, 7, "#ffffff");
      if (!this.moving() && this.wait <= 0) { var cp = this.cue.position; this.ghost(cp.x, cp.y - 120, now); }
    }
  }), "table", ["Tocá hacia dónde tirar", "Embocá las bolas de color", "Perdés si metés la blanca"]);

  /* C4. Penales: el arquero se mueve; tocá en el arco donde no está */
  RG("penales", "Penales", "El arquero se mueve: tocá en el arco donde no está para hacer el gol.", "#3ddc84", G("Penales", { jz: true, real: true,
    init: function () { this.gx = 22; this.gw = this.W - 104; this.gt = this.pt + 150; this.gb = this.pt + 330; this.kx = this.gx + this.gw / 2; this.kd = 1; this.ball = null; this.wait = 0; },
    act: function (x, y) { if (this.ball || this.wait > 0) return; var tx = clamp(x, this.gx - 20, this.gx + this.gw + 20), ty = clamp(y, this.gt - 20, this.gb); this.ball = { t: 0, x0: this.cx - 25, y0: this.H - this.pb - 90, tx: tx, ty: ty }; syn("thud", 0.6, 1.1); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.014); this.kx += this.kd * 160 * k * dt; if (this.kx > this.gx + this.gw - 40) this.kd = -1; if (this.kx < this.gx + 40) this.kd = 1; if (this.wait > 0) this.wait -= dt;
      if (this.ball) { var b = this.ball; b.t += dt * 2.6; if (b.t >= 1) { var out = b.tx < this.gx || b.tx > this.gx + this.gw || b.ty < this.gt; if (!out && Math.abs(b.tx - this.kx) < 50) { syn("thud", 0.5, 0.7); smp("error", 0.4); this.hurt(); } else if (out) { syn("whoosh", 0.4, 0.7); this.hurt(); } else { syn("cheer", 0.4); this.good(1, b.tx, b.ty - 30, Math.abs(b.tx - this.kx) > 120); this.burst(b.tx, b.ty, "#ffffff", 10); } this.ball = null; this.wait = 0.5; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#2d2650"; c.fillRect(0, 0, W, this.gt + 40); for (var i = 0; i < 40; i++) { c.fillStyle = ["#ff4d6d", "#ffd23f", "#4dc3ff", "#ffffff"][i % 4]; dot(c, (i * 37) % W, this.pt + 20 + (i * 23) % 90, 6, c.fillStyle); }
      c.fillStyle = "#4cbf5a"; c.fillRect(0, this.gt + 40, W, H); c.fillStyle = "#3fae4d"; for (var y = this.gt + 40; y < H; y += 50) c.fillRect(0, y, W, 25);
      c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 1.5; for (var x = this.gx; x <= this.gx + this.gw; x += 16) { c.beginPath(); c.moveTo(x, this.gt); c.lineTo(x, this.gb); c.stroke(); } for (var y2 = this.gt; y2 <= this.gb; y2 += 16) { c.beginPath(); c.moveTo(this.gx, y2); c.lineTo(this.gx + this.gw, y2); c.stroke(); }
      c.fillStyle = "#fff"; c.fillRect(this.gx - 8, this.gt - 8, this.gw + 16, 9); c.fillRect(this.gx - 8, this.gt - 8, 9, this.gb - this.gt + 8); c.fillRect(this.gx + this.gw - 1, this.gt - 8, 9, this.gb - this.gt + 8); c.fillRect(0, this.gb, W, 3);
      art(c, "pr_alien_front", this.kx, this.gb - 50, 80); glove(c, this.kx - 40, this.gb - 76, -1); glove(c, this.kx + 40, this.gb - 76, 1);
      var bx, by, br; if (this.ball) { var b = this.ball, e = b.t; bx = b.x0 + (b.tx - b.x0) * e; by = b.y0 + (b.ty - b.y0) * e - Math.sin(e * Math.PI) * 40; br = 22 - e * 10; } else { bx = this.cx - 25; by = H - this.pb - 90; br = 22; dot(c, bx, by + 18, 30, "rgba(255,255,255,0.3)"); }
      soccerBall(c, bx, by, br, this.ball ? this.ball.t * 12 : 0);
      if (!this.ball) this.ghost(this.kx < W / 2 ? this.gx + this.gw - 50 : this.gx + 50, this.gt + 100, now);
    }
  }), "court", ["Tocá en el arco", "Donde no está el arquero", "Perdés si ataja o va afuera"]);

  /* C5. Boxeo: el rival amaga; tocá del otro lado para esquivar la piña */
  RG("boxeo", "Boxeo", "El rival tira piñas: tocá del lado contrario para esquivarlas. Cada una que esquivás suma.", "#ff4d6d", G("Boxeo", { jz: true, real: true,
    init: function () { this.dodge = 0; this.dt3 = 0; this.ph = "idle"; this.tm = 0; this.next = 1; this.side = 1; },
    act: function (x) { this.dodge = x < this.W / 2 - 25 ? -1 : 1; this.dt3 = 0.45; syn("whoosh", 0.3, 1.3); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.014); this.tm += dt; if (this.dt3 > 0) { this.dt3 -= dt; if (this.dt3 <= 0) this.dodge = 0; }
      if (this.ph === "idle") { if (this.tm > this.next) { this.ph = "wind"; this.tm = 0; this.side = Math.random() < 0.5 ? -1 : 1; this.wt = Math.max(0.35, 0.8 / k); } }
      else if (this.ph === "wind") { if (this.tm > this.wt) { this.ph = "hit"; this.tm = 0; if (this.dodge === -this.side) { syn("whoosh", 0.4, 0.8); syn("crowd", 0.15); this.add(1); } else { smp("punch", 0.8, 0.8); syn("thud", 0.6); this.hurt(); } } }
      else if (this.ph === "hit") { if (this.tm > 0.3) { this.ph = "idle"; this.tm = 0; this.next = rnd(0.4, 1.0) / k; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#2b1d3a"; c.fillRect(0, 0, W, H); for (var i = 0; i < 30; i++) dot(c, (i * 41) % W, this.pt + 40 + (i * 19) % 120, 8, "#3d2c52");
      c.fillStyle = "#4a90d9"; c.fillRect(0, H * 0.58, W, H); c.fillStyle = "#ff4d6d"; for (i = 0; i < 3; i++) c.fillRect(0, H * 0.3 + i * 28, W, 5);
      var ox = this.cx - 25 + (this.ph === "wind" ? this.side * 20 : 0), oy = H * 0.42; art(c, this.ph === "hit" ? "tn_m_attack2" in ART ? "tn_m_attack2" : "tn_m_kick" : (this.ph === "wind" ? "tn_m_hold" : "tn_m_idle"), ox, oy, 150);
      if (this.ph !== "idle") { var px = this.cx - 25 + this.side * (this.ph === "hit" ? 40 : 70), py = this.ph === "hit" ? H * 0.62 : H * 0.45, s = this.ph === "hit" ? 2.4 : 1.2; c.save(); c.translate(px, py); c.scale(s, s); dot(c, 0, 0, 16, "#ff4d6d"); dot(c, -5 * this.side, -5, 6, "#ff9fb2"); c.restore(); if (this.ph === "wind") { c.strokeStyle = "#ffd23f"; c.lineWidth = 4; c.beginPath(); c.arc(px, py, 30 + Math.sin(now / 50) * 4, 0, TAU); c.stroke(); } }
      var mx = this.dodge * 70; glove(c, this.cx - 25 - 60 + mx, H - this.pb - 120, -1); glove(c, this.cx - 25 + 60 + mx, H - this.pb - 120, 1);
      if (this.ph === "wind") this.ghost(this.side > 0 ? W * 0.2 : W * 0.7, H - this.pb - 60, now);
    }
  }), "arcade", ["Tocá del otro lado", "Esquivá las piñas", "Perdés si te pegan"]);

  /* C6. Salto en esquí: tocá justo en el borde de la rampa para volar más lejos */
  RG("saltoesqui", "Salto en esquí", "Bajás por la rampa: tocá justo en el borde para saltar lo más lejos posible.", "#9fe3ff", G("SaltoEsqui", { jz: true, real: true, noRamp: true,
    init: function () { this.reset4(); },
    reset4: function () { this.s = 0; this.v = 0; this.ph = "down"; this.x = 40; this.y = this.pt + 90; this.vx = 0; this.vy = 0; this.cam = 0; this.tm = 0; this.q = 0; },
    act: function () { if (this.ph !== "down") return; var lip = 1, d = Math.abs(this.s - lip); this.q = d < 0.04 ? 1 : (d < 0.1 ? 0.75 : (d < 0.2 ? 0.45 : 0.15)); if (this.s > lip + 0.08) this.q = 0.1; this.jump(); syn("whoosh", 0.5, 0.8); },
    jump: function () { this.ph = "air"; this.vx = this.v * 1.05; this.vy = -260 * this.q - 40; },
    rx: function (s) { return 40 + s * this.W * 0.42; }, ry: function (s) { return this.pt + 90 + Math.pow(s, 0.8) * this.H * 0.28 - (s > 0.8 ? (s - 0.8) * 120 : 0); },
    step: function (dt) {
      this.tm += dt;
      if (this.ph === "down") { this.v += 260 * dt; this.s += this.v * dt / (this.W * 0.42); this.x = this.rx(this.s); this.y = this.ry(this.s); if (this.s > 1.12) { this.q = 0.1; this.jump(); } return; }
      if (this.ph === "air") { this.vy += 240 * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.cam = Math.max(0, this.x - this.W * 0.45); var gy = this.H - this.pb - 90 + Math.max(0, (this.x - this.W * 0.6)) * 0 ; if (this.y > this.H - this.pb - 80) { this.y = this.H - this.pb - 80; this.ph = "land"; this.tm = 0; var dist = this.x - this.rx(1); var pts = dist > 700 ? 3 : (dist > 450 ? 2 : (dist > 250 ? 1 : 0)); syn("thud", 0.5, 0.8); if (pts) { syn("crowd", 0.2 + pts * 0.1); this.good(pts, this.x - this.cam, this.y - 60, pts === 3); } else { smp("error", 0.4); this.hurt(); } } return; }
      if (this.ph === "land") { this.x += 120 * dt * Math.max(0, 1 - this.tm); if (this.tm > 1.1) this.reset4(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_empty", W, H, 0, "#d8f0fb"); rbg(c, "bge_mountains", W, H, this.cam * 0.2); var gy = H - this.pb - 60;
      c.save(); c.translate(-this.cam, 0); c.fillStyle = "#f4fbff"; c.fillRect(-100, gy, W * 6, H); c.fillStyle = "#d6ecf7"; for (i = 0; i < 12; i++) { var mx = this.rx(1) + 250 * (i + 1); c.fillRect(mx, gy, 3, 30); c.fillStyle = i % 2 ? "#ff4d6d" : "#4a90d9"; c.fillRect(mx, gy - 30, 22, 14); c.fillStyle = "#d6ecf7"; }
      c.strokeStyle = "#c98a4b"; c.lineWidth = 14; c.beginPath(); for (var s = 0; s <= 1; s += 0.02) c.lineTo(this.rx(s), this.ry(s) + 18); c.stroke(); c.strokeStyle = "#ffffff"; c.lineWidth = 6; c.beginPath(); for (s = 0; s <= 1; s += 0.02) c.lineTo(this.rx(s), this.ry(s) + 12); c.stroke();
      c.fillStyle = "#8a5a33"; for (s = 0.1; s <= 1; s += 0.15) c.fillRect(this.rx(s) - 3, this.ry(s) + 24, 6, gy - this.ry(s) - 20); c.fillStyle = "#ffd23f"; c.fillRect(this.rx(1) - 4, this.ry(1) + 4, 8, 16);
      c.save(); c.translate(this.x, this.y); c.rotate(this.ph === "air" ? Math.atan2(this.vy, this.vx) * 0.5 : (this.ph === "down" ? 0.5 : 0)); c.fillStyle = "#ff4d6d"; c.fillRect(-24, 10, 48, 4); c.globalAlpha = this.fadeA(); art(c, this.ph === "air" ? "tn_m_jump" : "tn_m_slide", 0, -10, 46); c.restore(); c.globalAlpha = 1; c.restore();
      if (this.ph === "down" && this.s > 0.5) this.ghost(this.cx, H - this.pb - 20, now);
    }
  }), "snow", ["Tocá en el borde", "Saltá lo más lejos", "Perdés si saltás cortito"]);

  /* C7. Asado: tocá cada pedazo cuando está doradito, antes de que se queme */
  function meat(c, x, y, k, cook, burn) { var col = cook < 0.5 ? "#e86a6a" : (cook < 1 ? "#b5693a" : "#3a2420"); if (k === 0) { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, 34, 24, 0.2, 0, TAU); c.fill(); c.fillStyle = "#f7e2c8"; c.beginPath(); c.ellipse(x + 20, y - 8, 7, 5, 0, 0, TAU); c.fill(); } else { c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(x - 34, y - 11, 68, 22, 11) : c.rect(x - 34, y - 11, 68, 22); c.fill(); } if (cook > 0.45) { c.strokeStyle = "rgba(30,15,10,0.6)"; c.lineWidth = 3; for (var i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(x - 14 + i * 14, y - 12); c.lineTo(x - 4 + i * 14, y + 12); c.stroke(); } } }
  RG("asado", "Asado", "Tocá cada pedazo de carne cuando está doradito, antes de que se queme.", "#ff9f1c", G("Asado", { jz: true, real: true,
    init: function () { this.sl = []; var cols = 2, rows = 3, gx = this.W * 0.1, gy = this.pt + 160; for (var r = 0; r < rows; r++) for (var q = 0; q < cols; q++) this.sl.push({ x: gx + 40 + q * (this.W - 160) / 1.4, y: gy + r * 110, m: null }); this.sp = 0.4; this.lp = synLoop("sizzle"); this.smk = []; },
    act: function (x, y) { var best = null, bd = 1e9; for (var i = 0; i < this.sl.length; i++) { var s = this.sl[i]; if (!s.m) continue; var d = Math.hypot(x - s.x, y - s.y); if (d < 60 && d < bd) { bd = d; best = s; } } if (!best) return; var m = best.m; best.m = null;
      if (m.c >= 0.85 && m.c < 1.1) { smp("select", 0.4, 1.2); syn("slurp", 0.2); this.good(m.c > 0.92 && m.c < 1.03 ? 2 : 1, best.x, best.y - 40, m.c > 0.92 && m.c < 1.03); } else { smp("error", 0.4); this.hurt(); } },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, n = 0; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.7, 1.3) / k; var free = this.sl.filter(function (s) { return !s.m; }); if (free.length) { var s = free[Math.floor(Math.random() * free.length)]; s.m = { c: 0, v: rnd(0.22, 0.32) * k, k: Math.random() < 0.5 ? 0 : 1 }; syn("sizzle", 0.4); } }
      for (i = 0; i < this.sl.length; i++) { var m = this.sl[i].m; if (!m) continue; n++; m.c += m.v * dt; if (Math.random() < dt * (m.c > 1 ? 10 : 2)) this.smk.push({ x: this.sl[i].x + rnd(-20, 20), y: this.sl[i].y, t: 0, dark: m.c > 1 }); if (m.c > 1.45) { this.sl[i].m = null; syn("crack", 0.3, 0.6); smp("error", 0.4); this.hurt(); if (this.state !== "play") return; } }
      this.lp.set(0.03 + n * 0.02, 1); for (i = this.smk.length - 1; i >= 0; i--) { var sm = this.smk[i]; sm.t += dt; sm.y -= 40 * dt; if (sm.t > 1.2) this.smk.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_land", W, H, 0, "#cfeaf7"); c.fillStyle = "#c98a4b"; c.fillRect(0, H - this.pb - 120, W, H);
      var gx = this.W * 0.06, gw = this.W - 110, gt = this.pt + 100, gh = 360; c.fillStyle = "#3a3a46"; c.fillRect(gx - 10, gt - 10, gw + 20, gh + 20); c.fillStyle = "#1c1c22"; c.fillRect(gx, gt, gw, gh);
      for (i = 0; i < 40; i++) { var ex = gx + 10 + ((i * 7919) % 997) / 997 * (gw - 20), ey = gt + 12 + ((i * 104729 + 13) % 991) / 991 * (gh - 24); dot(c, ex, ey, 7, "#2b2b30"); dot(c, ex, ey, 4, Math.sin(now / 300 + i) > 0.3 ? "#ff5a1a" : "#8a2a14"); }
      c.strokeStyle = "#8f98a3"; c.lineWidth = 2; for (var x = gx + 8; x < gx + gw; x += 18) { c.beginPath(); c.moveTo(x, gt); c.lineTo(x, gt + gh); c.stroke(); } c.strokeStyle = "#5d6570"; c.lineWidth = 6; c.strokeRect(gx, gt, gw, gh);
      for (i = 0; i < this.sl.length; i++) { var s = this.sl[i]; if (s.m) meat(c, s.x, s.y, s.m.k, s.m.c); }
      for (i = 0; i < this.smk.length; i++) { var sm = this.smk[i]; c.globalAlpha = 0.4 * (1 - sm.t / 1.2); dot(c, sm.x, sm.y, 8 + sm.t * 14, sm.dark ? "#3a3a46" : "#e8e8e8"); } c.globalAlpha = 1;
      var w = null; for (i = 0; i < this.sl.length; i++) if (this.sl[i].m && this.sl[i].m.c > 0.85) w = this.sl[i]; if (w) this.ghost(w.x, w.y + 40, now);
    }
  }), "kitchen", ["Tocá la carne", "Cuando está doradita", "Perdés si se quema o está cruda"]);

  /* C8. Vías: el tren viene; tocá el cambio de vías para que no choque con la vaca */
  function train(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = "#ff4d6d"; c.fillRect(-16, -34, 32, 50); c.fillStyle = "#3a3a46"; c.fillRect(-12, -40, 24, 10); c.fillStyle = "#9fd6f5"; c.fillRect(-10, -22, 20, 12); c.fillStyle = "#ffd23f"; dot(c, 0, -38, 5, "#ffd23f"); c.fillStyle = "#4a90d9"; c.fillRect(-16, 20, 32, 34); c.fillStyle = "#2b2d33"; c.fillRect(-16, 54, 32, 4); c.restore(); }
  RG("vias", "Vías", "El tren viene por las vías: tocá el cambio para mandarlo por la vía libre y que no choque.", "#ff4d6d", G("Vias", { jz: true, real: true,
    init: function () { this.lx2 = this.W * 0.28; this.rx2 = this.W * 0.62; this.jy = this.H * 0.55; this.sw2 = 0; this.newT(); },
    newT: function () { this.ty8 = this.H + 60; this.tx = (this.lx2 + this.rx2) / 2; this.cow = Math.random() < 0.5 ? 0 : 1; this.v = 170 * (1 + Math.min(1, this.t * 0.012)); this.done = 0; },
    act: function () { if (this.ty8 < this.jy) return; this.sw2 = 1 - this.sw2; smp("metal", 0.4, 1.4); syn("crack", 0.2, 2); },
    step: function (dt) {
      this.ty8 -= this.v * dt; var trk = this.sw2; if (this.ty8 < this.jy) { var p = clamp((this.jy - this.ty8) / 120, 0, 1); this.tx = (this.lx2 + this.rx2) / 2 + (trk ? 1 : -1) * p * (this.rx2 - this.lx2) / 2; } else this.tx = (this.lx2 + this.rx2) / 2;
      if (!this.done && this.ty8 < this.pt + 160) { this.done = 1; if ((trk ? 1 : 0) === this.cow) { syn("thud", 0.7, 0.6); smp("punch", 0.5); syn("honk", 0.3); this.hurt(); } else { syn("ding", 0.3); this.add(1); } }
      if (this.ty8 < this.pt - 100) this.newT();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rtile(c, "rc_grass", 0, 0, W, H, 128);
      var mid = (this.lx2 + this.rx2) / 2, self = this; function rails(pts) { c.strokeStyle = "#8a5a33"; c.lineWidth = 10; c.setLineDash([6, 10]); c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); }); c.stroke(); c.setLineDash([]); c.strokeStyle = "#9aa3ad"; c.lineWidth = 3; [-9, 9].forEach(function (o) { c.beginPath(); pts.forEach(function (p, i) { if (i) c.lineTo(p[0] + o, p[1]); else c.moveTo(p[0] + o, p[1]); }); c.stroke(); }); }
      rails([[mid, H], [mid, this.jy]]); rails([[mid, this.jy], [this.lx2, this.jy - 120], [this.lx2, -20]]); rails([[mid, this.jy], [this.rx2, this.jy - 120], [this.rx2, -20]]);
      c.fillStyle = "#ffd23f"; c.save(); c.translate(mid, this.jy); c.rotate(this.sw2 ? 0.5 : -0.5); c.fillRect(-4, -40, 8, 40); c.restore(); dot(c, mid, this.jy, 10, "#ff4d6d");
      art(c, "an_cow", this.cow ? this.rx2 : this.lx2, this.pt + 150, 56);
      train(c, this.tx, this.ty8, 1); art(c, "rc_tree_large", 30, H * 0.3, 60); art(c, "rc_tree_small", W - 110, H * 0.75, 46);
      if (this.ty8 > this.jy) this.ghost(mid + 40, this.jy + 40, now);
    }
  }), "farm", ["Tocá la pantalla", "Cambiá la vía", "Perdés si el tren choca la vaca"]);

  /* C9. Cruce: tocá un auto para frenarlo y que no choquen en la esquina */
  RG("cruce", "Cruce", "Los autos cruzan la esquina: tocá un auto para frenarlo un momento y que no choquen.", "#ffd23f", G("Cruce", { jz: true, real: true,
    init: function () { this.ix = this.cx - 25; this.iy = this.cy; this.rw = 90; this.cs = []; this.sp = 0.8; },
    act: function (x, y) { for (var i = 0; i < this.cs.length; i++) { var q = this.cs[i]; if (Math.hypot(q.x - x, q.y - y) < 50 && !q.stop) { q.stop = 1.2; syn("honk", 0.3, 1 + Math.random() * 0.2); return; } } },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / k; var h = Math.random() < 0.5; this.cs.push(h ? { x: -40, y: this.iy + 22, vx: 1, vy: 0, v: rnd(110, 150) * k, k: CARS[Math.floor(Math.random() * CARS.length)] } : { x: this.ix - 22, y: this.H + 40, vx: 0, vy: -1, v: rnd(110, 150) * k, k: CARS[Math.floor(Math.random() * CARS.length)] }); }
      for (i = this.cs.length - 1; i >= 0; i--) { var q = this.cs[i]; if (q.stop > 0) { q.stop -= dt; continue; } q.x += q.vx * q.v * dt; q.y += q.vy * q.v * dt; if (!q.ok && ((q.vx && q.x > this.ix + 60) || (q.vy && q.y < this.iy - 60))) { q.ok = 1; this.add(1); } if (q.x > this.W + 60 || q.y < -60) this.cs.splice(i, 1); }
      for (i = 0; i < this.cs.length; i++) for (j = i + 1; j < this.cs.length; j++) { var a = this.cs[i], b = this.cs[j]; if (!a.hit && !b.hit && Math.abs(a.x - b.x) < 40 && Math.abs(a.y - b.y) < 40) { a.hit = b.hit = 1; a.stop = b.stop = 99; syn("crack", 0.6, 0.6); smp("metal", 0.6); this.burst((a.x + b.x) / 2, (a.y + b.y) / 2, "#ff9f1c", 14); this.hurt(); if (this.state !== "play") return; var self = this; setTimeout(function () { var ia = self.cs.indexOf(a); if (ia >= 0) self.cs.splice(ia, 1); var ib = self.cs.indexOf(b); if (ib >= 0) self.cs.splice(ib, 1); }, 600); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "rc_grass", 0, 0, W, H, 128); c.fillStyle = "#5d6570"; c.fillRect(0, this.iy - this.rw / 2, W, this.rw); c.fillRect(this.ix - this.rw / 2, 0, this.rw, H);
      c.fillStyle = "#ffffff"; for (var x = 0; x < W; x += 40) if (Math.abs(x - this.ix) > this.rw / 2) c.fillRect(x, this.iy - 2, 20, 4); for (var y = 0; y < H; y += 40) if (Math.abs(y - this.iy) > this.rw / 2) c.fillRect(this.ix - 2, y, 4, 20);
      for (i = 0; i < 5; i++) c.fillRect(this.ix - this.rw / 2 - 14, this.iy - this.rw / 2 + 6 + i * 17, 10, 10);
      art(c, "rc_tree_large", 50, 160 + this.pt, 70); art(c, "rc_tree_large", W - 110, H - this.pb - 120, 70); art(c, "rc_tent_red_large" in ART ? "rc_tent_red_large" : "rc_tree_small", W - 110, this.pt + 140, 60);
      for (i = 0; i < this.cs.length; i++) { var q = this.cs[i]; art(c, q.k, q.x, q.y, 50, null, q.vx ? Math.PI / 2 : 0); if (q.stop > 0 && q.stop < 99) { c.fillStyle = "#ff4d6d"; c.fillRect(q.x - 6, q.y - 40, 12, 12); } }
      var w = null; for (i = 0; i < this.cs.length; i++) if (!this.cs[i].stop) { w = this.cs[i]; break; } if (w) this.ghost(w.x, w.y + 40, now);
    }
  }), "city", ["Tocá un auto para frenarlo", "Que no choquen", "Perdés si chocan"]);

  /* C10. Paracaidista: caés solo; arrastrá de costado para pasar por los aros */
  RG("paracaidista", "Paracaidista", "Caés solo desde el avión: arrastrá de costado para pasar por adentro de los aros.", "#4dc3ff", G("Paracaidista", { jz: true, real: true, ctl: "drag",
    init: function () { this.x = this.cx - 25; this.tx = this.x; this.py = this.pt + 170; this.off = 0; this.rg = []; this.ny = 200; this.lp = synLoop("wind"); this.bd2 = []; },
    drag: function (x) { this.tx = clamp(x, 24, this.W - 74); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), v = 220 * k, i; this.off += v * dt; this.x += clamp(this.tx - this.x, -500 * dt, 500 * dt); this.lp.set(0.07, 1.2 + k * 0.2);
      while (this.ny < this.off + this.H) { this.rg.push({ wy: this.ny, x: rnd(60, this.W - 110), w: Math.max(70, 110 - this.t) }); if (Math.random() < 0.4) this.bd2.push({ wy: this.ny + 120, x: rnd(30, this.W - 90), dir: Math.random() < 0.5 ? -1 : 1 }); this.ny += rnd(200, 250); }
      for (i = this.rg.length - 1; i >= 0; i--) { var r = this.rg[i], sy = this.py + (r.wy - this.off); if (!r.ok && sy < this.py) { r.ok = 1; if (Math.abs(this.x - r.x) < r.w / 2) { smp("bell", 0.3, 1.5); this.good(1, r.x, this.py - 40, Math.abs(this.x - r.x) < 10); } else { syn("whoosh", 0.3, 0.6); this.hurt(); if (this.state !== "play") return; } } if (sy < -60) this.rg.splice(i, 1); }
      for (i = this.bd2.length - 1; i >= 0; i--) { var b = this.bd2[i], by = this.py + (b.wy - this.off); b.x += b.dir * 60 * dt; if (!b.hit && Math.abs(by - this.py) < 30 && Math.abs(b.x - this.x) < 34 && this.invuln <= 0) { b.hit = 1; syn("chirp", 0.5); this.hurt(); if (this.state !== "play") return; } if (by < -60) this.bd2.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#8fd3f5"; c.fillRect(0, 0, W, H); for (i = 0; i < 6; i++) { var cy = ((i * 190 - this.off * 0.6) % (H + 200) + H + 200) % (H + 200) - 100; art(c, "jp_cloud", (i * 131) % (W - 60) + 30, cy, 120); }
      for (i = 0; i < this.rg.length; i++) { var r = this.rg[i], ry = this.py + (r.wy - this.off); c.strokeStyle = "#ff9f1c"; c.lineWidth = 8; c.beginPath(); c.ellipse(r.x, ry, r.w / 2, 12, 0, Math.PI, TAU); c.stroke(); }
      for (i = 0; i < this.bd2.length; i++) { var b = this.bd2[i]; c.save(); c.translate(b.x, this.py + (b.wy - this.off)); c.scale(-b.dir, 1); art(c, Math.floor(now / 120) % 2 ? "jp_wingMan1" : "jp_wingMan3", 0, 0, 48); c.restore(); }
      c.save(); c.translate(this.x, this.py); c.rotate((this.tx - this.x) * 0.004); c.globalAlpha = this.fadeA(); art(c, "tn_m_fall", 0, 0, 64); c.restore(); c.globalAlpha = 1;
      for (i = 0; i < this.rg.length; i++) { var r2 = this.rg[i], ry2 = this.py + (r2.wy - this.off); c.strokeStyle = "#ffd23f"; c.lineWidth = 8; c.beginPath(); c.ellipse(r2.x, ry2, r2.w / 2, 12, 0, 0, Math.PI); c.stroke(); }
      this.ghostDrag(this.py + 90, now);
    }
  }), "sky", ["Arrastrá de costado", "Pasá por los aros", "Perdés si pasás por afuera"]);
