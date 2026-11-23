  /* ---------- 100 juegos más, tanda 8 (segunda mitad) ---------- */

  /* 151. A la luna: tocá para lanzar el cohete cuando la luna va a pasar arriba */
  var Luna = G("Luna", { jz: true,
    init: function () { this.rx = this.cx - 20; this.ox = this.cx - 20; this.oy = this.pt + 190; this.R = 120; this.a = 0; this.w = 1.4; this.rk = null; },
    act: function () { if (this.rk) return; this.rk = { y: this.H - this.pb - 90 }; sfx(200, 0.3, "sawtooth", 0.04, 2.5); },
    step: function (dt) {
      this.a += this.w * dt; var my = this.oy + Math.sin(this.a) * this.R, mx = this.ox + Math.cos(this.a) * this.R;
      if (this.rk) { var p = this.rk.y; this.rk.y -= 700 * dt; var ty = this.oy + this.R; if (p > ty && this.rk.y <= ty) { var d = Math.hypot(mx - this.rx, my - ty); if (d < 34) { this.good(1, mx, my - 40, d < 10); this.burst(mx, my, "#c9ccd6", 8); this.w = Math.min(3.6, this.w + 0.1) * (Math.random() < 0.3 ? -1 : 1); if (Math.abs(this.w) < 1.4) this.w = 1.4; this.rk = null; } } if (this.rk && this.rk.y < this.pt) { this.rk = null; this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, mx = this.ox + Math.cos(this.a) * this.R, my = this.oy + Math.sin(this.a) * this.R;
      c.strokeStyle = "rgba(255,255,255,0.2)"; c.lineWidth = 2; c.beginPath(); c.arc(this.ox, this.oy, this.R, 0, TAU); c.stroke();
      dot(c, this.ox, this.oy, 46, "#4dc3ff"); dot(c, this.ox - 14, this.oy - 10, 16, "#3ddc84"); dot(c, this.ox + 16, this.oy + 14, 12, "#3ddc84");
      dot(c, mx, my, 24, "#c9ccd6"); dot(c, mx - 7, my - 5, 6, "#a8acb8"); dot(c, mx + 8, my + 7, 4, "#a8acb8");
      c.strokeStyle = "rgba(255,255,255,0.35)"; c.setLineDash([6, 10]); c.beginPath(); c.moveTo(this.rx, this.H - this.pb - 120); c.lineTo(this.rx, this.oy + this.R); c.stroke(); c.setLineDash([]); dot(c, this.rx, this.oy + this.R, 6, "rgba(255,255,255,0.4)");
      var y = this.rk ? this.rk.y : this.H - this.pb - 90; fillR(c, this.rx - 12, y - 30, 24, 60, 12, "#f4f4f8"); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(this.rx - 12, y - 18); c.lineTo(this.rx, y - 44); c.lineTo(this.rx + 12, y - 18); c.fill(); c.beginPath(); c.moveTo(this.rx - 12, y + 18); c.lineTo(this.rx - 22, y + 32); c.lineTo(this.rx - 12, y + 30); c.fill(); c.beginPath(); c.moveTo(this.rx + 12, y + 18); c.lineTo(this.rx + 22, y + 32); c.lineTo(this.rx + 12, y + 30); c.fill(); dot(c, this.rx, y - 6, 6, "#4dc3ff");
      if (this.rk) { c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(this.rx - 8, y + 30); c.lineTo(this.rx, y + 56 + Math.sin(now / 30) * 6); c.lineTo(this.rx + 8, y + 30); c.fill(); } else this.ghost(this.rx + 60, this.H - this.pb - 60, now);
    }
  });
  regD("luna", "A la luna", "Tocá para lanzar el cohete cuando la luna va a pasar por el punto.", "#c9ccd6", Luna, "space");

  /* 152. Surf: arrastrá al surfista para quedarte en la ola */
  var Surf = G("Surf", { jz: true, ctl: "drag",
    init: function () { this.sx = this.cx - 20; this.tx = this.sx; this.wx = this.cx - 20; this.wv = 0; this.out = 0; this.sec1 = 0; this.sy = this.cy + 40; },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
    step: function (dt) {
      var m = 560 * dt; this.sx += clamp(this.tx - this.sx, -m, m); var k = 1 + Math.min(1.5, this.t * 0.02);
      this.wv += rnd(-500, 500) * dt * k; this.wv = clamp(this.wv * Math.pow(0.6, dt), -110 * k, 110 * k); this.wx += this.wv * dt; if (this.wx < 70) { this.wx = 70; this.wv = Math.abs(this.wv); } if (this.wx > this.W - 130) { this.wx = this.W - 130; this.wv = -Math.abs(this.wv); }
      if (Math.abs(this.sx - this.wx) < 50) { this.out = 0; this.sec1 += dt; if (this.sec1 >= 1) { this.sec1 -= 1; this.good(1, this.sx, this.sy - 60, Math.abs(this.sx - this.wx) < 12); } } else { this.out += dt; if (this.out > 1) { this.out = 0; this.burst(this.sx, this.sy, "#fff", 10); this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, wx = this.wx, sy = this.sy, i;
      c.fillStyle = "#2a8fd0"; c.beginPath(); c.moveTo(0, sy + 40); for (i = 0; i <= this.W; i += 10) { var d = (i - wx) / 70; c.lineTo(i, sy + 40 - 110 * Math.exp(-d * d)); } c.lineTo(this.W, this.H); c.lineTo(0, this.H); c.fill();
      c.fillStyle = "#f4f4f8"; c.beginPath(); for (i = -60; i <= 60; i += 6) { var d2 = i / 70; c.lineTo(wx + i, sy + 34 - 110 * Math.exp(-d2 * d2)); } c.lineTo(wx + 60, sy + 20); c.lineTo(wx - 60, sy + 20); c.fill();
      c.fillStyle = "rgba(255,255,255,0.15)"; c.fillRect(wx - 50, sy - 90, 100, 130);
      var dd = (this.sx - wx) / 70, y = sy + 30 - 110 * Math.exp(-dd * dd) - 10; c.save(); c.translate(this.sx, y); c.rotate(clamp(-(this.sx - wx) / 120, -0.6, 0.6)); fillR(c, -36, 0, 72, 10, 5, "#ffd23f"); kid(c, 0, -20, "#ff4d6d", 12); c.restore();
      if (Math.abs(this.sx - wx) > 40) this.ghost(wx, sy + 120, now);
    }
  });
  regD("surf", "Surf", "Arrastrá al surfista para quedarte arriba de la ola.", "#2a8fd0", Surf, "beach");

  /* 153. Trepar: tocá rápido para subir la soga antes de que te alcance el agua */
  var Trepar = G("Trepar", { jz: true,
    init: function () { this.h = 0; this.wh = -260; this.mk = 0; this.cl = 0; },
    act: function () { this.h += 22; this.cl = 0.1; sfx(300 + (this.h % 200), 0.03, "triangle", 0.03, 1.3); },
    step: function (dt) {
      if (this.cl > 0) this.cl -= dt; this.wh += (40 + Math.min(300, this.t * 2)) * dt;
      while (this.h - this.mk > 120) { this.mk += 120; this.add(1); }
      if (this.wh >= this.h) { this.burst(this.cx - 20, this.cy, "#4dc3ff", 10); this.hurt(); if (this.state === "play") this.wh = this.h - 260; }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, ky = this.cy + 40, i, off = this.h % 60;
      c.strokeStyle = "#c8a46a"; c.lineWidth = 8; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, this.H); c.stroke(); c.strokeStyle = "#8a6a3a"; c.lineWidth = 2; for (i = -1; i < this.H / 20 + 1; i++) { var yy = i * 20 + (this.h % 20); c.beginPath(); c.moveTo(x - 4, yy); c.lineTo(x + 4, yy + 8); c.stroke(); }
      c.fillStyle = "rgba(255,255,255,0.1)"; for (i = -1; i < 12; i++) c.fillRect(20, i * 80 + (this.h * 0.5) % 80, 30, 8);
      var wy = ky + (this.h - this.wh); if (wy < this.H) { c.fillStyle = "rgba(77,195,255,0.7)"; c.fillRect(0, wy, this.W, this.H - wy); c.fillStyle = "rgba(255,255,255,0.5)"; c.fillRect(0, wy, this.W, 4); }
      var a = this.cl > 0 ? 6 : -6; kid(c, x + 14, ky, "#3ddc84", 13); c.strokeStyle = "#ffcc99"; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 8, ky - 20); c.lineTo(x + 2, ky - 34 + a); c.stroke();
      this.ghost(x + 80, ky + 80, now);
    }
  });
  regD("trepar", "Trepar", "Tocá rápido para subir la soga antes de que te alcance el agua.", "#3ddc84", Trepar, "cave");

  /* 154. Pique: tocá cuando la pelota sube hasta tu mano */
  var Pique = G("Pique", { jz: true,
    init: function () { this.hy = this.cy - 20; this.fy = this.cy + 200; this.y = this.hy + 30; this.v = 600; this.res = 0; },
    act: function () { if (this.res > 0) return; if (this.v < 0 && this.y < this.hy + 60) { this.v = 600 + Math.min(500, this.score * 15); this.good(1, this.cx + 30, this.hy - 40, this.y < this.hy + 25); } else { this.res = 0.5; this.hurt(); } },
    step: function (dt) {
      if (this.res > 0) { this.res -= dt; if (this.res <= 0) { this.y = this.hy + 30; this.v = 600; } return; }
      this.y += this.v * dt; if (this.y >= this.fy) { this.y = this.fy; this.v = -Math.abs(this.v); sfx(120, 0.05, "sine", 0.06, 0.8); }
      if (this.v < 0) { this.v += 300 * dt; if (this.y < this.hy - 30 || this.v >= 0) { this.res = 0.5; this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, i;
      c.fillStyle = "#c8873d"; c.fillRect(0, this.fy + 26, this.W, 80); c.fillStyle = "rgba(0,0,0,0.12)"; c.beginPath(); c.ellipse(x, this.fy + 26, 26, 6, 0, 0, TAU); c.fill();
      c.fillStyle = "rgba(255,255,255,0.1)"; c.fillRect(x - 40, this.hy - 10, 80, 70);
      kid(c, x - 60, this.hy + 60, "#ff4d6d", 22); c.strokeStyle = "#ffcc99"; c.lineWidth = 10; c.beginPath(); c.moveTo(x - 40, this.hy + 20); c.lineTo(x, this.hy - 14); c.stroke(); fillR(c, x - 14, this.hy - 24, 28, 14, 7, "#ffcc99");
      var y = this.res > 0 ? this.fy - (0.5 - this.res) * 0 : this.y, bx = this.res > 0 ? x + (0.5 - this.res) * 300 : x; dot(c, bx, y, 22, "#ff9f1c"); c.strokeStyle = "#7a3a12"; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 22, y); c.lineTo(bx + 22, y); c.moveTo(bx, y - 22); c.lineTo(bx, y + 22); c.stroke();
      this.ghost(x + 70, this.hy + 40, now);
    }
  });
  regD("pique", "Pique", "Tocá cuando la pelota sube hasta tu mano.", "#ff9f1c", Pique, "court");

  /* 155. Red: tocá para bajar la red cuando pasa un pez abajo */
  var Red = G("Red", { jz: true,
    init: function () { this.nx = this.cx - 20; this.wy = this.cy - 40; this.fy = this.cy + 120; this.fs = []; this.sp = 0.3; this.dn = 0; },
    act: function () { if (this.dn > 0) return; this.dn = 0.5; var hit = false; for (var i = this.fs.length - 1; i >= 0; i--) { var f = this.fs[i]; if (Math.abs(f.x - this.nx) < 34) { this.fs.splice(i, 1); this.good(1, this.nx, this.fy - 60, Math.abs(f.x - this.nx) < 10); hit = true; break; } } if (!hit) this.hurt(); },
    step: function (dt) {
      if (this.dn > 0) this.dn -= dt; var k = 1 + Math.min(1.3, this.t * 0.013);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1, 1.7) / k; var L = Math.random() < 0.5; this.fs.push({ x: L ? -30 : this.W - 30, d: L ? 1 : -1, v: rnd(90, 140) * k, col: ["#ff9f1c", "#ffd23f", "#ff5fa2"][ri(0, 3)] }); }
      for (var i = this.fs.length - 1; i >= 0; i--) { var f = this.fs[i]; f.x += f.d * f.v * dt; if ((f.d > 0 && f.x > this.W) || (f.d < 0 && f.x < -50)) { this.fs.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, i, x = this.nx;
      c.fillStyle = "rgba(77,195,255,0.35)"; c.fillRect(0, this.wy, this.W, this.H); fillR(c, -10, this.wy - 40, this.W + 20, 26, 4, "#8a5a33");
      for (i = 0; i < this.fs.length; i++) { var f = this.fs[i]; c.save(); c.translate(f.x, this.fy); c.scale(f.d, 1); c.fillStyle = f.col; c.beginPath(); c.ellipse(0, 0, 26, 13, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-22, 0); c.lineTo(-38, -12); c.lineTo(-38, 12); c.fill(); dot(c, 14, -3, 3, "#222"); c.restore(); }
      var d = this.dn > 0 ? Math.sin((1 - this.dn / 0.5) * PI) : 0, ny = this.wy - 60 + d * (this.fy - this.wy + 60);
      c.strokeStyle = "#e6e8ee"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, this.wy - 120); c.lineTo(x, ny - 20); c.stroke();
      c.strokeStyle = "#ffd23f"; c.lineWidth = 3; c.beginPath(); c.ellipse(x, ny, 36, 12, 0, 0, TAU); c.stroke(); c.beginPath(); for (i = -2; i <= 2; i++) { c.moveTo(x + i * 14, ny); c.lineTo(x + i * 8, ny + 30); } c.stroke();
      c.strokeStyle = "rgba(255,255,255,0.25)"; c.setLineDash([5, 8]); c.beginPath(); c.moveTo(x, ny + 34); c.lineTo(x, this.fy + 40); c.stroke(); c.setLineDash([]);
      this.ghost(x + 70, this.fy + 90, now);
    }
  });
  regD("red", "Red", "Tocá para bajar la red justo cuando pasa un pez abajo.", "#ffd23f", Red, "sea");

  /* 156. Colchón: arrastrá el colchón para atajar a los que saltan */
  var Colchon = G("Colchon", { jz: true, ctl: "drag",
    init: function () { this.mx = this.cx; this.tx = this.mx; this.gy = this.H - this.pb - 70; this.pp = []; this.sp = 0.6; },
    drag: function (x) { this.tx = clamp(x, 60, this.W - 110); },
    step: function (dt) {
      var m = 620 * dt; this.mx += clamp(this.tx - this.mx, -m, m); var k = 1 + Math.min(1.2, this.t * 0.012);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1, 1.7) / k; this.pp.push({ x: 70, y: this.pt + rnd(80, 260), vx: rnd(60, 190), vy: -rnd(50, 150), col: ["#ff4d6d", "#4dc3ff", "#ffd23f", "#c77dff"][ri(0, 4)] }); }
      for (var i = this.pp.length - 1; i >= 0; i--) { var p = this.pp[i]; p.vy += 500 * k * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.x > this.W - 90) { p.x = this.W - 90; p.vx = -Math.abs(p.vx); }
        if (p.y > this.gy - 20) { this.pp.splice(i, 1); if (Math.abs(p.x - this.mx) < 56) { this.good(1, p.x, this.gy - 60, Math.abs(p.x - this.mx) < 14); this.burst(p.x, this.gy - 20, p.col, 4); } else { this.burst(p.x, this.gy, "#fff", 6); this.hurt(); if (this.state !== "play") return; } } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      fillR(c, -10, this.pt + 40, 80, this.H, 0, "#c8673d"); for (i = 0; i < 5; i++) fillR(c, 14, this.pt + 70 + i * 110, 40, 50, 4, "#ffd23f");
      c.fillStyle = "#5a5f6e"; c.fillRect(0, this.gy + 20, this.W, 80);
      for (i = 0; i < this.pp.length; i++) { var p = this.pp[i]; c.save(); c.translate(p.x, p.y); c.rotate(p.vx * 0.003 * (now / 100)); kid(c, 0, 0, p.col, 11); c.restore(); }
      fillR(c, this.mx - 60, this.gy - 16, 120, 34, 12, "#4dc3ff"); c.fillStyle = "rgba(255,255,255,0.4)"; c.fillRect(this.mx - 50, this.gy - 10, 100, 4);
      var lo = null; for (i = 0; i < this.pp.length; i++) if (!lo || this.pp[i].y > lo.y) lo = this.pp[i]; if (lo && Math.abs(lo.x - this.mx) > 50) this.ghost(lo.x, this.gy + 50, now);
    }
  });
  regD("colchon", "Colchón", "Arrastrá el colchón para atajar a los que saltan.", "#4dc3ff", Colchon, "city");

  /* 157. Bajo la ola: tocá para sumergirte justo cuando llega la ola */
  var Sumergir = G("Sumergir", { jz: true,
    init: function () { this.px = this.W * 0.3; this.wy = this.cy + 20; this.wv = []; this.sp = 1; this.dive = 0; this.cd = 0; },
    act: function () { if (this.cd > 0) return; this.cd = 0.55; var near = this.wv.some(function (w) { return !w.done && w.x - this.px < 150 && w.x - this.px > -20; }, this); if (!near) { this.hurt(); return; } this.dive = 0.45; sfx(200, 0.1, "sine", 0.05, 0.6); },
    step: function (dt) {
      if (this.dive > 0) this.dive -= dt; if (this.cd > 0) this.cd -= dt; var k = 1 + Math.min(1.3, this.t * 0.013);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(1.1, 1.9) / k; this.wv.push({ x: this.W + 60, v: rnd(220, 280) * k }); }
      for (var i = this.wv.length - 1; i >= 0; i--) { var w = this.wv[i], p = w.x; w.x -= w.v * dt; if (!w.done && p > this.px && w.x <= this.px) { w.done = 1; if (this.dive > 0) this.good(1, this.px, this.wy - 90, this.dive > 0.15 && this.dive < 0.35); else { this.burst(this.px, this.wy, "#fff", 10); this.hurt(); if (this.state !== "play") return; } } if (w.x < -80) this.wv.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, wy = this.wy;
      c.fillStyle = "#2a8fd0"; c.fillRect(0, wy, this.W, this.H);
      for (i = 0; i < this.wv.length; i++) { var w = this.wv[i]; c.fillStyle = "#4dc3ff"; c.beginPath(); c.moveTo(w.x - 60, wy); c.quadraticCurveTo(w.x - 10, wy - 120, w.x + 30, wy - 110); c.quadraticCurveTo(w.x + 10, wy - 80, w.x + 60, wy); c.fill(); c.fillStyle = "#f4f4f8"; c.beginPath(); c.moveTo(w.x - 10, wy - 105); c.quadraticCurveTo(w.x + 20, wy - 125, w.x + 34, wy - 108); c.quadraticCurveTo(w.x + 14, wy - 104, w.x - 10, wy - 105); c.fill(); }
      var y = wy + (this.dive > 0 ? 60 : 0); c.globalAlpha = this.dive > 0 ? 0.6 : 1; fillR(c, this.px - 40, y - 6, 80, 12, 6, "#ffd23f"); kid(c, this.px, y - 22, "#ff4d6d", 11); c.globalAlpha = 1;
      var n = null; for (i = 0; i < this.wv.length; i++) if (!this.wv[i].done) { n = this.wv[i]; break; } if (n && n.x - this.px < 220) this.ghost(this.px, wy + 140, now);
    }
  });
  regD("sumergir", "Bajo la ola", "Tocá para sumergirte justo cuando llega la ola.", "#4dc3ff", Sumergir, "sea");

  /* 158. Escalada: tocá cuando la mano pasa por la piedra de arriba */
  var Escalada = G("Escalada", { jz: true,
    init: function () { this.by = this.cy + 80; this.hold(); this.ph = 0; this.cl = 0; this.off = 0; },
    hold: function () { this.hx = rnd(this.cx - 120, this.cx + 80); },
    hand: function () { return this.cx - 20 + Math.sin(this.ph) * 120; },
    act: function () { if (this.cl > 0) return; var e = Math.abs(this.hand() - this.hx); if (e < 26) { this.cl = 0.35; this.good(1, this.hx, this.by - 160, e < 8); } else { this.cl = 0.3; this.hurt(); this.cl = 0.3; this.miss = 1; } },
    step: function (dt) { this.ph += (2.2 + Math.min(2.2, this.score * 0.06)) * dt; if (this.cl > 0) { this.cl -= dt; this.off += dt * 300; if (this.cl <= 0) { if (!this.miss) this.hold(); this.miss = 0; } } },
    draw: function (now) {
      var c = this.ctx, i, hx = this.hand(), by = this.by;
      fillR(c, 20, 0, this.W - 100, this.H, 0, "#8a8f9c"); c.fillStyle = "rgba(0,0,0,0.12)"; for (i = 0; i < 14; i++) dot(c, 40 + (i * 61) % (this.W - 140), ((i * 97 + this.off) % (this.H + 40)) - 20, 10, "rgba(0,0,0,0.12)");
      dot(c, this.hx, by - 140, 18, "#ff4d6d"); dot(c, this.hx - 4, by - 144, 6, "#ff8fa3");
      kid(c, this.cx - 20, by, "#ffd23f", 16); c.strokeStyle = "#ffcc99"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(this.cx - 20, by - 34); c.lineTo(hx, by - 140); c.stroke(); c.lineCap = "butt"; dot(c, hx, by - 140, 10, "#ffcc99");
      c.strokeStyle = "#ff4d6d"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.cx - 20, by + 30); c.lineTo(this.cx - 20, this.H); c.stroke();
      this.ghost(this.cx - 20, by + 120, now);
    }
  });
  regD("escalada", "Escalada", "Tocá cuando la mano pasa por la piedra roja.", "#ff4d6d", Escalada, "cave");

  /* 159. Chimenea: tocá para soltar el regalo y que caiga en la chimenea */
  var Chimenea = G("Chimenea", { jz: true,
    init: function () { this.sx = this.W * 0.3; this.sy = this.pt + 120; this.ry = this.H - this.pb - 200; this.hs = []; this.gift = null; this.off = 0; this.gen = 200; },
    act: function () { if (this.gift) return; this.gift = { x: this.sx, y: this.sy + 30, vy: 0 }; },
    step: function (dt) {
      var v = 130 * (1 + Math.min(1.2, this.t * 0.012)), i; this.off += v * dt;
      while (this.gen < this.off + this.W + 100) { this.gen += rnd(170, 260); this.hs.push({ wx: this.gen }); }
      if (this.gift) { var g = this.gift; g.vy += 900 * dt; g.y += g.vy * dt; if (g.y >= this.ry - 40) { var hit = null; for (i = 0; i < this.hs.length; i++) { var cxh = this.hs[i].wx - this.off + 20; if (!this.hs[i].ok && Math.abs(cxh - g.x) < 22) hit = this.hs[i]; } this.gift = null; if (hit) { hit.ok = 1; this.good(1, g.x, this.ry - 80, false); } else { this.burst(g.x, this.ry - 30, "#ff4d6d", 6); this.hurt(); } } }
      for (i = this.hs.length - 1; i >= 0; i--) { var h = this.hs[i]; if (!h.ok && !h.miss && h.wx - this.off + 20 < this.sx - 60) { h.miss = 1; this.hurt(); if (this.state !== "play") return; } if (h.wx - this.off < -100) this.hs.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, i, ry = this.ry;
      for (i = 0; i < this.hs.length; i++) { var x = this.hs[i].wx - this.off; fillR(c, x - 60, ry, 120, 200, 0, ["#c8673d", "#4dc3ff", "#c77dff"][Math.floor(this.hs[i].wx) % 3]); c.fillStyle = "#8a3a2a"; c.beginPath(); c.moveTo(x - 70, ry + 2); c.lineTo(x, ry - 50); c.lineTo(x + 70, ry + 2); c.fill(); fillR(c, x + 6, ry - 70, 28, 50, 2, "#8a3a2a"); fillR(c, x + 2, ry - 76, 36, 10, 2, this.hs[i].ok ? "#3ddc84" : "#f4f4f8"); fillR(c, x - 20, ry + 40, 40, 40, 4, "#ffd23f"); }
      var sx = this.sx, sy = this.sy; fillR(c, sx - 50, sy - 14, 80, 30, 12, "#ff4d6d"); c.strokeStyle = "#ffd23f"; c.lineWidth = 4; c.beginPath(); c.moveTo(sx - 56, sy + 20); c.lineTo(sx + 40, sy + 20); c.stroke(); kid(c, sx - 14, sy - 20, "#ff4d6d", 12); c.fillStyle = "#c8873d"; c.beginPath(); c.ellipse(sx + 60, sy, 20, 12, 0, 0, TAU); c.fill(); dot(c, sx + 76, sy - 10, 8, "#c8873d");
      if (this.gift) { fillR(c, this.gift.x - 12, this.gift.y - 12, 24, 24, 3, "#3ddc84"); c.fillStyle = "#ff4d6d"; c.fillRect(this.gift.x - 2, this.gift.y - 12, 4, 24); } else { fillR(c, sx - 12, sy + 18, 24, 24, 3, "#3ddc84"); c.strokeStyle = "rgba(255,255,255,0.3)"; c.setLineDash([5, 8]); c.beginPath(); c.moveTo(sx, sy + 46); c.lineTo(sx, ry - 80); c.stroke(); c.setLineDash([]); this.ghost(this.cx - 20, this.H - this.pb - 40, now); }
    }
  });
  regD("chimenea", "Chimenea", "Tocá para soltar el regalo justo arriba de la chimenea.", "#3ddc84", Chimenea, "snow");

  /* 160. Sandías: tocá las sandías que tiran para arriba antes de que caigan */
  regD("sandias", "Sandías", "Tocá las sandías antes de que vuelvan a caer.", "#3ddc84", n2Tap("Sandias", { col: "#ff4d6d", every: [0.6, 1.1],
    spawn: function () { var x = rnd(60, this.W - 120); return { x: x, y: this.H - this.pb, vx: (x < this.W / 2 - 30 ? 1 : -1) * rnd(30, 80), vy: -rnd(700, 820), r: 26 }; },
    move: function (b, dt, k) { b.vy += 760 * k * dt; b.x += b.vx * dt; b.y += b.vy * dt * Math.sqrt(k); b.rot = b.t * 3; return !(b.vy > 0 && b.y > this.H - this.pb); },
    draw: function (c, b) { c.save(); c.translate(b.x, b.y); c.rotate(b.rot); c.fillStyle = "#2fb36b"; c.beginPath(); c.ellipse(0, 0, 28, 22, 0, 0, TAU); c.fill(); c.strokeStyle = "#1f8a4e"; c.lineWidth = 4; for (var i = -1; i <= 1; i++) { c.beginPath(); c.ellipse(0, 0, 28, 22 - Math.abs(i) * 8, 0, -1.2 + i * 0.2, 1.2 + i * 0.2); c.stroke(); } c.restore(); }
  }), "garden");
