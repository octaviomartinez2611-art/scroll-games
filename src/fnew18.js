  /* ---------- 100 juegos más, tanda 9 (segunda mitad) ---------- */
  /* Fábrica para "arrastrá de costado para agarrar lo bueno y esquivar lo malo" */
  function n2Drag(name, o) {
    return G(name, { jz: true, ctl: "drag",
      init: function () { this.px = this.cx - 20; this.tx = this.px; this.py = this.H - this.pb - (o.py || 120); this.ob = []; this.sp = 0.4; this.sec1 = 0; if (o.init) o.init.call(this); },
      drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
      step: function (dt) {
        var k = 1 + Math.min(1.3, this.t * 0.013), m = (o.speed || 620) * dt; this.px += clamp(this.tx - this.px, -m, m);
        if (o.perSec) { this.sec1 += dt; if (this.sec1 >= 1) { this.sec1 -= 1; this.add(1); } }
        this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(o.every[0], o.every[1]) / k; this.ob.push(o.spawn.call(this, k)); }
        for (var i = this.ob.length - 1; i >= 0; i--) { var b = this.ob[i]; b.t = (b.t || 0) + dt; o.move.call(this, b, dt, k);
          if (!b.done && Math.abs(b.y - this.py) < (o.hy || 26) && Math.abs(b.x - this.px) < (o.hw || 40)) { b.done = 1; if (b.bad) { this.burst(b.x, b.y, "#fff", 8); this.hurt(); if (this.state !== "play") return; } else { this.good(1, b.x, b.y - 30, Math.abs(b.x - this.px) < 10); if (!o.keep) { this.ob.splice(i, 1); continue; } } }
          if (b.y > this.py + 40 && !b.done && !b.bad && o.mustCatch) { b.done = 1; this.hurt(); if (this.state !== "play") return; }
          if (b.y > this.H + 40) this.ob.splice(i, 1); }
      },
      draw: function (now) {
        var c = this.ctx, i; if (o.bg) o.bg.call(this, c, now);
        for (i = 0; i < this.ob.length; i++) if (!(this.ob[i].done && !this.ob[i].bad && !o.keep)) o.draw.call(this, c, this.ob[i], now);
        o.me.call(this, c, this.px, this.py, now);
        var w = null; for (i = 0; i < this.ob.length; i++) { var q = this.ob[i]; if (!q.done && q.y < this.py && (!w || q.y > w.y) && (q.bad ? Math.abs(q.x - this.px) < 60 : true)) w = q; }
        if (w) this.ghost(w.bad ? (w.x < this.px ? this.px + 80 : this.px - 80) : w.x, this.py + 60, now);
      }
    });
  }

  /* 171. Tenis: tocá cuando la pelota llega al tamaño del círculo */
  var Tenis = G("Tenis", { jz: true,
    init: function () { this.rx = this.cx - 20; this.ry = this.H - this.pb - 170; this.serve(); },
    serve: function () { this.T = Math.max(0.7, 1.3 - this.score * 0.02); this.tb = 0; this.fx = this.cx - 20 + rnd(-70, 70); this.res = 0; },
    k: function () { return this.tb / this.T; },
    act: function () { if (this.res) return; var k = this.k(); if (k > 0.84 && k < 1.06) { this.res = 0.4; this.ok = 1; this.good(1, this.rx, this.ry - 80, k > 0.93 && k < 1.02); sfx(600, 0.06, "square", 0.05, 1.4); } else { this.res = 0.5; this.ok = 0; this.hurt(); } },
    step: function (dt) { if (this.res) { this.res -= dt; if (this.res <= 0 && this.state === "play") this.serve(); return; } this.tb += dt; if (this.k() > 1.12) { this.res = 0.5; this.ok = 0; this.hurt(); } },
    draw: function (now) {
      var c = this.ctx, k = Math.min(1.15, this.k()), i;
      c.fillStyle = "#2fb36b"; c.beginPath(); c.moveTo(this.cx - 70, this.pt + 60); c.lineTo(this.cx + 30, this.pt + 60); c.lineTo(this.W - 60, this.H); c.lineTo(-20, this.H); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.cx - 70, this.pt + 60); c.lineTo(-20, this.H); c.moveTo(this.cx + 30, this.pt + 60); c.lineTo(this.W - 60, this.H); c.stroke();
      c.fillStyle = "#e6e8ee"; c.fillRect(this.cx - 110, this.cy - 90, 180, 4); for (i = 0; i < 9; i++) c.fillRect(this.cx - 110 + i * 22, this.cy - 110, 2, 20); c.fillRect(this.cx - 110, this.cy - 112, 180, 3);
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 3; c.beginPath(); c.arc(this.rx, this.ry, 28, 0, TAU); c.stroke();
      var x, y, r; if (this.res && this.ok) { var q = 1 - this.res / 0.4; x = this.rx + (this.fx - this.rx) * q; y = this.ry + (this.pt + 80 - this.ry) * q; r = 28 - 22 * q; } else { x = this.fx + (this.rx - this.fx) * k; y = this.pt + 80 + (this.ry - this.pt - 80) * k; r = 6 + 22 * k; }
      dot(c, x, y, r, "#e8ff5a"); c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * 0.7, -0.6, 0.6); c.stroke();
      c.strokeStyle = "#ff4d6d"; c.lineWidth = 8; c.beginPath(); c.ellipse(this.rx + 70, this.ry + 30, 34, 44, -0.5, 0, TAU); c.stroke(); c.fillStyle = "#3a3a46"; c.save(); c.translate(this.rx + 70, this.ry + 30); c.rotate(-0.5); c.fillRect(-5, 44, 10, 60); c.restore();
      if (!this.res) this.ghost(this.rx, this.ry + 90, now);
    }
  });
  regD("tenis", "Tenis", "Tocá cuando la pelota llega al tamaño del círculo.", "#e8ff5a", Tenis, "court");

  /* 172. Pecera: tocá para tirar comida cuando el pez va a pasar abajo */
  var Pecera = G("Pecera", { jz: true,
    init: function () { this.fx = 60; this.fd = 1; this.fy = this.cy + 140; this.tx0 = this.cx - 20; this.food = null; this.hungry = 0; },
    act: function () { if (this.food) return; this.food = { y: this.pt + 140 }; },
    step: function (dt) {
      var v = 130 * (1 + Math.min(1.3, this.score * 0.05)); this.fx += this.fd * v * dt; if (this.fx > this.W - 100) { this.fx = this.W - 100; this.fd = -1; } if (this.fx < 50) { this.fx = 50; this.fd = 1; }
      this.hungry += dt; if (this.hungry > 5) { this.hungry = 0; this.hurt(); }
      if (this.food) { this.food.y += 420 * dt; if (this.food.y >= this.fy - 10) { var e = Math.abs(this.fx - this.tx0); this.food = null; if (e < 36) { this.hungry = 0; this.good(1, this.tx0, this.fy - 60, e < 10); } else this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.tx0;
      c.fillStyle = "rgba(120,210,255,0.3)"; c.beginPath(); c.arc(this.cx - 20, this.cy + 60, 180, -0.3, PI + 0.3); c.fill(); c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 4; c.beginPath(); c.arc(this.cx - 20, this.cy + 60, 180, -0.3, PI + 0.3); c.stroke();
      c.fillStyle = "#e8c98a"; c.fillRect(this.cx - 160, this.cy + 200, 280, 30);
      c.save(); c.translate(this.fx, this.fy); c.scale(this.fd, 1); c.fillStyle = "#ff9f1c"; c.beginPath(); c.ellipse(0, 0, 28, 18, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-24, 0); c.lineTo(-42, -16); c.lineTo(-42, 16); c.fill(); dot(c, 14, -5, 4, "#fff"); dot(c, 15, -5, 2, "#222"); c.restore();
      var fy = this.food ? this.food.y : this.pt + 140; c.fillStyle = "#c8873d"; for (var i = 0; i < 4; i++) dot(c, x - 6 + (i % 2) * 12, fy + Math.floor(i / 2) * 10, 4, "#c8873d");
      fillR(c, x - 24, this.pt + 90, 48, 40, 8, "#ff4d6d"); c.strokeStyle = "rgba(255,255,255,0.3)"; c.setLineDash([5, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(x, this.pt + 150); c.lineTo(x, this.fy - 20); c.stroke(); c.setLineDash([]);
      fillR(c, 30, this.pt + 30, 120 * Math.max(0, 1 - this.hungry / 5), 10, 5, this.hungry > 3.5 ? "#ff4d6d" : "rgba(255,255,255,0.5)");
      if (!this.food) this.ghost(this.cx - 20, this.H - this.pb - 40, now);
    }
  });
  regD("pecera", "Pecera", "Tocá para tirar la comida cuando el pez va a pasar abajo.", "#ff9f1c", Pecera, "sea");

  /* 173. Ascensor: tocá para pasar cuando las puertas están abiertas */
  var Ascensor = G("Ascensor", { jz: true,
    init: function () { this.dx = this.cx + 30; this.ph = 0; this.run = null; this.kx = 50; },
    open: function (p) { var q = (p % 2.2) / 2.2; return q < 0.15 ? q / 0.15 : q < 0.45 ? 1 : q < 0.6 ? 1 - (q - 0.45) / 0.15 : 0; },
    act: function () { if (this.run) return; this.run = { t: 0 }; },
    step: function (dt) {
      this.ph += dt * (1 + Math.min(1.2, this.score * 0.05));
      if (this.run) { this.run.t += dt; var x = this.kx + (this.dx - this.kx) * Math.min(1, this.run.t / 0.35); if (this.run.t >= 0.35 && !this.run.done) { this.run.done = 1; if (this.open(this.ph) > 0.7) { this.good(1, this.dx, this.cy - 120, this.open(this.ph) > 0.98); this.run.ok = 1; } else { this.burst(this.dx - 30, this.cy, "#fff", 8); this.hurt(); } } if (this.run.t > 0.7) this.run = null; }
    },
    draw: function (now) {
      var c = this.ctx, x = this.dx, y = this.cy, o = this.open(this.ph);
      fillR(c, x - 80, y - 150, 160, 260, 6, "#5a5f6e"); fillR(c, x - 66, y - 136, 132, 232, 4, "#ffe27a"); fillR(c, x - 66, y - 136, 66 - o * 60, 232, 2, "#c9ccd6"); fillR(c, x + o * 60, y - 136, 66 - o * 60, 232, 2, "#c9ccd6");
      dot(c, x, y - 170, 10, o > 0.7 ? "#3ddc84" : "#ff4d6d");
      var kx = this.run ? this.kx + (x - this.kx) * Math.min(1, this.run.t / 0.35) : this.kx; c.globalAlpha = this.run && this.run.ok && this.run.t > 0.35 ? 0.5 : 1; kid(c, kx, y + 60, "#4dc3ff", 15); c.globalAlpha = 1;
      if (!this.run) this.ghost(this.cx - 20, y + 170, now);
    }
  });
  regD("ascensor", "Ascensor", "Tocá para correr al ascensor cuando las puertas están abiertas.", "#ffe27a", Ascensor, "city");

  /* 174. Autopista: arrastrá el auto para esquivar a los otros */
  regD("autopista", "Autopista", "Arrastrá el auto de costado para esquivar a los otros.", "#ff4d6d", n2Drag("Autopista", { every: [0.75, 1.15], perSec: true, hw: 40, hy: 48, py: 130,
    spawn: function (k) { var lanes = 4, l = ri(0, lanes); return { x: 50 + (l + 0.5) * (this.W - 140) / lanes, y: this.pt - 50, v: 230 * Math.min(1.6, k), bad: true, col: ["#4dc3ff", "#ffd23f", "#c77dff", "#3ddc84"][ri(0, 4)] }; },
    move: function (b, dt) { b.y += b.v * dt; },
    draw: function (c, b) { fillR(c, b.x - 20, b.y - 34, 40, 68, 10, b.col); fillR(c, b.x - 14, b.y + 6, 28, 16, 4, "#bfe9f2"); },
    bg: function (c, now) { c.fillStyle = "#5a5f6e"; c.fillRect(40, 0, this.W - 120, this.H); c.fillStyle = "#fff"; for (var l = 1; l < 4; l++) for (var y = -40; y < this.H; y += 60) c.fillRect(40 + l * (this.W - 120) / 4 - 2, y + (now / 3) % 60, 4, 30); },
    me: function (c, x, y) { fillR(c, x - 20, y - 34, 40, 68, 10, "#ff4d6d"); fillR(c, x - 14, y - 22, 28, 16, 4, "#bfe9f2"); }
  }), "road");

  /* 175. Ovejero: arrastrá al perro para que las ovejas no se caigan */
  var Ovejero = G("Ovejero", { jz: true, ctl: "drag",
    init: function () { this.dx = this.cx - 20; this.tx = this.dx; this.ly = this.H - this.pb - 120; this.sh = [this.mk()]; this.nx = 5; },
    mk: function () { return { x: rnd(60, this.W - 120), y: this.pt + 100, vx: rnd(-40, 40), vy: rnd(40, 70) }; },
    drag: function (x) { this.tx = clamp(x, 40, this.W - 100); },
    step: function (dt) {
      var m = 640 * dt; this.dx += clamp(this.tx - this.dx, -m, m); var k = 1 + Math.min(1, this.t * 0.01);
      if (this.score >= this.nx && this.sh.length < 3) { this.sh.push(this.mk()); this.nx += 10; }
      for (var i = 0; i < this.sh.length; i++) { var s = this.sh[i]; s.x += s.vx * dt; s.y += s.vy * k * dt; if (s.x < 40 || s.x > this.W - 100) s.vx = -s.vx; if (s.y < this.pt + 80) s.vy = Math.abs(s.vy);
        if (s.vy > 0 && Math.abs(s.y - this.ly) < 26 && Math.abs(s.x - this.dx) < 52) { s.vy = -rnd(90, 140); s.vx = rnd(-60, 60) + (s.x - this.dx); this.good(1, s.x, s.y - 40, Math.abs(s.x - this.dx) < 12); }
        if (s.y > this.ly + 60) { this.burst(s.x, this.ly + 60, "#f4f4f8", 8); this.sh[i] = this.mk(); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      c.fillStyle = "#2fb36b"; c.fillRect(0, 0, this.W, this.ly + 50); c.fillStyle = "#17121f"; c.fillRect(0, this.ly + 50, this.W, this.H);
      for (i = 0; i < this.sh.length; i++) { var s = this.sh[i]; sheep(c, s.x, s.y, 0.9); }
      var x = this.dx, y = this.ly; fillR(c, x - 30, y - 12, 60, 26, 12, "#3a2418"); dot(c, x + 28, y - 16, 14, "#3a2418"); fillR(c, x + 30, y - 28, 8, 16, 4, "#3a2418"); dot(c, x + 32, y - 18, 3, "#fff"); fillR(c, x - 10, y - 12, 26, 26, 10, "#f4f4f8"); c.fillStyle = "#3a2418"; c.fillRect(x - 26, y + 10, 8, 14); c.fillRect(x + 18, y + 10, 8, 14);
      var lo = null; for (i = 0; i < this.sh.length; i++) if (this.sh[i].vy > 0 && (!lo || this.sh[i].y > lo.y)) lo = this.sh[i]; if (lo && Math.abs(lo.x - x) > 40) this.ghost(lo.x, y + 50, now);
    }
  });
  regD("ovejero", "Ovejero", "Arrastrá al perro para que las ovejas no se caigan al pozo.", "#3a2418", Ovejero, "farm");

  /* 176. Chorro: tocá rápido para que el agua mantenga la pelota arriba */
  var Chorro = G("Chorro", { jz: true,
    init: function () { this.h = 0.6; this.sec1 = 0; this.pump = 0; },
    act: function () { this.h = Math.min(1.15, this.h + 0.06); this.pump = 0.1; sfx(300 + this.h * 300, 0.03, "sine", 0.03, 1.2); },
    step: function (dt) {
      if (this.pump > 0) this.pump -= dt; this.h -= dt * (0.22 + Math.min(0.4, this.t * 0.006));
      this.sec1 += dt; if (this.sec1 >= 1) { this.sec1 -= 1; this.add(1); }
      if (this.h < 0.15) { this.burst(this.cx - 20, this.H - this.pb - 120, "#4dc3ff", 8); this.hurt(); if (this.state === "play") this.h = 0.6; }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, base = this.H - this.pb - 100, top = base - this.h * 420, w = Math.sin(now / 50) * 3;
      c.fillStyle = "rgba(77,195,255,0.5)"; c.fillRect(20, base, this.W - 100, 60); fillR(c, x - 20, base - 20, 40, 30, 6, "#7d8494");
      c.fillStyle = "rgba(120,210,255,0.85)"; c.beginPath(); c.moveTo(x - 10, base - 20); c.lineTo(x - 16 + w, top + 10); c.lineTo(x + 16 + w, top + 10); c.lineTo(x + 10, base - 20); c.fill(); dot(c, x + w, top + 10, 18, "rgba(200,240,255,0.9)");
      dot(c, x + w, top - 16, 20, "#ff4d6d"); c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.arc(x + w, top - 16, 20, -2.5, -0.6); c.stroke();
      c.strokeStyle = "rgba(255,77,109,0.5)"; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(30, base - 0.15 * 420); c.lineTo(this.W - 90, base - 0.15 * 420); c.stroke(); c.setLineDash([]);
      this.ghost(x + 70, base + 30, now);
    }
  });
  regD("chorro", "Chorro", "Tocá rápido para que el chorro mantenga la pelota arriba.", "#4dc3ff", Chorro, "garden");

  /* 177. Largada: tocá apenas se apagan las luces rojas */
  var Largada = G("Largada", { jz: true,
    init: function () { this.round(); },
    round: function () { this.on = 0; this.lt = 0; this.go = 0; this.rt = 0; this.res = 0; this.wait = rnd(0.8, 2.2); },
    act: function () { if (this.res) return; if (this.go) { var t = this.rt, p = t < 0.3 ? 3 : t < 0.45 ? 2 : 1; this.res = 0.9; this.good(p, this.cx - 20, this.cy - 140, p === 3); } else { this.res = 0.9; this.hurt(); } },
    step: function (dt) {
      if (this.res) { this.res -= dt; this.carX = (this.carX || 0) + (this.go ? 900 : 0) * dt; if (this.res <= 0 && this.state === "play") { this.carX = 0; this.round(); } return; }
      if (this.go) { this.rt += dt; if (this.rt > 0.75) { this.res = 0.9; this.go = 0; this.hurt(); } return; }
      this.lt += dt; if (this.on < 5) { if (this.lt > 0.45) { this.lt = 0; this.on++; sfx(300, 0.08, "square", 0.05, 1); } } else { this.wait -= dt; if (this.wait <= 0) { this.go = 1; this.rt = 0; sfx(900, 0.1, "square", 0.06, 1); vib(30); } }
    },
    draw: function (now) {
      var c = this.ctx, x = this.cx - 20, y = this.pt + 140, i;
      fillR(c, x - 130, y - 40, 260, 80, 14, "#2a2a33"); for (i = 0; i < 5; i++) dot(c, x - 100 + i * 50, y, 18, this.on > i && !this.go ? "#ff4d6d" : "#3a3a46");
      c.fillStyle = "#5a5f6e"; c.fillRect(0, this.cy + 60, this.W, 140); for (i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#fff" : "#222"; c.fillRect(i * 20, this.cy + 60, 20, 20); }
      var cx2 = 60 + (this.carX || 0); fillR(c, cx2 - 40, this.cy + 110, 90, 30, 10, "#ff4d6d"); fillR(c, cx2 - 10, this.cy + 98, 30, 16, 6, "#2a2a33"); dot(c, cx2 - 22, this.cy + 142, 12, "#17121f"); dot(c, cx2 + 34, this.cy + 142, 12, "#17121f");
      if (this.go && !this.res) this.ghost(x, this.cy + 230, now);
    }
  });
  regD("largada", "Largada", "Esperá. Tocá apenas se apagan las luces rojas.", "#ff4d6d", Largada, "road");

  /* 178. Mono: arrastrá al mono para agarrar bananas, esquivá los cocos */
  regD("mono", "Mono", "Arrastrá al mono para agarrar las bananas. Esquivá los cocos.", "#ffd23f", n2Drag("Mono", { every: [0.45, 0.8], hw: 40, py: 110,
    spawn: function () { return { x: rnd(40, this.W - 100), y: this.pt + 80, v: 0, bad: Math.random() < 0.3 }; },
    move: function (b, dt, k) { b.v += 500 * k * dt; b.y += b.v * dt; },
    draw: function (c, b) { if (b.bad) { dot(c, b.x, b.y, 18, "#7a4a22"); dot(c, b.x - 5, b.y - 5, 3, "#3a2418"); dot(c, b.x + 5, b.y - 5, 3, "#3a2418"); } else { c.strokeStyle = "#ffd23f"; c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); c.arc(b.x, b.y - 14, 18, 0.4, 2.6); c.stroke(); c.lineCap = "butt"; } },
    bg: function (c) { c.fillStyle = "#7a4a22"; c.fillRect(0, this.pt + 40, this.W, 20); c.fillStyle = "#3ddc84"; for (var i = 0; i < 8; i++) { c.beginPath(); c.ellipse(i * 60, this.pt + 50, 50, 16, 0.3, 0, TAU); c.fill(); } },
    me: function (c, x, y) { dot(c, x, y, 26, "#8a5a33"); dot(c, x, y + 4, 16, "#e0a95a"); dot(c, x - 22, y - 10, 9, "#8a5a33"); dot(c, x + 22, y - 10, 9, "#8a5a33"); dot(c, x - 7, y - 4, 3, "#222"); dot(c, x + 7, y - 4, 3, "#222"); c.strokeStyle = "#8a5a33"; c.lineWidth = 7; c.beginPath(); c.moveTo(x - 20, y + 10); c.lineTo(x - 34, y - 24); c.moveTo(x + 20, y + 10); c.lineTo(x + 34, y - 24); c.stroke(); }
  }), "forest");

  /* 179. Flotador: arrastrá el flotador para esquivar los troncos */
  regD("flotador", "Flotador", "Arrastrá el flotador de costado para esquivar los troncos.", "#ff4d6d", n2Drag("Flotador", { every: [0.75, 1.15], perSec: true, hw: 62, hy: 28, py: 150,
    spawn: function (k) { return { x: rnd(60, this.W - 120), y: this.pt - 30, v: 180 * Math.min(1.6, k), bad: true }; },
    move: function (b, dt) { b.y += b.v * dt; },
    draw: function (c, b) { fillR(c, b.x - 50, b.y - 14, 100, 28, 14, "#8a5a33"); dot(c, b.x - 50, b.y, 14, "#c89a6a"); dot(c, b.x - 50, b.y, 6, "#8a5a33"); },
    bg: function (c, now) { c.fillStyle = "#2fb36b"; c.fillRect(0, 0, 24, this.H); c.fillRect(this.W - 84, 0, 24, this.H); c.fillStyle = "rgba(255,255,255,0.2)"; for (var i = 0; i < 12; i++) c.fillRect(40 + (i * 73) % (this.W - 140), ((i * 91 + now / 5) % (this.H + 40)) - 20, 26, 3); },
    me: function (c, x, y) { dot(c, x, y, 26, "#ff4d6d"); dot(c, x, y, 12, "rgba(77,195,255,0.8)"); c.fillStyle = "#fff"; c.fillRect(x - 26, y - 4, 10, 8); c.fillRect(x + 16, y - 4, 10, 8); dot(c, x, y - 12, 12, "#ffcc99"); face(c, x, y - 12, 11, 1); }
  }), "forest");

  /* 180. Mariposas: arrastrá la red para atrapar las mariposas */
  regD("mariposas", "Mariposas", "Arrastrá la red de costado para atrapar las mariposas.", "#ff5fa2", n2Drag("Mariposas", { every: [0.6, 1.1], mustCatch: true, hw: 46, py: 140,
    spawn: function () { return { x0: rnd(60, this.W - 120), x: 0, y: this.pt + 40, v: rnd(55, 80), ph: rnd(0, TAU), col: ["#ff5fa2", "#ffd23f", "#4dc3ff", "#c77dff"][ri(0, 4)] }; },
    move: function (b, dt, k) { b.y += b.v * k * dt; b.x = b.x0 + Math.sin(b.t * 2.2 + b.ph) * 50; },
    draw: function (c, b, now) { var f = Math.abs(Math.sin(now / 70 + b.ph)); c.fillStyle = b.col; c.beginPath(); c.ellipse(b.x - 10 * f, b.y, 12 * f + 2, 14, 0, 0, TAU); c.ellipse(b.x + 10 * f, b.y, 12 * f + 2, 14, 0, 0, TAU); c.fill(); fillR(c, b.x - 2, b.y - 10, 4, 20, 2, "#2a2a33"); },
    me: function (c, x, y) { c.strokeStyle = "#c8873d"; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 20); c.lineTo(x + 10, y + 90); c.stroke(); c.strokeStyle = "#e6e8ee"; c.lineWidth = 4; c.beginPath(); c.ellipse(x, y, 40, 14, 0, 0, TAU); c.stroke(); c.fillStyle = "rgba(255,255,255,0.25)"; c.beginPath(); c.moveTo(x - 38, y); c.quadraticCurveTo(x, y + 50, x + 38, y); c.fill(); }
  }), "garden");
