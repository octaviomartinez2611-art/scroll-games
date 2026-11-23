  /* ---------- 100 juegos más, tanda 10 (segunda mitad) ---------- */

  /* 191. Pizza: arrastrá la pizza para que no se caiga ningún ingrediente */
  regD("pizza", "Pizza", "Arrastrá la pizza para atrapar todos los ingredientes.", "#ff9f1c", n2Drag("Pizza", { every: [0.55, 0.95], mustCatch: true, hw: 50, py: 120,
    spawn: function () { return { x: rnd(50, this.W - 110), y: this.pt, v: rnd(150, 200), k: ri(0, 3) }; },
    move: function (b, dt, k) { b.y += b.v * k * dt; },
    draw: function (c, b) { if (b.k === 0) { dot(c, b.x, b.y, 14, "#c83a55"); dot(c, b.x - 4, b.y - 3, 3, "#a82a45"); } else if (b.k === 1) { dot(c, b.x, b.y, 11, "#2a2a33"); dot(c, b.x, b.y, 4, "#5a5f6e"); } else { c.fillStyle = "#3ddc84"; c.beginPath(); c.ellipse(b.x, b.y, 14, 7, 0.5, 0, TAU); c.fill(); } },
    me: function (c, x, y) { dot(c, x, y + 6, 56, "#e0a95a"); dot(c, x, y + 6, 48, "#ffd23f"); dot(c, x, y + 6, 44, "#ff4d6d"); dot(c, x - 14, y - 6, 6, "#c83a55"); dot(c, x + 16, y + 16, 6, "#c83a55"); c.globalAlpha = 1; },
    bg: function (c) { fillR(c, 0, this.H - this.pb - 50, this.W, 60, 0, "#c8873d"); }
  }), "kitchen");

  /* 192. Nave: arrastrá la nave para esquivar los asteroides */
  regD("nave", "Nave", "Arrastrá la nave de costado para esquivar los asteroides.", "#4dc3ff", n2Drag("Nave", { every: [0.65, 1.05], perSec: true, hw: 44, hy: 34, py: 140,
    spawn: function (k) { return { x: rnd(40, this.W - 100), y: this.pt - 30, v: rnd(170, 230) * Math.min(1.5, k), r: rnd(18, 28), bad: true, rot: 0 }; },
    move: function (b, dt) { b.y += b.v * dt; b.rot += dt * 2; },
    draw: function (c, b) { rockN(c, b.x, b.y, b.r); },
    me: function (c, x, y, now) { c.fillStyle = "#c9ccd6"; c.beginPath(); c.moveTo(x, y - 32); c.lineTo(x + 22, y + 22); c.lineTo(x - 22, y + 22); c.fill(); dot(c, x, y - 4, 8, "#4dc3ff"); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(x - 22, y + 22); c.lineTo(x - 32, y + 30); c.lineTo(x - 12, y + 22); c.fill(); c.beginPath(); c.moveTo(x + 22, y + 22); c.lineTo(x + 32, y + 30); c.lineTo(x + 12, y + 22); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(x - 8, y + 22); c.lineTo(x, y + 36 + Math.sin(now / 30) * 6); c.lineTo(x + 8, y + 22); c.fill(); }
  }), "space");

  /* 193. Cabezazo: tocá cuando la pelota llega a la cabeza */
  var Cabezazo = G("Cabezazo", { jz: true,
    init: function () { this.hx = this.W - 140; this.hy = this.cy - 40; this.cross(); },
    cross: function () { this.T = Math.max(0.75, 1.25 - this.score * 0.02); this.tb = 0; this.res = 0; this.y0 = this.cy + rnd(40, 160); },
    pos: function () { var k = this.tb / this.T; return { x: 20 + (this.hx - 20) * k, y: this.y0 + (this.hy - this.y0) * k - Math.sin(Math.min(1, k) * PI) * 140, k: k }; },
    act: function () { if (this.res) return; var k = this.tb / this.T; if (k > 0.86 && k < 1.07) { this.res = 0.45; this.ok = 1; this.good(1, this.hx, this.hy - 70, k > 0.95 && k < 1.02); S.thump(false); } else { this.res = 0.5; this.ok = 0; this.hurt(); } },
    step: function (dt) { if (this.res) { this.res -= dt; if (this.res <= 0 && this.state === "play") this.cross(); return; } this.tb += dt; if (this.tb / this.T > 1.12) { this.res = 0.5; this.ok = 0; this.hurt(); } },
    draw: function (now) {
      var c = this.ctx, p = this.pos();
      c.fillStyle = "#2fb36b"; c.fillRect(0, this.cy + 120, this.W, 200); c.strokeStyle = "#fff"; c.lineWidth = 6; c.strokeRect(this.W - 90, this.cy - 120, 40, 240);
      kid(c, this.hx, this.hy + 60, "#ff4d6d", 20); c.strokeStyle = "rgba(255,255,255,0.45)"; c.lineWidth = 3; c.beginPath(); c.arc(this.hx, this.hy + 20, 34, 0, TAU); c.stroke();
      var bx = p.x, by = p.y; if (this.res && this.ok) { var q = 1 - this.res / 0.45; bx = this.hx + q * 60; by = this.hy + 20 - q * 40; }
      dot(c, bx, by, 15, "#f4f4f8"); dot(c, bx - 3, by - 2, 5, "#2a2a33");
      if (!this.res) this.ghost(this.cx - 20, this.H - this.pb - 50, now);
    }
  });
  regD("cabezazo", "Cabezazo", "Tocá cuando la pelota llega al círculo de la cabeza.", "#ff4d6d", Cabezazo, "court");

  /* 194. Bowling: tocá para tirar cuando los pinos pasan por el medio */
  var Bowling = G("Bowling", { jz: true,
    init: function () { this.px = this.cx - 20; this.pd = 1; this.py = this.pt + 150; this.bx = this.cx - 20; this.ball = null; },
    act: function () { if (this.ball) return; this.ball = { y: this.H - this.pb - 90 }; sfx(120, 0.3, "sine", 0.06, 0.8); },
    step: function (dt) {
      var v = 120 * (1 + Math.min(1.5, this.score * 0.06)); this.px += this.pd * v * dt; if (this.px > this.W - 130) { this.px = this.W - 130; this.pd = -1; } if (this.px < 70) { this.px = 70; this.pd = 1; }
      if (this.ball) { var b = this.ball; if (b.res) { b.res -= dt; if (b.res <= 0) this.ball = null; return; } b.y -= 620 * dt; if (b.y <= this.py + 30) { var e = Math.abs(this.px - this.bx); b.res = 0.5; if (e < 30) { b.hit = 1; this.good(e < 8 ? 3 : 1, this.px, this.py - 60, e < 8); this.burst(this.px, this.py, "#fff", 10); S.thump(true); } else this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      fillR(c, 40, this.pt + 40, this.W - 160, this.H - this.pt - this.pb - 40, 0, "#e0a95a"); c.fillStyle = "rgba(0,0,0,0.08)"; for (i = 0; i < 8; i++) c.fillRect(40 + i * (this.W - 160) / 8, this.pt + 40, 2, this.H);
      var down = this.ball && this.ball.hit; for (i = 0; i < 6; i++) { var r = i < 3 ? 0 : i < 5 ? 1 : 2, k = i < 3 ? i - 1 : i < 5 ? i - 3.5 : 0, x = this.px + k * 22, y = this.py - r * 18; if (down) { c.save(); c.translate(x, y); c.rotate(k * 0.8 + 0.5); fillR(c, -7, -16, 14, 30, 7, "#f4f4f8"); c.restore(); } else { fillR(c, x - 7, y - 16, 14, 30, 7, "#f4f4f8"); c.fillStyle = "#ff4d6d"; c.fillRect(x - 7, y - 8, 14, 4); } }
      var by = this.ball ? this.ball.y : this.H - this.pb - 90; dot(c, this.bx, by, 20, "#4d8ad0"); dot(c, this.bx - 5, by - 6, 3, "#17121f"); dot(c, this.bx + 4, by - 7, 3, "#17121f");
      c.strokeStyle = "rgba(255,255,255,0.35)"; c.setLineDash([6, 10]); c.lineWidth = 2; c.beginPath(); c.moveTo(this.bx, by - 30); c.lineTo(this.bx, this.py + 30); c.stroke(); c.setLineDash([]);
      if (!this.ball) this.ghost(this.bx + 60, this.H - this.pb - 40, now);
    }
  });
  regD("bowling", "Bowling", "Tocá para tirar la bola cuando los pinos pasan por el medio.", "#4d8ad0", Bowling, "arcade");

  /* 195. Charcos: tocá para saltar los charcos */
  var Charcos = G("Charcos", { jz: true,
    init: function () { this.kx = this.W * 0.3; this.gy = this.cy + 100; this.pc = []; this.gen = 300; this.off = 0; this.jt = 0; },
    act: function () { if (this.jt > 0) return; this.jt = 0.55; sfx(500, 0.06, "triangle", 0.05, 1.6); },
    step: function (dt) {
      var v = 200 * (1 + Math.min(1.2, this.t * 0.012)); this.off += v * dt; if (this.jt > 0) this.jt -= dt;
      while (this.gen < this.off + this.W + 50) { this.gen += rnd(180, 340); this.pc.push({ wx: this.gen, w: rnd(50, 80) }); }
      for (var i = this.pc.length - 1; i >= 0; i--) { var p = this.pc[i], x = p.wx - this.off; if (!p.done && Math.abs(x - this.kx) < p.w / 2 - 6) { if (this.jt <= 0.08) { p.done = 1; this.burst(this.kx, this.gy, "#4dc3ff", 10); this.hurt(); if (this.state !== "play") return; } } if (!p.done && x < this.kx - p.w / 2) { p.done = 1; this.good(1, this.kx, this.gy - 90, false); } if (x < -100) this.pc.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, gy = this.gy;
      c.fillStyle = "#5a5f6e"; c.fillRect(0, gy + 18, this.W, 100);
      for (i = 0; i < this.pc.length; i++) { var p = this.pc[i]; c.fillStyle = "#4dc3ff"; c.beginPath(); c.ellipse(p.wx - this.off, gy + 22, p.w / 2, 9, 0, 0, TAU); c.fill(); }
      var y = gy - (this.jt > 0 ? Math.sin((1 - this.jt / 0.55) * PI) * 90 : 0), step = Math.floor(now / 120) % 2; kid(c, this.kx, y - 10, "#ffd23f", 14); c.fillStyle = "#ff4d6d"; c.fillRect(this.kx - 12 + step * 6, y + 18, 10, 6); c.fillRect(this.kx + 2 - step * 6, y + 18, 10, 6);
      var n = null; for (i = 0; i < this.pc.length; i++) if (!this.pc[i].done) { n = this.pc[i]; break; } if (n && n.wx - this.off - this.kx < 150) this.ghost(this.cx - 20, gy + 110, now);
    }
  });
  regD("charcos", "Charcos", "Tocá para saltar los charcos.", "#4dc3ff", Charcos, "city");

  /* 196. Despegue: tocá para despegar cuando el avión llega a la zona verde */
  var Avion = G("Avion", { jz: true,
    init: function () { this.gy = this.cy + 80; this.run(); },
    run: function () { this.x = 30; this.v = 40; this.fly = 0; this.z0 = rnd(this.W * 0.5, this.W - 190); this.zw = Math.max(50, 90 - this.score * 2); },
    act: function () { if (this.fly) return; if (this.x > this.z0 && this.x < this.z0 + this.zw) { this.fly = 0.9; this.good(1, this.x, this.gy - 80, Math.abs(this.x - this.z0 - this.zw / 2) < 10); } else { this.fly = -0.6; this.hurt(); } },
    step: function (dt) {
      if (this.fly > 0) { this.fly -= dt; this.x += this.v * dt; this.y = (this.y || 0) + 200 * dt; if (this.fly <= 0) { this.y = 0; this.run(); } return; }
      if (this.fly < 0) { this.fly += dt; if (this.fly >= 0) { this.fly = 0; this.run(); } return; }
      this.v += 260 * (1 + Math.min(0.8, this.score * 0.03)) * dt; this.x += this.v * dt; if (this.x > this.W - 80) { this.fly = -0.6; this.burst(this.W - 80, this.gy, "#c8873d", 10); this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.gy, i;
      fillR(c, 0, gy + 14, this.W - 60, 30, 0, "#3a3a46"); c.fillStyle = "#fff"; for (i = 0; i < this.W; i += 50) c.fillRect(i, gy + 27, 24, 4);
      fillR(c, this.z0, gy + 10, this.zw, 38, 4, "rgba(61,220,132,0.6)");
      var y = gy - (this.fly > 0 ? this.y || 0 : 0), x = this.x; c.save(); c.translate(x, y); c.rotate(this.fly > 0 ? -0.25 : 0); fillR(c, -40, -8, 80, 18, 9, "#f4f4f8"); c.fillStyle = "#4dc3ff"; c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.lineTo(-6, 24); c.fill(); c.beginPath(); c.moveTo(-36, -6); c.lineTo(-42, -22); c.lineTo(-28, -6); c.fill(); dot(c, 28, -2, 4, "#4dc3ff"); if (this.fly <= 0) { dot(c, -20, 14, 5, "#2a2a33"); dot(c, 16, 14, 5, "#2a2a33"); } c.restore();
      if (!this.fly && this.x < this.z0) this.ghost(this.cx - 20, gy + 110, now);
    }
  });
  regD("avion", "Despegue", "Tocá para despegar cuando el avión está en la zona verde.", "#3ddc84", Avion, "sky");

  /* 197. Lata: tocá para patear la lata cuando llega a tu pie */
  var Lata = G("Lata", { jz: true,
    init: function () { this.fx = 90; this.gy = this.cy + 100; this.x = this.W - 100; this.v = -rnd(120, 160); this.res = 0; this.rot = 0; },
    act: function () { if (this.res) return; var d = this.x - this.fx; if (d < 40 && d > -14) { this.res = 0.15; this.v = rnd(260, 360); this.good(1, this.fx + 20, this.gy - 60, d < 18 && d > 0); S.thump(false); } else { this.res = 0.4; this.hurt(); } },
    step: function (dt) {
      if (this.res > 0) { this.res -= dt; if (this.res <= 0) this.res = 0; }
      this.x += this.v * dt; this.rot += this.v * dt / 14;
      if (this.v > 0) { this.v -= 260 * dt; if (this.x > this.W - 90) { this.x = this.W - 90; this.v = -Math.abs(this.v); } if (this.v <= 0) this.v = -rnd(120, 170) * (1 + Math.min(1, this.score * 0.04)); }
      if (this.x < this.fx - 30) { this.hurt(); if (this.state === "play") { this.x = this.W - 100; this.v = -140; } }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.gy;
      c.fillStyle = "#5a5f6e"; c.fillRect(0, gy + 20, this.W, 80);
      c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 3; c.beginPath(); c.arc(this.fx + 16, gy + 6, 24, 0, TAU); c.stroke();
      kid(c, this.fx - 20, gy - 30, "#4dc3ff", 16); var kick = this.res > 0 && this.v > 0; c.strokeStyle = "#3a3a46"; c.lineWidth = 8; c.beginPath(); c.moveTo(this.fx - 14, gy - 4); c.lineTo(this.fx + (kick ? 22 : 4), gy + (kick ? 0 : 16)); c.stroke(); fillR(c, this.fx + (kick ? 14 : -4), gy + (kick ? -6 : 12), 22, 10, 5, "#ff4d6d");
      c.save(); c.translate(this.x, gy + 6); c.rotate(this.rot); fillR(c, -14, -10, 28, 20, 4, "#c9ccd6"); c.fillStyle = "#ff4d6d"; c.fillRect(-14, -4, 28, 8); c.restore();
      if (this.v < 0) this.ghost(this.cx - 20, gy + 110, now);
    }
  });
  regD("lata", "Patear la lata", "Tocá para patear la lata cuando llega al círculo de tu pie.", "#c9ccd6", Lata, "city");

  /* 198. Tolva: tocá para llenar cada vagón cuando pasa abajo */
  var Tolva = G("Tolva", { jz: true,
    init: function () { this.hx = this.cx - 20; this.ty = this.cy + 80; this.wg = []; this.gen = -60; this.off = 0; this.drop = 0; },
    act: function () { if (this.drop > 0) return; this.drop = 0.25; },
    step: function (dt) {
      var v = 120 * (1 + Math.min(1.3, this.t * 0.013)), i; this.off += v * dt;
      while (this.gen > -this.off - this.W - 100) { this.gen -= rnd(110, 160); this.wg.push({ wx: this.gen }); }
      if (this.drop > 0) { this.drop -= dt; if (this.drop <= 0) { var hit = null; for (i = 0; i < this.wg.length; i++) { var x = this.wg[i].wx + this.off; if (!this.wg[i].full && Math.abs(x - this.hx) < 36) hit = this.wg[i]; } if (hit) { hit.full = 1; this.good(1, this.hx, this.ty - 60, false); } else { this.burst(this.hx, this.ty + 20, "#3a3a46", 8); this.hurt(); } } }
      for (i = this.wg.length - 1; i >= 0; i--) { var w = this.wg[i], x2 = w.wx + this.off; if (!w.full && !w.miss && x2 > this.hx + 50) { w.miss = 1; this.hurt(); if (this.state !== "play") return; } if (x2 > this.W + 80) this.wg.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, ty = this.ty, hx = this.hx;
      c.fillStyle = "#c9ccd6"; c.fillRect(0, ty + 44, this.W, 5); c.fillStyle = "#7a4a22"; for (i = 0; i < this.W; i += 26) c.fillRect(i - (this.off % 26), ty + 48, 14, 8);
      for (i = 0; i < this.wg.length; i++) { var w = this.wg[i], x = w.wx + this.off; fillR(c, x - 44, ty - 10, 88, 50, 6, w.miss ? "#7d8494" : "#ff9f1c"); if (w.full) { c.fillStyle = "#2a2a33"; c.beginPath(); c.arc(x, ty - 10, 40, PI, TAU); c.fill(); } dot(c, x - 26, ty + 44, 9, "#2a2a33"); dot(c, x + 26, ty + 44, 9, "#2a2a33"); }
      c.fillStyle = "#5a5f6e"; c.beginPath(); c.moveTo(hx - 70, this.pt + 80); c.lineTo(hx + 70, this.pt + 80); c.lineTo(hx + 20, this.pt + 180); c.lineTo(hx - 20, this.pt + 180); c.fill(); c.fillStyle = "#2a2a33"; c.beginPath(); c.arc(hx, this.pt + 80, 60, PI, TAU); c.fill();
      if (this.drop > 0) { c.fillStyle = "#2a2a33"; var k = 1 - this.drop / 0.25; for (i = 0; i < 6; i++) dot(c, hx - 10 + (i % 3) * 10, this.pt + 190 + k * (ty - this.pt - 200) - Math.floor(i / 3) * 14, 7, "#2a2a33"); }
      c.strokeStyle = "rgba(255,255,255,0.3)"; c.setLineDash([5, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(hx, this.pt + 185); c.lineTo(hx, ty - 20); c.stroke(); c.setLineDash([]);
      this.ghost(hx + 60, ty + 110, now);
    }
  });
  regD("tolva", "Tolva", "Tocá para llenar cada vagón cuando pasa abajo.", "#ff9f1c", Tolva, "desert");

  /* 199. Chocala: tocá cuando la mano llega a la tuya */
  var Chocala = G("Chocala", { jz: true,
    init: function () { this.mx = this.W * 0.28; this.my = this.cy; this.go(); },
    go: function () { this.T = Math.max(0.6, 1.1 - this.score * 0.02); this.tb = 0; this.res = 0; this.dy = rnd(-60, 60); },
    hand: function () { var k = this.tb / this.T; return { x: this.W - 40 + (this.mx + 40 - this.W + 40) * k, y: this.my + this.dy * (1 - k) - Math.sin(Math.min(1, k) * PI) * 60, k: k }; },
    act: function () { if (this.res) return; var k = this.tb / this.T; if (k > 0.86 && k < 1.07) { this.res = 0.45; this.ok = 1; this.good(1, this.mx + 20, this.my - 70, k > 0.95 && k < 1.02); this.burst(this.mx + 30, this.my, "#ffd23f", 10); S.thump(true); } else { this.res = 0.45; this.ok = 0; this.hurt(); } },
    step: function (dt) { if (this.res) { this.res -= dt; if (this.res <= 0 && this.state === "play") this.go(); return; } this.tb += dt; if (this.tb / this.T > 1.12) { this.res = 0.45; this.ok = 0; this.hurt(); } },
    draw: function (now) {
      var c = this.ctx, h = this.hand(), mx = this.mx, my = this.my;
      kid(c, mx - 60, my + 60, "#4dc3ff", 20); c.strokeStyle = "#ffcc99"; c.lineWidth = 12; c.beginPath(); c.moveTo(mx - 44, my + 20); c.lineTo(mx, my); c.stroke(); fillR(c, mx - 4, my - 22, 22, 40, 10, "#ffcc99");
      c.strokeStyle = "rgba(255,255,255,0.45)"; c.lineWidth = 3; c.beginPath(); c.arc(mx + 30, my, 34, 0, TAU); c.stroke();
      var hx = this.res && this.ok ? mx + 44 : h.x, hy = this.res && this.ok ? my : h.y; c.strokeStyle = "#c8873d"; c.lineWidth = 12; c.beginPath(); c.moveTo(this.W, hy + 30); c.lineTo(hx + 10, hy); c.stroke(); fillR(c, hx - 4, hy - 22, 22, 40, 10, "#c8873d");
      if (!this.res) this.ghost(this.cx - 20, this.H - this.pb - 60, now);
    }
  });
  regD("chocala", "Chocala", "Tocá cuando la otra mano llega al círculo de la tuya.", "#ffd23f", Chocala, "circus");

  /* 200. Escape: tocá rápido para correr y que no te alcance el perro */
  var Escape = G("Escape", { jz: true,
    init: function () { this.gap = 160; this.dist = 0; this.mk = 0; this.step2 = 0; },
    act: function () { this.gap += 22; this.dist += 22; this.step2 = 0.1; sfx(400, 0.02, "triangle", 0.03, 1.2); },
    step: function (dt) {
      if (this.step2 > 0) this.step2 -= dt; this.gap -= (70 + Math.min(150, this.t * 1.5)) * dt; this.gap = Math.min(this.gap, 240);
      while (this.dist - this.mk > 150) { this.mk += 150; this.add(1); }
      if (this.gap <= 20) { this.burst(this.cx - 20, this.cy + 60, "#ffcc99", 8); this.hurt(); if (this.state === "play") this.gap = 160; }
    },
    draw: function (now) {
      var c = this.ctx, gy = this.cy + 90, i, kx = this.cx + 40, dx = kx - this.gap;
      c.fillStyle = "#2fb36b"; c.fillRect(0, gy + 30, this.W, 100); c.fillStyle = "rgba(0,0,0,0.12)"; for (i = 0; i < 10; i++) c.fillRect(((i * 70 - this.dist) % (this.W + 70) + this.W + 70) % (this.W + 70) - 35, gy + 50, 30, 6);
      var b = this.step2 > 0 ? -6 : 0; kid(c, kx, gy + b, "#ffd23f", 15);
      var j = Math.abs(Math.sin(now / 90)) * 8; fillR(c, dx - 50, gy - 4 - j, 70, 30, 14, "#8a5a33"); dot(c, dx + 24, gy - 14 - j, 16, "#8a5a33"); dot(c, dx + 34, gy - 18 - j, 3, "#222"); c.fillStyle = "#fff"; c.beginPath(); c.moveTo(dx + 30, gy - 6 - j); c.lineTo(dx + 40, gy - 6 - j); c.lineTo(dx + 35, gy + 2 - j); c.fill(); fillR(c, dx + 12, gy - 30 - j, 10, 16, 5, "#5a3418");
      this.ghost(this.cx - 20, gy + 140, now);
    }
  });
  regD("escape", "Escape", "Tocá rápido para correr y que no te alcance el perro.", "#ffd23f", Escape, "garden");
