  /* ---------- 100 juegos más, tanda 7 (segunda mitad) ---------- */

  /* 131. Baldazo: tocá cuando alguien pasa abajo del balde */
  var Baldazo = G("Baldazo", { jz: true,
    init: function () { this.dx = this.cx - 20; this.gy = this.cy + 120; this.next(); this.drop = 0; },
    next: function () { var L = Math.random() < 0.5; this.p = { x: L ? -30 : this.W - 40, d: L ? 1 : -1, v: rnd(90, 140) * (1 + Math.min(1.2, this.score * 0.04)), wet: 0, col: ["#ff4d6d", "#4dc3ff", "#3ddc84", "#c77dff"][ri(0, 4)] }; },
    act: function () { if (this.drop > 0 || this.p.wet) return; this.drop = 0.3; sfx(500, 0.1, "sine", 0.05, 0.6); },
    step: function (dt) {
      var p = this.p; if (p.wet) { p.wet -= dt; if (p.wet <= 0) this.next(); return; }
      p.x += p.d * p.v * dt;
      if (this.drop > 0) { this.drop -= dt; if (this.drop <= 0) { var e = Math.abs(p.x - this.dx); if (e < 30) { p.wet = 0.7; this.burst(this.dx, this.gy - 60, "#4dc3ff", 12); this.good(1, this.dx, this.gy - 140, e < 10); } else { this.burst(this.dx, this.gy, "#4dc3ff", 8); this.hurt(); } } }
      if ((p.d > 0 && p.x > this.W - 30) || (p.d < 0 && p.x < -40)) { this.hurt(); if (this.state === "play") this.next(); }
    },
    draw: function (now) {
      var c = this.ctx, x = this.dx, gy = this.gy, p = this.p;
      c.fillStyle = "#c8873d"; c.fillRect(0, gy + 30, this.W, 80); fillR(c, x - 50, gy - 170, 12, 200, 4, "#8a5a33"); fillR(c, x + 38, gy - 170, 12, 200, 4, "#8a5a33"); fillR(c, x - 56, gy - 182, 112, 16, 4, "#8a5a33");
      var tip = this.drop > 0 ? 1 - this.drop / 0.3 : 0; c.save(); c.translate(x, gy - 190); c.rotate(tip * 1.6); fillR(c, -18, -30, 36, 32, 6, "#7d8494"); c.restore();
      if (this.drop > 0) { c.fillStyle = "rgba(77,195,255,0.7)"; c.fillRect(x - 14, gy - 180, 28, (gy - 60 - (gy - 180)) * tip); }
      c.save(); c.translate(p.x, gy); c.scale(p.d, 1); kid(c, 0, -10, p.col, 16); c.restore(); if (p.wet) { for (var i = 0; i < 5; i++) dot(c, p.x - 16 + i * 8, gy - 20 + (i % 2) * 10, 4, "#4dc3ff"); }
      if (!p.wet && Math.abs(p.x - x) < 160) this.ghost(x, gy + 70, now);
    }
  });
  regD("baldazo", "Baldazo", "Tocá cuando alguien pasa justo abajo del balde.", "#4dc3ff", Baldazo, "city");

  /* 132. Pingüino: arrastrá para comer pescados y esquivar las piedras */
  var Pinguino = G("Pinguino", { jz: true, ctl: "drag",
    init: function () { this.px = this.cx - 20; this.tx = this.px; this.py = this.H - this.pb - 130; this.ob = []; this.sp = 0.3; this.off = 0; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
    step: function (dt) {
      var v = 190 * (1 + Math.min(1.2, this.t * 0.012)), m = 650 * dt; this.px += clamp(this.tx - this.px, -m, m); this.off += v * dt;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.35, 0.6) * 190 / v; this.ob.push({ x: rnd(40, this.W - 100), y: this.pt - 20, bad: Math.random() < 0.35 }); }
      for (var i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i]; o.y += v * dt;
        if (!o.done && Math.abs(o.y - this.py) < 24 && Math.abs(o.x - this.px) < 34) { o.done = 1; if (o.bad) { this.burst(o.x, o.y, "#8a8f9c", 8); this.hurt(); if (this.state !== "play") return; } else this.good(1, o.x, o.y - 20, Math.abs(o.x - this.px) < 8); }
        if (o.y > this.H + 30) this.ob.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i;
      c.fillStyle = "rgba(255,255,255,0.25)"; for (i = 0; i < 12; i++) c.fillRect(30 + (i * 71) % (this.W - 120), ((i * 97 + this.off) % (this.H + 40)) - 20, 20, 3);
      for (i = 0; i < this.ob.length; i++) { var o = this.ob[i]; if (o.done && !o.bad) continue; if (o.bad) rockN(c, o.x, o.y, 20); else { c.fillStyle = "#4dc3ff"; c.beginPath(); c.ellipse(o.x, o.y, 18, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(o.x - 14, o.y); c.lineTo(o.x - 26, o.y - 8); c.lineTo(o.x - 26, o.y + 8); c.fill(); dot(c, o.x + 10, o.y - 2, 2, "#222"); } }
      var x = this.px, y = this.py; c.fillStyle = "#2a2a33"; c.beginPath(); c.ellipse(x, y, 24, 30, 0, 0, TAU); c.fill(); c.fillStyle = "#f4f4f8"; c.beginPath(); c.ellipse(x, y + 4, 15, 22, 0, 0, TAU); c.fill(); dot(c, x - 6, y - 16, 3, "#fff"); dot(c, x + 6, y - 16, 3, "#fff"); dot(c, x - 6, y - 16, 1.5, "#222"); dot(c, x + 6, y - 16, 1.5, "#222"); c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(x - 5, y - 10); c.lineTo(x + 5, y - 10); c.lineTo(x, y - 2); c.fill();
      var f = null; for (i = 0; i < this.ob.length; i++) { var q = this.ob[i]; if (!q.bad && !q.done && q.y < this.py && (!f || q.y > f.y)) f = q; } if (f) this.ghost(f.x, this.py + 60, now);
    }
  });
  regD("pinguino", "Pingüino", "Arrastrá al pingüino para comer pescados. Esquivá las piedras.", "#4dc3ff", Pinguino, "snow");

  /* 133. Barrilete: arrastrá el barrilete para esquivar los pájaros */
  var Barrilete = G("Barrilete", { jz: true, ctl: "drag",
    init: function () { this.kx = this.cx - 20; this.tx = this.kx; this.ky = this.cy - 40; this.bd = []; this.sp = 0.5; this.sec1 = 0; },
    drag: function (x) { this.tx = clamp(x, 40, this.W - 100); },
    step: function (dt) {
      var m = 520 * dt; this.kx += clamp(this.tx - this.kx, -m, m); var k = 1 + Math.min(1.3, this.t * 0.013);
      this.sec1 += dt; if (this.sec1 >= 1) { this.sec1 -= 1; this.add(1); }
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.5, 0.9) / k; this.bd.push({ x: rnd(30, this.W - 90), y: this.pt - 20, v: rnd(150, 220) * k }); }
      for (var i = this.bd.length - 1; i >= 0; i--) { var b = this.bd[i]; b.y += b.v * dt; if (!b.hit && Math.abs(b.y - this.ky) < 30 && Math.abs(b.x - this.kx) < 38) { b.hit = 1; this.burst(this.kx, this.ky, "#ff4d6d", 8); this.hurt(); if (this.state !== "play") return; } if (b.y > this.H + 30) this.bd.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, x = this.kx, y = this.ky, i;
      c.strokeStyle = "rgba(255,255,255,0.6)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y + 40); c.quadraticCurveTo(x - 30, y + 200, this.cx - 20, this.H); c.stroke();
      c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x + 30, y); c.lineTo(x, y + 40); c.lineTo(x - 30, y); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(x, y - 40); c.lineTo(x + 30, y); c.lineTo(x, y); c.fill(); c.beginPath(); c.moveTo(x, y + 40); c.lineTo(x - 30, y); c.lineTo(x, y); c.fill();
      for (i = 0; i < 3; i++) { var w = Math.sin(now / 150 + i) * 8; fillR(c, x - 6 + w, y + 48 + i * 18, 12, 6, 3, ["#3ddc84", "#4dc3ff", "#c77dff"][i]); }
      for (i = 0; i < this.bd.length; i++) { var b = this.bd[i], f = Math.sin(now / 50 + i) * 10; c.fillStyle = "#2a2a33"; c.beginPath(); c.moveTo(b.x - 24, b.y - f); c.quadraticCurveTo(b.x - 10, b.y - 8, b.x, b.y + 2); c.quadraticCurveTo(b.x + 10, b.y - 8, b.x + 24, b.y - f); c.lineTo(b.x, b.y + 8); c.fill(); }
      var dn = null; for (i = 0; i < this.bd.length; i++) { var q = this.bd[i]; if (q.y < y && q.y > y - 200 && Math.abs(q.x - x) < 50) dn = q; } if (dn) this.ghost(dn.x < x ? x + 80 : x - 80, y + 120, now);
    }
  });
  regD("barrilete", "Barrilete", "Arrastrá el barrilete de costado para esquivar los pájaros.", "#ff4d6d", Barrilete, "sky");

  /* 134. Cinchada: tocá rápido para tirar de la soga */
  var Cinchada = G("Cinchada", { jz: true,
    init: function () { this.m = 0; this.lv = 0; this.pull = 0; },
    act: function () { this.m -= 0.045; this.pull = 0.1; sfx(250, 0.03, "triangle", 0.04, 1.4); },
    step: function (dt) {
      if (this.pull > 0) this.pull -= dt; var f = 0.16 + this.lv * 0.045 + Math.max(0, Math.sin(this.t * 1.7)) * (0.1 + this.lv * 0.02); this.m += f * dt;
      if (this.m <= -1) { this.good(3, this.cx - 120, this.cy - 120, true); this.lv++; this.m = 0; }
      if (this.m >= 1) { this.hurt(); if (this.state === "play") this.m = 0; }
    },
    draw: function (now) {
      var c = this.ctx, y = this.cy + 40, mid = this.cx - 20 + this.m * 120, i;
      c.fillStyle = "rgba(255,255,255,0.4)"; c.fillRect(this.cx - 140, y - 70, 4, 140); c.fillRect(this.cx + 100, y - 70, 4, 140);
      c.strokeStyle = "#c8a46a"; c.lineWidth = 8; c.beginPath(); c.moveTo(0, y); c.lineTo(this.W, y); c.stroke(); dot(c, mid, y, 12, "#ff4d6d");
      var lx = mid - 110 - (this.pull > 0 ? 8 : 0); c.save(); c.translate(lx, y + 10); c.rotate(-0.3); kid(c, 0, 0, "#4dc3ff", 16); c.restore(); kid(c, lx - 46, y + 14, "#4dc3ff", 14);
      var rx = mid + 110; c.save(); c.translate(rx, y + 10); c.rotate(0.3); kid(c, 0, 0, "#ff9f1c", 16 + this.lv); c.restore(); kid(c, rx + 46, y + 14, "#ff9f1c", 14);
      this.ghost(this.cx - 20, y + 150, now);
    }
  });
  regD("cinchada", "Cinchada", "Tocá rápido para que tu equipo tire de la soga.", "#4dc3ff", Cinchada, "farm");

  /* 135. Planta carnívora: tocá cuando la mosca pasa entre las mandíbulas */
  var Carnivora = G("Carnivora", { jz: true,
    init: function () { this.px = this.cx - 20; this.py = this.cy + 20; this.snap = 0; this.cd = 0; this.fly(); },
    fly: function () { this.fa = rnd(0, TAU); this.fr = rnd(70, 150); this.fw = rnd(1.6, 2.4) * (Math.random() < 0.5 ? 1 : -1) * (1 + Math.min(1, this.score * 0.04)); this.ft = 0; },
    fpos: function () { var r = this.fr + Math.sin(this.ft * 2.3) * this.fr * 0.9; return { x: this.px + Math.cos(this.fa) * r, y: this.py - 30 + Math.sin(this.fa) * r * 0.7 }; },
    act: function () { if (this.cd > 0) return; this.snap = 0.18; this.cd = 0.4; var f = this.fpos(), d = Math.hypot(f.x - this.px, f.y - this.py + 30); if (d < 40) { this.good(1, this.px, this.py - 110, d < 14); this.fly(); } else this.hurt(); },
    step: function (dt) { if (this.snap > 0) this.snap -= dt; if (this.cd > 0) this.cd -= dt; this.fa += this.fw * dt; this.ft += dt; },
    draw: function (now) {
      var c = this.ctx, x = this.px, y = this.py, o = this.snap > 0 ? 0.05 : 0.6, f = this.fpos();
      c.strokeStyle = "#2fb36b"; c.lineWidth = 10; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 30, y + 120, x, this.H); c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.25)"; c.setLineDash([4, 6]); c.lineWidth = 2; c.beginPath(); c.arc(x, y - 30, 40, 0, TAU); c.stroke(); c.setLineDash([]);
      c.save(); c.translate(x, y); c.rotate(-o); c.fillStyle = "#3ddc84"; c.beginPath(); c.arc(0, 0, 50, PI, TAU); c.fill(); c.fillStyle = "#ff5fa2"; c.beginPath(); c.arc(0, 0, 40, PI, TAU); c.fill(); c.fillStyle = "#fff"; for (var i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-44 + i * 16, 0); c.lineTo(-38 + i * 16, -10); c.lineTo(-32 + i * 16, 0); c.fill(); } c.restore();
      c.save(); c.translate(x, y); c.rotate(o); c.scale(1, -1); c.fillStyle = "#3ddc84"; c.beginPath(); c.arc(0, 0, 50, PI, TAU); c.fill(); c.fillStyle = "#ff5fa2"; c.beginPath(); c.arc(0, 0, 40, PI, TAU); c.fill(); c.restore();
      var w = Math.sin(now / 25) * 4; c.fillStyle = "rgba(220,240,255,0.8)"; c.beginPath(); c.ellipse(f.x - 4, f.y - 7, 6, 3 + w * 0.3, -0.5, 0, TAU); c.ellipse(f.x + 4, f.y - 7, 6, 3 - w * 0.3, 0.5, 0, TAU); c.fill(); dot(c, f.x, f.y, 6, "#2a2a33");
      this.ghost(x, y + 140, now);
    }
  });
  regD("carnivora", "Planta carnívora", "Tocá cuando la mosca pasa por el círculo, entre las mandíbulas.", "#3ddc84", Carnivora, "garden");

  /* 136. Bolsa de boxeo: tocá cuando la bolsa vuelve hacia tu guante */
  var Bolsa = G("Bolsa", { jz: true,
    init: function () { this.hx = this.cx + 40; this.hy = this.pt + 80; this.L = this.cy + 20 - this.hy; this.a = 0.5; this.av = 0; this.punch = 0; this.cd = 0; this.fx = this.hx + Math.sin(-0.28) * this.L - 46; },
    bx: function () { return this.hx + Math.sin(this.a) * this.L; },
    act: function () { if (this.cd > 0) return; this.cd = 0.3; this.punch = 0.15; if (this.a < -0.12) { var p = this.a < -0.22 && this.a > -0.34; this.av = 2.4 + Math.min(1.4, this.score * 0.05); this.good(1, this.fx + 30, this.cy - 40, p); S.thump(true); } else this.hurt(); },
    step: function (dt) { if (this.punch > 0) this.punch -= dt; if (this.cd > 0) this.cd -= dt; this.av += -7 * Math.sin(this.a) * dt; this.a += this.av * dt; if (this.a < -0.42) { this.a = -0.42; this.av = 2.2; this.hurt(); } },
    draw: function (now) {
      var c = this.ctx, bx = this.bx(), by = this.hy + Math.cos(this.a) * this.L;
      c.fillStyle = "rgba(255,255,255,0.08)"; c.fillRect(this.hx + Math.sin(-0.42) * this.L - 40, this.cy - 120, Math.sin(0.3) * this.L, 200);
      c.strokeStyle = "#c9ccd6"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.hx, this.hy); c.lineTo(bx, by - 90); c.stroke();
      c.save(); c.translate(bx, by); c.rotate(-this.a); fillR(c, -40, -90, 80, 180, 30, "#ff4d6d"); c.fillStyle = "#c83a55"; c.fillRect(-40, -60, 80, 10); c.fillRect(-40, 50, 80, 10); c.restore();
      var gx = this.fx + (this.punch > 0 ? 30 : 0); kid(c, this.fx - 60, this.cy + 60, "#4dc3ff", 18); c.strokeStyle = "#ffcc99"; c.lineWidth = 10; c.beginPath(); c.moveTo(this.fx - 50, this.cy + 10); c.lineTo(gx, this.cy - 10); c.stroke(); dot(c, gx + 6, this.cy - 10, 20, "#ff4d6d");
      this.ghost(this.cx - 20, this.H - this.pb - 50, now);
    }
  });
  regD("bolsa", "Bolsa de boxeo", "Tocá cuando la bolsa vuelve hasta tu guante.", "#ff4d6d", Bolsa, "arcade");

  /* 137. Rana saltarina: tocá para saltar y comerte la mosca que pasa arriba */
  var Saltarana = G("Saltarana", { jz: true,
    init: function () { this.fx = this.cx - 20; this.gy = this.H - this.pb - 120; this.jt = 0; this.mo = null; this.next(); },
    next: function () { var L = Math.random() < 0.5; this.mo = { x: L ? -20 : this.W - 40, d: L ? 1 : -1, y: this.gy - 200, v: rnd(120, 170) * (1 + Math.min(1.2, this.score * 0.04)) }; },
    act: function () { if (this.jt > 0) return; this.jt = 0.6; this.ate = 0; sfx(400, 0.06, "sine", 0.05, 1.8); },
    step: function (dt) {
      var m = this.mo; m.x += m.d * m.v * dt;
      if (this.jt > 0) { var pj = this.jt; this.jt -= dt; var y = this.gy - Math.sin((1 - Math.max(0, this.jt) / 0.6) * PI) * 200; if (!this.ate && Math.abs(m.x - this.fx) < 34 && Math.abs(y - m.y) < 40) { this.ate = 1; this.good(1, this.fx, m.y - 40, Math.abs(m.x - this.fx) < 10); this.next(); } if (this.jt <= 0 && !this.ate) this.hurt(); }
      if ((m.d > 0 && m.x > this.W) || (m.d < 0 && m.x < -40)) { this.hurt(); if (this.state === "play") this.next(); }
    },
    draw: function (now) {
      var c = this.ctx, x = this.fx, gy = this.gy, y = this.jt > 0 ? gy - Math.sin((1 - this.jt / 0.6) * PI) * 200 : gy, m = this.mo;
      c.fillStyle = "rgba(77,195,255,0.35)"; c.fillRect(0, gy + 30, this.W, this.H); c.fillStyle = "#2fb36b"; c.beginPath(); c.ellipse(x, gy + 34, 60, 16, 0, 0, TAU); c.fill();
      c.fillStyle = "#3ddc84"; c.beginPath(); c.ellipse(x, y + 10, 30, 22, 0, 0, TAU); c.fill(); dot(c, x - 14, y - 12, 10, "#3ddc84"); dot(c, x + 14, y - 12, 10, "#3ddc84"); dot(c, x - 14, y - 12, 5, "#fff"); dot(c, x + 14, y - 12, 5, "#fff"); dot(c, x - 14, y - 12, 2.5, "#222"); dot(c, x + 14, y - 12, 2.5, "#222");
      c.strokeStyle = "rgba(255,255,255,0.3)"; c.setLineDash([5, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(x, gy - 30); c.lineTo(x, gy - 220); c.stroke(); c.setLineDash([]);
      var w = Math.sin(now / 25) * 4; c.fillStyle = "rgba(220,240,255,0.8)"; c.beginPath(); c.ellipse(m.x - 4, m.y - 7, 7, 3 + w * 0.3, -0.5, 0, TAU); c.ellipse(m.x + 4, m.y - 7, 7, 3 - w * 0.3, 0.5, 0, TAU); c.fill(); dot(c, m.x, m.y, 7, "#2a2a33");
      if (this.jt <= 0) this.ghost(x + 70, gy + 40, now);
    }
  });
  regD("saltarana", "Rana saltarina", "Tocá para que la rana salte y se coma la mosca que pasa arriba.", "#3ddc84", Saltarana, "sea");

  /* 138. Al tacho: tocá para tirar el papel cuando el tacho va a pasar abajo */
  var Tacho = G("Tacho", { jz: true,
    init: function () { this.px = this.cx - 20; this.py = this.pt + 120; this.ty = this.H - this.pb - 90; this.tx = 40; this.td = 1; this.pp = null; },
    act: function () { if (this.pp) return; this.pp = { y: this.py, v: 0 }; sfx(300, 0.05, "triangle", 0.04, 1.2); },
    step: function (dt) {
      var v = 140 * (1 + Math.min(1.3, this.score * 0.05)); this.tx += this.td * v * dt; if (this.tx > this.W - 100) { this.tx = this.W - 100; this.td = -1; } if (this.tx < 40) { this.tx = 40; this.td = 1; }
      if (this.pp) { var p = this.pp; p.v += 1400 * dt; p.y += p.v * dt; if (p.y >= this.ty - 40) { var e = Math.abs(this.tx - this.px); this.pp = null; if (e < 34) this.good(1, this.tx, this.ty - 80, e < 10); else { this.burst(this.px, this.ty, "#f4f4f8", 6); this.hurt(); } } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      c.fillStyle = "#c8873d"; c.fillRect(0, this.ty + 40, this.W, 80);
      fillR(c, this.tx - 36, this.ty - 40, 72, 84, 8, "#3ddc84"); c.fillStyle = "#2fb36b"; c.fillRect(this.tx - 40, this.ty - 46, 80, 10); for (i = -1; i <= 1; i++) c.fillRect(this.tx + i * 18 - 3, this.ty - 26, 6, 56);
      var y = this.pp ? this.pp.y : this.py; dot(c, this.px, y, 16, "#f4f4f8"); c.strokeStyle = "#c9ccd6"; c.lineWidth = 2; c.beginPath(); c.moveTo(this.px - 10, y - 4); c.lineTo(this.px + 6, y + 6); c.moveTo(this.px - 4, y + 10); c.lineTo(this.px + 10, y - 6); c.stroke();
      if (!this.pp) { kid(c, this.px + 40, this.py + 30, "#c77dff", 13); c.strokeStyle = "rgba(255,255,255,0.3)"; c.setLineDash([5, 8]); c.beginPath(); c.moveTo(this.px, this.py + 20); c.lineTo(this.px, this.ty - 50); c.stroke(); c.setLineDash([]); this.ghost(this.cx - 20, this.ty + 80, now); }
    }
  });
  regD("tacho", "Al tacho", "Tocá para tirar el papel cuando el tacho va a pasar abajo.", "#3ddc84", Tacho, "city");

  /* 139. Vóley: tocá cuando la pelota baja a tus manos */
  var Voley = G("Voley", { jz: true,
    init: function () { this.mx = this.W * 0.3; this.hy = this.cy + 40; this.serve(); },
    serve: function () { this.T = Math.max(0.8, 1.3 - this.score * 0.02); this.t0 = 0; this.from = this.W - 120; this.res = 0; },
    pos: function () { var k = this.t0 / this.T; return { x: this.from + (this.mx - this.from) * k, y: this.hy - Math.sin(k * PI) * 260 + (k > 1 ? (k - 1) * 400 : 0) }; },
    act: function () { if (this.res) return; var k = this.t0 / this.T; if (k > 0.86 && k < 1.08) { this.res = 0.5; this.good(1, this.mx, this.hy - 60, k > 0.94 && k < 1.02); sfx(500, 0.06, "square", 0.05, 1.4); } else { this.res = 0.5; this.hurt(); } },
    step: function (dt) { if (this.res) { this.res -= dt; if (this.res <= 0 && this.state === "play") this.serve(); return; } this.t0 += dt; if (this.t0 / this.T > 1.2) { this.res = 0.4; this.hurt(); } },
    draw: function (now) {
      var c = this.ctx, i;
      c.fillStyle = "#e8c98a"; c.fillRect(0, this.hy + 60, this.W, 100); c.fillStyle = "#e6e8ee"; c.fillRect(this.cx - 22, this.hy - 120, 4, 180); c.strokeStyle = "#e6e8ee"; c.lineWidth = 1; for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(this.cx - 20, this.hy - 120 + i * 12); c.lineTo(this.cx - 20, this.hy - 120 + i * 12); c.stroke(); } fillR(c, this.cx - 26, this.hy - 124, 12, 60, 2, "rgba(255,255,255,0.5)");
      kid(c, this.mx, this.hy + 40, "#ff4d6d", 16); c.strokeStyle = "#ffcc99"; c.lineWidth = 7; c.beginPath(); c.moveTo(this.mx - 8, this.hy + 10); c.lineTo(this.mx, this.hy - 14); c.lineTo(this.mx + 8, this.hy + 10); c.stroke();
      kid(c, this.W - 120, this.hy + 40, "#4dc3ff", 16);
      c.strokeStyle = "rgba(255,255,255,0.35)"; c.lineWidth = 3; c.beginPath(); c.arc(this.mx, this.hy - 20, 30, 0, TAU); c.stroke();
      var p = this.res && this.t0 / this.T < 1.1 ? { x: this.mx, y: this.hy - 20 - (0.5 - this.res) * 300 } : this.pos(); dot(c, p.x, p.y, 16, "#f4f4f8"); c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, 16, 0.4, 2.2); c.stroke();
      if (!this.res) this.ghost(this.mx, this.hy + 110, now);
    }
  });
  regD("voley", "Vóley", "Tocá cuando la pelota llega al círculo de tus manos.", "#f4f4f8", Voley, "beach");

  /* 140. Regadera: arrastrá la regadera sobre la planta que se está secando */
  var Regadera = G("Regadera", { jz: true, ctl: "drag",
    init: function () { this.rx = this.cx - 20; this.tx = this.rx; this.gy = this.H - this.pb - 80; this.pl = []; for (var i = 0; i < 4; i++) this.pl.push({ x: 50 + i * (this.W - 160) / 3, w: rnd(0.4, 0.9), sec: 0 }); },
    drag: function (x) { this.tx = clamp(x, 40, this.W - 100); },
    step: function (dt) {
      var m = 600 * dt; this.rx += clamp(this.tx - this.rx, -m, m); var k = 1 + Math.min(1.2, this.t * 0.012);
      for (var i = 0; i < this.pl.length; i++) { var p = this.pl[i]; if (Math.abs(p.x - this.rx) < 36) { p.w = Math.min(1, p.w + dt * 0.9); p.sec += dt; if (p.sec > 0.6) { p.sec = 0; if (p.w < 1) this.add(1); } } else p.w -= dt * (0.08 + i * 0.015) * k;
        if (p.w <= 0) { this.burst(p.x, this.gy - 40, "#c8873d", 8); p.w = 0.6; this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, i, gy = this.gy;
      for (i = 0; i < this.pl.length; i++) { var p = this.pl[i], h = 30 + p.w * 90, col = p.w > 0.5 ? "#3ddc84" : p.w > 0.25 ? "#c8e86a" : "#c8873d"; fillR(c, p.x - 26, gy - 10, 52, 44, 8, "#c8673d"); c.strokeStyle = col; c.lineWidth = 6; c.beginPath(); c.moveTo(p.x, gy - 10); c.quadraticCurveTo(p.x + (1 - p.w) * 30, gy - h / 2, p.x + (1 - p.w) * 40, gy - h); c.stroke(); dot(c, p.x + (1 - p.w) * 40, gy - h, 14, p.w > 0.25 ? "#ff5fa2" : "#8a5a33"); }
      var x = this.rx, y = this.pt + 170; fillR(c, x - 30, y - 20, 60, 40, 10, "#4dc3ff"); c.strokeStyle = "#4dc3ff"; c.lineWidth = 8; c.beginPath(); c.moveTo(x + 20, y + 10); c.lineTo(x + 4, y + 30); c.stroke();
      c.fillStyle = "rgba(120,200,255,0.6)"; for (i = 0; i < 5; i++) { var dy = ((now / 3 + i * 40) % 200); c.fillRect(x - 6 + (i % 2) * 10, y + 30 + dy, 4, 12); }
      var lo = null; for (i = 0; i < this.pl.length; i++) if (!lo || this.pl[i].w < lo.w) lo = this.pl[i]; if (lo && lo.w < 0.4 && Math.abs(lo.x - x) > 30) this.ghost(lo.x, gy + 50, now);
    }
  });
  regD("regadera", "Regadera", "Arrastrá la regadera sobre la planta que se está secando.", "#3ddc84", Regadera, "garden");
