  /* ---------- 150 juegos nuevos, tanda J ---------- */

  /* J1. Tirar aros: las botellas pasan por el estante; tocá un poco adelante de una botella para embocarle el aro */
  RG("aros", "Tirar aros", "Las botellas pasan por el estante: tocá un poco adelante de una para que el aro caiga justo en el cuello.", "#ff4d6d", G("Aros", { jz: true, real: true,
    init: function () { this.sy = this.H * 0.42; this.bs = []; this.sp = 0; this.rg = null; this.v = 70; this.dirB = -1; for (var i = 0; i < 4; i++) this.bs.push({ x: 60 + i * 95, on: 0, k: i % 3 }); },
    act: function (x) { if (this.rg) return; this.rg = { x0: this.cx - 25, y0: this.H - this.pb - 60, x1: clamp(x, 20, this.W - 80), tm: 0 }; syn("whoosh", 0.3, 1.3); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.013), i; this.sp -= dt;
      for (i = this.bs.length - 1; i >= 0; i--) { var b = this.bs[i]; b.x += this.dirB * this.v * k * dt; if (b.on) b.on += dt; if (b.x < -40 || b.x > this.W + 40 || b.on > 0.9) this.bs.splice(i, 1); }
      var last = this.bs.length ? this.bs[this.bs.length - 1] : null; if (!last || last.x < this.W - 60 - rnd(70, 140)) this.bs.push({ x: this.W + 20, on: 0, k: Math.floor(Math.random() * 3) });
      if (this.rg) { var r = this.rg; r.tm += dt; if (r.tm >= 0.55) { var hit = null, hd = 99; for (i = 0; i < this.bs.length; i++) { var d = Math.abs(this.bs[i].x - r.x1); if (!this.bs[i].on && d < 20 && d < hd) { hd = d; hit = this.bs[i]; } }
          if (hit) { hit.on = 0.001; smp("glass", 0.4, 1.3); syn("ding", 0.25, 1.1); this.good(1, hit.x, this.sy - 90, hd < 7); } else { smp("plate", 0.3, 1.6); syn("crack", 0.2, 1.8); this.hurt(); } this.rg = null; } }
    },
    bottle: function (c, x, y, k) {
      var col = ["#3e9b4f", "#3b6fb5", "#b5543b"][k]; c.fillStyle = col; c.fillRect(x - 13, y - 52, 26, 52); c.beginPath(); c.moveTo(x - 13, y - 52); c.quadraticCurveTo(x - 12, y - 66, x - 5, y - 70); c.lineTo(x + 5, y - 70); c.quadraticCurveTo(x + 12, y - 66, x + 13, y - 52); c.fill(); c.fillRect(x - 5, y - 92, 10, 24);
      c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(x - 9, y - 48, 4, 40); c.fillStyle = "#f2e2c4"; c.fillRect(x - 13, y - 38, 26, 16); c.fillStyle = "#c98a4b"; c.fillRect(x - 6, y - 96, 12, 6);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "sg_bg_wood", 0, 0, W, H, 128); c.fillStyle = "rgba(60,20,10,0.35)"; c.fillRect(0, 0, W, H);
      for (i = 0; i < W; i += 60) { c.fillStyle = i % 120 ? "#ff4d6d" : "#ffffff"; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 60, 0); c.lineTo(i + 30, 50); c.fill(); }
      for (i = 0; i < 9; i++) dot(c, 20 + i * (W - 40) / 8, 62, 5, i % 2 ? "#ffd23f" : "#fff3b0");
      c.fillStyle = "#6b3f22"; c.fillRect(0, this.sy, W, 18); c.fillStyle = "#8a5a33"; c.fillRect(0, this.sy, W, 5); c.fillStyle = "#4a2a14"; c.fillRect(0, this.sy + 18, W, 6);
      for (i = 0; i < this.bs.length; i++) { var b = this.bs[i]; this.bottle(c, b.x, this.sy, b.k); if (b.on) { c.strokeStyle = "#ffd23f"; c.lineWidth = 5; c.beginPath(); c.ellipse(b.x, this.sy - 74 + Math.min(1, b.on * 6) * 10, 16, 5, 0, 0, TAU); c.stroke(); } }
      if (this.rg) { var r = this.rg, u = r.tm / 0.55, x = r.x0 + (r.x1 - r.x0) * u, y = r.y0 + (this.sy - 64 - r.y0) * u - Math.sin(u * PI) * 120, s = 1 - u * 0.55; c.strokeStyle = "#ffd23f"; c.lineWidth = 6 * s + 1; c.beginPath(); c.ellipse(x, y, 32 * s, 11 * s, Math.sin(now / 60) * 0.3, 0, TAU); c.stroke(); }
      else { c.strokeStyle = "#ffd23f"; c.lineWidth = 6; c.beginPath(); c.ellipse(this.cx - 25, H - this.pb - 60, 32, 11, 0, 0, TAU); c.stroke(); }
      c.fillStyle = "#c2563a"; c.fillRect(0, H - this.pb - 20, W, 40); c.fillStyle = "#a8432c"; c.fillRect(0, H - this.pb - 20, W, 6);
      var tgt = null; for (i = 0; i < this.bs.length; i++) if (!this.bs[i].on && this.bs[i].x > 120 && (!tgt || this.bs[i].x < tgt.x)) tgt = this.bs[i]; if (tgt && !this.rg) this.ghost(tgt.x + this.dirB * this.v * 0.55, this.sy - 40, now);
    }
  }), "circus", ["Tocá adelante de la botella", "Embocale el aro", "Perdés si errás"]);

  /* J2. Reflector: la bailarina se mueve por el escenario; arrastrá la luz para que nunca quede a oscuras */
  RG("reflector", "Reflector", "La bailarina se mueve por el escenario: arrastrá la luz de costado para que siempre esté iluminada.", "#ffd23f", G("Reflector", { jz: true, real: true, ctl: "drag",
    init: function () { this.lx = this.cx - 25; this.tx = this.lx; this.px = this.cx - 25; this.pv = 0; this.pg = this.cx - 25; this.pt2 = 0; this.dk = 0; this.tk = 0; this.gy = this.H - this.pb - 120; },
    drag: function (x) { this.tx = clamp(x, 20, this.W - 80); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.012); this.lx += (this.tx - this.lx) * Math.min(1, dt * 14);
      this.pt2 -= dt; if (this.pt2 <= 0) { this.pt2 = rnd(0.6, 1.6) / Math.sqrt(k); this.pg = rnd(40, this.W - 100); if (Math.random() < 0.3) syn("whoosh", 0.12, 1.2); }
      var d = this.pg - this.px; this.pv += (clamp(d * 3, -230 * k, 230 * k) - this.pv) * Math.min(1, dt * 4); this.px += this.pv * dt;
      var lit = Math.abs(this.lx - this.px) < 52;
      if (lit) { this.dk = Math.max(0, this.dk - dt * 2); this.tk += dt; if (this.tk > 1) { this.tk = 0; this.good(1, this.px, this.gy - 140, Math.abs(this.lx - this.px) < 20); syn("crowd", 0.1); } }
      else { this.dk += dt; if (this.dk > 1.4) { this.dk = 0; syn("crowd", 0.25); smp("error", 0.3); this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#1b1424"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#7a1f2e"; for (i = 0; i < W; i += 30) c.fillRect(i, 0, 26, this.gy - 40); c.fillStyle = "#5e1622"; for (i = 0; i < W; i += 30) c.fillRect(i + 18, 0, 8, this.gy - 40);
      c.fillStyle = "#9b2b3c"; c.fillRect(0, 0, W, 70); c.fillStyle = "#ffd23f"; for (i = 0; i < W; i += 40) { c.beginPath(); c.arc(i + 20, 70, 20, 0, PI); c.fill(); }
      c.fillStyle = "#6b3f22"; c.fillRect(0, this.gy - 40, W, 50); c.fillStyle = "#8a5a33"; for (i = 0; i < W; i += 50) c.fillRect(i, this.gy - 40, 3, 50);
      c.fillStyle = "#14101c"; c.fillRect(0, this.gy + 10, W, H); for (i = 0; i < 14; i++) dot(c, 20 + i * 30 + (i % 2) * 10, this.gy + 50 + (i % 3) * 30, 16, "#241c30");
      c.fillStyle = "rgba(0,0,0,0.55)"; c.fillRect(0, 70, W, this.gy - 30);
      c.fillStyle = "rgba(255,240,170,0.22)"; c.beginPath(); c.moveTo(this.lx - 14, 70); c.lineTo(this.lx + 14, 70); c.lineTo(this.lx + 60, this.gy); c.lineTo(this.lx - 60, this.gy); c.fill();
      c.fillStyle = "rgba(255,240,170,0.35)"; c.beginPath(); c.ellipse(this.lx, this.gy - 14, 60, 16, 0, 0, TAU); c.fill();
      var lit = Math.abs(this.lx - this.px) < 52; c.globalAlpha = lit ? 1 : 0.35; person(c, "tn_f_cheer" + (Math.floor(now / 260) % 2), this.px, this.gy - 62, 100, this.pv < 0, Math.sin(now / 200) * 0.08); c.globalAlpha = 1;
      c.fillStyle = "#3a4048"; c.fillRect(this.lx - 18, 60, 36, 22); dot(c, this.lx, 82, 10, "#fff3b0");
      if (this.dk > 0.1) { c.fillStyle = "rgba(255,77,109,0.5)"; c.fillRect(20, this.pt + 90, (W - 110) * Math.min(1, this.dk / 1.4), 6); }
      this.ghostDrag(H - this.pb - 40, now);
    }
  }), "arcade", ["Arrastrá de costado", "Seguila con la luz", "Perdés si queda a oscuras"]);

  /* J3. Gaviotas: bajan en picada a robarte las papas; tocalas para espantarlas */
  RG("gaviotas", "Gaviotas", "Las gaviotas bajan en picada a robarte las papas fritas: tocalas para espantarlas antes de que lleguen.", "#4dc3ff", G("Gaviotas", { jz: true, real: true,
    init: function () { this.fx = this.cx - 25; this.fy = this.H - this.pb - 110; this.gs = []; this.sp = 0.6; this.ru = []; },
    act: function (x, y) { var b = null, bd = 60; for (var i = 0; i < this.gs.length; i++) { var g = this.gs[i]; if (g.run) continue; var d = Math.hypot(g.x - x, g.y - y); if (d < bd) { bd = d; b = g; } } if (b) { b.run = 1; b.vx = (b.x < this.fx ? -1 : 1) * 200; b.vy = -320; syn("squeak", 0.35, 0.55); syn("flap", 0.4); this.good(1, b.x, b.y - 30, b.u > 0.7); } else syn("whoosh", 0.12, 1.6); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.013), i; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.7, 1.3) / k; var sd = Math.random() < 0.5 ? -1 : 1; this.gs.push({ sx: sd < 0 ? -40 : this.W + 40, sy: rnd(this.pt + 40, this.pt + 200), u: 0, sp: rnd(0.38, 0.5) * k, cxo: rnd(-80, 80), run: 0, x: 0, y: 0, vx: 0, vy: 0 }); syn("squeak", 0.15, 0.5); }
      for (i = this.gs.length - 1; i >= 0; i--) { var g = this.gs[i]; if (g.run) { g.x += g.vx * dt; g.y += g.vy * dt; g.vy -= 100 * dt; if (g.y < -60) this.gs.splice(i, 1); continue; }
        g.u += g.sp * dt; var u = Math.min(1, g.u), mx = (g.sx + this.fx) / 2 + g.cxo, my = g.sy - 40; g.x = (1 - u) * (1 - u) * g.sx + 2 * (1 - u) * u * mx + u * u * this.fx; g.y = (1 - u) * (1 - u) * g.sy + 2 * (1 - u) * u * my + u * u * (this.fy - 20); g.dir = this.fx > g.sx ? 1 : -1;
        if (u >= 1) { this.gs.splice(i, 1); syn("squeak", 0.4, 0.45); syn("slurp", 0.3); this.ru.push({ x: this.fx, y: this.fy - 20, vx: g.dir * 180, vy: -260 }); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.ru.length - 1; i >= 0; i--) { var r = this.ru[i]; r.x += r.vx * dt; r.y += r.vy * dt; r.vy -= 60 * dt; if (r.y < -60) this.ru.splice(i, 1); }
    },
    gull: function (c, x, y, dir, now, dive) {
      c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(dive ? 0.35 : -0.2); var f = Math.sin(now / 70) * (dive ? 0.25 : 0.8);
      c.fillStyle = "#b8c2cc"; c.save(); c.rotate(-f); c.beginPath(); c.moveTo(-4, -4); c.quadraticCurveTo(-20, -30, -40, -26); c.lineTo(-6, 2); c.fill(); c.fillStyle = "#3a4048"; c.beginPath(); c.moveTo(-34, -27); c.lineTo(-40, -26); c.lineTo(-30, -20); c.fill(); c.restore();
      c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(0, 0, 24, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-22, -2); c.lineTo(-34, -8); c.lineTo(-32, 4); c.fill(); dot(c, 20, -6, 8, "#ffffff"); dot(c, 23, -8, 2, "#1b1e24");
      c.fillStyle = "#ffb000"; c.beginPath(); c.moveTo(27, -6); c.lineTo(38, -3); c.lineTo(27, -1); c.fill();
      c.fillStyle = "#c8d0d8"; c.save(); c.rotate(f); c.beginPath(); c.moveTo(-2, -2); c.quadraticCurveTo(6, -30, -10, -36); c.lineTo(-10, 0); c.fill(); c.restore(); c.restore();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#9fdcf5"; c.fillRect(0, 0, W, H); art(c, "jp_sun1", W - 130, this.pt + 90, 70); art(c, "jp_cloud", 90, this.pt + 140, 120);
      var sea = this.fy - 80; c.fillStyle = "#2f8fd0"; c.fillRect(0, sea, W, 60); c.fillStyle = "rgba(255,255,255,0.5)"; for (i = 0; i < 8; i++) c.fillRect(((i * 70 + now / 30) % (W + 70)) - 35, sea + 14 + (i % 3) * 14, 30, 3);
      c.fillStyle = "#f2d59a"; c.fillRect(0, sea + 60, W, H); c.fillStyle = "#e3c27f"; for (i = 0; i < 30; i++) c.fillRect((i * 67) % W, sea + 70 + (i * 41) % (H - sea), 6, 3);
      c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(40, sea + 70); c.lineTo(110, sea + 40); c.lineTo(180, sea + 70); c.fill(); c.fillStyle = "#ffffff"; c.fillRect(108, sea + 40, 4, 70);
      var fx = this.fx, fy = this.fy; c.fillStyle = "#ffd23f"; for (i = 0; i < 9; i++) { c.save(); c.translate(fx - 22 + i * 5.5, fy - 20); c.rotate((i - 4) * 0.08); c.fillRect(-3, -26, 6, 30); c.restore(); }
      c.fillStyle = "#e23d3d"; c.beginPath(); c.moveTo(fx - 30, fy - 18); c.lineTo(fx + 30, fy - 18); c.lineTo(fx + 20, fy + 30); c.lineTo(fx - 20, fy + 30); c.fill(); c.fillStyle = "#ffffff"; c.fillRect(fx - 8, fy - 6, 16, 16); c.fillStyle = "#e23d3d"; c.fillRect(fx - 4, fy - 2, 8, 8);
      for (i = 0; i < this.ru.length; i++) { c.fillStyle = "#ffd23f"; c.save(); c.translate(this.ru[i].x, this.ru[i].y); c.rotate(now / 100); c.fillRect(-3, -14, 6, 28); c.restore(); }
      for (i = 0; i < this.gs.length; i++) { var g = this.gs[i]; if (!g.x && !g.y) continue; c.globalAlpha = g.run ? 0.8 : 1; this.gull(c, g.x, g.y, g.run ? (g.vx > 0 ? 1 : -1) : g.dir, now, !g.run && g.u > 0.5); c.globalAlpha = 1; }
      var w = null; for (i = 0; i < this.gs.length; i++) if (!this.gs[i].run && (!w || this.gs[i].u > w.u)) w = this.gs[i]; if (w && w.u > 0.2) this.ghost(w.x, w.y + 10, now);
    }
  }), "beach", ["Tocá la gaviota", "Espantala", "Perdés si te roba las papas"]);

  /* J4. Buzo: mantené para subir a respirar, soltá para bajar a buscar perlas */
  RG("buzo", "Buzo", "Soltá para bajar al fondo y agarrar las perlas de las almejas. Mantené apretado para subir a respirar antes de quedarte sin aire.", "#2f7fb8", G("Buzo", { jz: true, real: true, ctl: "hold",
    init: function () { this.sf = this.pt + 90; this.fl = this.H - this.pb - 70; this.x = this.cx - 25; this.y = this.sf + 10; this.vy = 0; this.vx = 70; this.air = 1; this.sh = []; this.sp = 0.2; this.bb = []; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01), i; this.vy += (this.holding ? -420 : 300) * dt; this.vy = clamp(this.vy, -240, 200); this.y += this.vy * dt;
      if (this.y < this.sf) { this.y = this.sf; this.vy = 0; } if (this.y > this.fl - 20) { this.y = this.fl - 20; this.vy = 0; }
      this.x += this.vx * dt; if (this.x < 40) { this.x = 40; this.vx = Math.abs(this.vx); } if (this.x > this.W - 110) { this.x = this.W - 110; this.vx = -Math.abs(this.vx); }
      if (this.y <= this.sf + 4) { if (this.air < 0.99 && Math.random() < dt * 4) syn("splash", 0.1, 1.5); this.air = Math.min(1, this.air + dt * 0.9); } else { this.air -= dt * 0.09 * k; if (Math.random() < dt * 3) this.bb.push({ x: this.x + (this.vx > 0 ? 18 : -18), y: this.y - 14, r: rnd(3, 6) }); }
      if (this.air <= 0) { syn("splash", 0.4, 0.7); syn("thud", 0.3, 0.6); this.hurt(); if (this.state !== "play") return; this.air = 0.6; this.y = this.sf; this.vy = 0; }
      this.sp -= dt; if (this.sp <= 0 && this.sh.length < 3) { this.sp = rnd(1.5, 2.5); this.sh.push({ x: rnd(50, this.W - 120), op: 0 }); }
      for (i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i]; s.op = Math.min(1, s.op + dt); if (Math.abs(s.x - this.x) < 34 && this.y > this.fl - 50) { this.sh.splice(i, 1); syn("ding", 0.3, 1.4); smp("pop", 0.25, 1.4); this.good(1, s.x, this.fl - 70, false); } }
      for (i = this.bb.length - 1; i >= 0; i--) { this.bb[i].y -= 60 * dt; this.bb[i].x += Math.sin(this.bb[i].y / 10) * 0.5; if (this.bb[i].y < this.sf) this.bb.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#bfe8f7"; c.fillRect(0, 0, W, this.sf); art(c, "jp_cloud", W * 0.3, this.pt + 40, 100);
      for (i = 0; i < 8; i++) { var u = i / 8; c.fillStyle = "rgb(" + Math.round(40 - 30 * u) + "," + Math.round(140 - 90 * u) + "," + Math.round(200 - 110 * u) + ")"; c.fillRect(0, this.sf + (this.fl - this.sf + 80) * u, W, (this.fl - this.sf + 80) / 8 + 1); }
      c.fillStyle = "rgba(255,255,255,0.6)"; for (i = 0; i < W; i += 30) c.fillRect(i + Math.sin(now / 300 + i) * 5, this.sf - 2, 18, 4);
      var bx0 = this.W * 0.75 - 30, by0 = this.sf + 4 + Math.sin(now / 500) * 3; c.fillStyle = "#c2563a"; c.beginPath(); c.moveTo(bx0 - 56, by0 - 22); c.lineTo(bx0 + 56, by0 - 22); c.lineTo(bx0 + 40, by0 + 6); c.lineTo(bx0 - 44, by0 + 6); c.fill(); c.fillStyle = "#ffffff"; c.fillRect(bx0 - 56, by0 - 22, 112, 6); c.fillStyle = "#8a5a33"; c.fillRect(bx0 - 4, by0 - 80, 5, 60); c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(bx0 + 1, by0 - 78); c.lineTo(bx0 + 40, by0 - 28); c.lineTo(bx0 + 1, by0 - 28); c.fill();
      rtile(c, "fs_sand", 0, this.fl, W, H - this.fl, 64); art(c, "fs_weed3", 30, this.fl - 20, 40); art(c, "fs_rock", W - 110, this.fl - 10, 60); art(c, "fs_weed1", W * 0.5, this.fl - 22, 36);
      for (i = 0; i < this.sh.length; i++) { var s = this.sh[i], o = Math.sin(now / 400 + i) * 0.3 + 0.4; c.globalAlpha = s.op; c.fillStyle = "#e7a6b8"; c.beginPath(); c.ellipse(s.x, this.fl + 2, 22, 9, 0, 0, TAU); c.fill(); c.save(); c.translate(s.x - 20, this.fl); c.rotate(-o); c.fillStyle = "#f2c0cf"; c.beginPath(); c.ellipse(20, 0, 22, 9, 0, PI, TAU); c.fill(); c.restore(); dot(c, s.x, this.fl - 3, 6, "#ffffff"); dot(c, s.x - 2, this.fl - 5, 2, "#e8f6ff"); c.globalAlpha = 1; }
      for (i = 0; i < this.bb.length; i++) { c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 1.5; c.beginPath(); c.arc(this.bb[i].x, this.bb[i].y, this.bb[i].r, 0, TAU); c.stroke(); }
      c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 1; c.beginPath(); c.moveTo(this.W * 0.75 - 30, this.sf); c.quadraticCurveTo((this.x + this.W * 0.75) / 2, this.y - 40, this.x, this.y - 6); c.stroke();
      c.save(); c.translate(this.x, this.y); c.scale(this.vx > 0 ? 1 : -1, 1); c.rotate(clamp(this.vy / 500, -0.6, 0.6)); c.globalAlpha = this.fadeA();
      var kk = Math.sin(now / 120) * 6; c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(-40, -4 + kk); c.lineTo(-58, -10 + kk); c.lineTo(-58, 2 + kk); c.fill(); c.beginPath(); c.moveTo(-40, 6 - kk); c.lineTo(-58, 0 - kk); c.lineTo(-58, 12 - kk); c.fill();
      c.fillStyle = "#2b2d33"; c.beginPath(); c.ellipse(-8, 0, 32, 11, 0, 0, TAU); c.fill(); c.fillStyle = "#ffd23f"; c.fillRect(-20, -18, 26, 9); c.fillStyle = "#2b2d33"; dot(c, 26, -2, 10, "#2b2d33"); c.fillStyle = "#9fe3ff"; c.fillRect(26, -8, 10, 9); c.strokeStyle = "#2b2d33"; c.lineWidth = 5; c.beginPath(); c.moveTo(6, 4); c.lineTo(20, 16); c.stroke(); c.restore(); c.globalAlpha = 1;
      c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 24, W - 110, 10); c.fillStyle = this.air < 0.3 ? "#ff4d6d" : "#9fe3ff"; c.fillRect(20, this.pt + 24, (W - 110) * Math.max(0, this.air), 10);
      if (this.air < 0.35) this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "sea", ["Soltá: bajás. Mantené: subís", "Agarrá las perlas", "Perdés si te quedás sin aire"]);

  /* J5. Carga: el avión pasa; tocá para soltar la caja y que caiga en la caja del camión */
  RG("carga", "Carga", "El avión vuela sobre la ruta: tocá para soltar la caja y que caiga justo en la caja del camión.", "#c98a4b", G("Carga", { jz: true, real: true,
    init: function () { this.py = this.pt + 110; this.px = -60; this.pv = 150; this.gy = this.H - this.pb - 80; this.tx = this.W * 0.4; this.tv = 50; this.tt = 1; this.bx = null; this.lt = []; },
    act: function () { if (this.bx || this.px < 20 || this.px > this.W - 70) return; this.bx = { x: this.px, y: this.py + 20, vx: this.pv, vy: 0, a: 0 }; syn("whoosh", 0.3, 0.9); smp("click", 0.3); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.px += this.pv * dt; if (this.px > this.W + 80) { this.px = -80; this.pv = rnd(130, 180) * Math.sqrt(k); }
      this.tt -= dt; if (this.tt <= 0 && !this.bx) { this.tt = rnd(2.5, 4); this.tv = (Math.random() < 0.5 ? -1 : 1) * rnd(20, 45) * k; } this.tx += this.tv * dt; if (this.tx < 60) { this.tx = 60; this.tv = Math.abs(this.tv); } if (this.tx > this.W - 60) { this.tx = this.W - 60; this.tv = -Math.abs(this.tv); }
      if (this.bx) { var b = this.bx; b.vy += 500 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.vx *= Math.pow(0.85, dt); b.a += dt * 1.5;
        var bedY = this.gy - 40; if (b.y > bedY - 14 && b.vy > 0) { if (Math.abs(b.x - (this.tx - 14)) < 34) { this.lt.push({ dx: b.x - this.tx, tm: 0 }); smp("wood", 0.45); syn("thud", 0.3, 1.2); this.good(1, b.x, bedY - 60, Math.abs(b.x - (this.tx - 14)) < 12); this.bx = null; } else if (b.y > this.gy + 6) { smp("wood", 0.5, 0.7); syn("crack", 0.5, 0.7); this.burst(b.x, this.gy, "#c98a4b", 10); this.bx = null; this.hurt(); if (this.state !== "play") return; } } }
      for (i = this.lt.length - 1; i >= 0; i--) { this.lt[i].tm += dt; if (this.lt[i].tm > 1.2) this.lt.splice(i, 1); }
      if (Math.random() < dt * 2) syn("engine", 0.04, 1.6);
    },
    crate: function (c, x, y, a) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = "#c98a4b"; c.fillRect(-14, -14, 28, 28); c.strokeStyle = "#8a5a33"; c.lineWidth = 3; c.strokeRect(-14, -14, 28, 28); c.beginPath(); c.moveTo(-14, -14); c.lineTo(14, 14); c.stroke(); c.restore(); },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colordesert", W, H, 0, "#f7d9a0");
      c.fillStyle = "#4a4f57"; c.fillRect(0, this.gy - 4, W, 50); c.fillStyle = "#ffd23f"; for (i = 0; i < W; i += 60) c.fillRect(i, this.gy + 18, 30, 4); c.fillStyle = "#d9b77a"; c.fillRect(0, this.gy + 46, W, H);
      c.save(); c.translate(this.tx, this.gy - 10); c.scale(this.tv < -1 ? -1 : 1, 1); art(c, "ck_truck", 0, 0, 130); c.restore();
      c.fillStyle = "rgba(255,210,63,0.35)"; c.fillRect(this.tx - 48, this.gy - 46, 68, 6);
      for (i = 0; i < this.lt.length; i++) this.crate(c, this.tx + this.lt[i].dx, this.gy - 54, 0);
      if (this.bx) { var b = this.bx; c.fillStyle = "rgba(0,0,0,0.15)"; c.beginPath(); c.ellipse(b.x, this.gy - 4, 16, 4, 0, 0, TAU); c.fill(); this.crate(c, b.x, b.y, b.a); }
      c.save(); c.translate(this.px, this.py); art(c, "tp_plane" + (1 + Math.floor(now / 80) % 3), 0, 0, 110); c.restore(); if (!this.bx) this.crate(c, this.px, this.py + 26, 0);
      if (!this.bx && this.px > 20) { var T = Math.sqrt(2 * (this.gy - 54 - this.py - 26) / 500), lx = this.px + this.pv * T * 0.93, tx2 = this.tx + this.tv * T - 14; if (Math.abs(lx - tx2) < 30) this.ghost(this.cx, H - this.pb - 20, now); }
    }
  }), "desert", ["Tocá para soltar la caja", "Que caiga en el camión", "Perdés si cae al piso"]);

  /* J6. Malvavisco: mantené para tostarlo en el fuego; soltá cuando está dorado, antes de que se queme */
  RG("malvavisco", "Malvavisco", "Mantené apretado para acercar el malvavisco al fuego y soltá cuando está dorado. Si lo dejás mucho, se prende fuego.", "#ff9f1c", G("Malvavisco", { jz: true, real: true, ctl: "hold",
    init: function () { this.fx = this.cx - 25; this.fy = this.H - this.pb - 120; this.lw = 0; this.cook = 0; this.fire = 0; this.eat = 0; this.lp = synLoop("sizzle"); this.sp2 = []; },
    release: function () { if (this.fire || this.eat) return; if (this.cook >= 0.5 && this.cook < 0.8) { this.eat = 0.0001; syn("slurp", 0.4, 1.1); var pf = this.cook > 0.55 && this.cook < 0.72; this.good(pf ? 2 : 1, this.fx + 40, this.fy - 200, pf); } },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, tgt = this.holding && !this.fire && !this.eat ? 1 : 0; this.lw += (tgt - this.lw) * Math.min(1, dt * 7);
      if (this.eat) { this.eat += dt; if (this.eat > 0.7) { this.eat = 0; this.cook = 0; } }
      if (this.fire) { this.fire += dt; if (this.fire > 1.1) { this.fire = 0; this.cook = 0; } }
      var over = this.lw > 0.8 && !this.fire && !this.eat; if (over) { this.cook += dt * 0.3 * k; this.lp.set(0.18, 1); if (this.cook > 0.95) { this.fire = 0.0001; syn("whoosh", 0.5, 0.6); syn("sizzle", 0.5); this.hurt(); if (this.state !== "play") return; } } else this.lp.set(0.05, 0.7);
      if (Math.random() < dt * 14) this.sp2.push({ x: this.fx + rnd(-30, 30), y: this.fy - 20, vy: rnd(-90, -50), l: 1 }); for (i = this.sp2.length - 1; i >= 0; i--) { var s = this.sp2[i]; s.y += s.vy * dt; s.l -= dt; if (s.l <= 0) this.sp2.splice(i, 1); }
      if (Math.random() < dt * 1.5) syn("crack", 0.08, 1.8);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#141a2e"; c.fillRect(0, 0, W, H); c.fillStyle = "#ffffff"; for (i = 0; i < 40; i++) c.fillRect((i * 97) % W, (i * 53) % (H * 0.45), 2, 2); dot(c, W - 130, this.pt + 90, 26, "#f4efd8");
      for (i = 0; i < 7; i++) { var tx = i * 70 - 20, th2 = 140 + (i % 3) * 40; c.fillStyle = "#0e2a22"; c.beginPath(); c.moveTo(tx, H * 0.62); c.lineTo(tx + 40, H * 0.62 - th2); c.lineTo(tx + 80, H * 0.62); c.fill(); }
      c.fillStyle = "#23331f"; c.fillRect(0, H * 0.6, W, H); var gl = 0.25 + Math.sin(now / 90) * 0.04; c.fillStyle = "rgba(255,160,60," + gl + ")"; c.beginPath(); c.ellipse(this.fx, this.fy, 190, 90, 0, 0, TAU); c.fill();
      for (i = 0; i < 6; i++) { c.save(); c.translate(this.fx, this.fy + 14); c.rotate(-1.2 + i * 0.48); c.fillStyle = "#6b4226"; c.fillRect(-6, -2, 70, 12); c.restore(); } for (i = 0; i < 8; i++) dot(c, this.fx - 70 + i * 20, this.fy + 26, 10, "#6f747c");
      for (i = 0; i < 3; i++) { var fh = 70 + Math.sin(now / 70 + i * 2) * 14, ox = (i - 1) * 18; c.fillStyle = ["#ff6b1a", "#ff9f1c", "#ffd23f"][i]; c.beginPath(); c.moveTo(this.fx + ox - 22 + i * 4, this.fy + 10); c.quadraticCurveTo(this.fx + ox - 10, this.fy - fh * 0.5, this.fx + ox + Math.sin(now / 90 + i) * 6, this.fy - fh + i * 14); c.quadraticCurveTo(this.fx + ox + 12, this.fy - fh * 0.5, this.fx + ox + 22 - i * 4, this.fy + 10); c.fill(); }
      for (i = 0; i < this.sp2.length; i++) dot(c, this.sp2[i].x, this.sp2[i].y, 2, "rgba(255,210,63," + this.sp2[i].l + ")");
      var ex = this.fx + 10, ey = this.fy - 190 + this.lw * 110; c.strokeStyle = "#8a5a33"; c.lineWidth = 6; c.beginPath(); c.moveTo(W - 60, this.fy - 260 + this.lw * 40); c.lineTo(ex + 18, ey); c.stroke();
      person(c, "tn_m_hold", W - 60, this.fy - 230 + this.lw * 40, 120, true);
      if (!this.eat || this.eat < 0.2) { var ck = this.cook, r = Math.round(250 - 120 * Math.min(1, ck * 1.1)), g2 = Math.round(245 - 160 * Math.min(1, ck * 1.1)), b2 = Math.round(235 - 200 * Math.min(1, ck * 1.2)); if (ck > 0.82) { r = 70; g2 = 45; b2 = 30; } c.fillStyle = "rgb(" + r + "," + g2 + "," + b2 + ")"; c.beginPath(); c.ellipse(ex, ey, 18, 22, 0.3, 0, TAU); c.fill(); c.fillStyle = "rgba(255,255,255,0.35)"; c.beginPath(); c.ellipse(ex - 5, ey - 7, 6, 8, 0.3, 0, TAU); c.fill();
        if (this.fire) for (i = 0; i < 3; i++) { c.fillStyle = ["#ff6b1a", "#ffd23f", "#ff9f1c"][i]; c.beginPath(); c.moveTo(ex - 14 + i * 6, ey - 10); c.quadraticCurveTo(ex - 4 + i * 4, ey - 50 - Math.sin(now / 50 + i) * 10, ex + 12 - i * 4, ey - 10); c.fill(); } }
      var ck2 = Math.min(1, this.cook); c.fillStyle = "rgba(0,0,0,0.35)"; c.fillRect(20, this.pt + 24, W - 110, 10); var gw = W - 110; c.fillStyle = "rgba(255,210,63,0.5)"; c.fillRect(20 + gw * 0.5, this.pt + 24, gw * 0.3, 10); c.fillStyle = "#ffffff"; c.fillRect(20 + gw * ck2 - 2, this.pt + 20, 4, 18);
      if (this.cook < 0.4 && !this.eat && !this.fire) this.ghostHold(this.cx, H - this.pb - 30, now); else if (this.cook > 0.55 && this.cook < 0.82 && this.holding) this.ghost(this.cx, H - this.pb - 40, now);
    }
  }), "forest", ["Mantené para tostar", "Soltá cuando está dorado", "Perdés si se quema"]);

  /* J7. Sapito: la piedra rebota en el lago; tocá justo cuando toca el agua para que vuelva a saltar */
  RG("sapito", "Sapito", "La piedra va rozando el lago: tocá justo cuando toca el agua para que rebote otra vez. Llegá a la otra orilla.", "#4dc3ff", G("Sapito", { jz: true, real: true, noRamp: true,
    init: function () { this.wy = this.H * 0.6; this.sk = 0; this.n = 0; this.throw2(); },
    throw2: function () { this.s = { x: 0, y: this.wy - 60, vx: 300 + Math.min(120, this.n * 8), vy: -160, a: 0 }; this.cam = 0; this.ph = "fly"; this.tm = 0; this.lastT = -9; this.skim = 0; this.rip = []; this.dist = 0; this.lock = 0; syn("whoosh", 0.3, 1.2); },
    act: function () { if (this.ph === "fly" && this.wy - this.s.y > 45) { this.lock = 1; syn("whoosh", 0.1, 2); return; } this.lastT = this.tm; if (this.ph === "skim" && !this.lock) this.bounce(); },
    bounce: function () { var s = this.s; this.ph = "fly"; this.lock = 0; s.vy = -Math.max(140, Math.abs(s.vy) * 0.82); s.vx *= 0.9; s.y = this.wy - 2; this.rip.push({ x: s.x, r: 4, l: 1 }); syn("splash", 0.25, 1.8); syn("drip", 0.2, 1.4); this.n++; this.good(1, s.x - this.cam, this.wy - 60, this.tm - this.lastT < 0.06); },
    step: function (dt) {
      var s = this.s, i; this.tm += dt;
      if (this.ph === "fly") { s.vy += 600 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.a += dt * 14; if (s.y >= this.wy) { s.y = this.wy; if (this.tm - this.lastT < 0.14 && !this.lock) this.bounce(); else { this.ph = "skim"; this.skim = 0.1; } } }
      else if (this.ph === "skim") { s.x += s.vx * dt; this.skim -= dt; if (this.skim <= 0) { this.ph = "sink"; this.tm2 = 0; syn("splash", 0.4, 0.8); this.rip.push({ x: s.x, r: 6, l: 1.4 }); this.hurt(); if (this.state !== "play") return; } }
      else if (this.ph === "sink") { this.tm2 += dt; s.y += 40 * dt; if (this.tm2 > 0.9) this.throw2(); }
      else if (this.ph === "shore") { this.tm2 += dt; if (this.tm2 > 0.9) this.throw2(); }
      if (this.ph === "fly" && s.vx < 170) { this.ph = "shore"; this.tm2 = 0; syn("cheer", 0.3); this.good(3, s.x - this.cam, this.wy - 90, true); }
      this.cam = Math.max(0, s.x - this.W * 0.35);
      for (i = this.rip.length - 1; i >= 0; i--) { var r = this.rip[i]; r.r += 40 * dt; r.l -= dt * 0.8; if (r.l <= 0) this.rip.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, cam = this.cam; c.fillStyle = "#ffb27a"; c.fillRect(0, 0, W, this.wy); c.fillStyle = "#ffcf8a"; c.fillRect(0, this.wy * 0.5, W, this.wy * 0.5); dot(c, W * 0.6, this.wy - 30, 50, "#ffe9a8");
      for (i = 0; i < 6; i++) { var mx = ((i * 180 - cam * 0.15) % (W + 180) + W + 180) % (W + 180) - 90; c.fillStyle = "#c46a5a"; c.beginPath(); c.moveTo(mx - 120, this.wy); c.lineTo(mx, this.wy - 90 - (i % 2) * 40); c.lineTo(mx + 120, this.wy); c.fill(); }
      c.fillStyle = "#3f7fb0"; c.fillRect(0, this.wy, W, H); c.fillStyle = "rgba(255,233,168,0.5)"; for (i = 0; i < 10; i++) c.fillRect(W * 0.6 - 40 + Math.sin(now / 400 + i) * 20, this.wy + 8 + i * 14, 80 - i * 5, 3);
      c.fillStyle = "rgba(255,255,255,0.25)"; for (i = 0; i < 14; i++) { var wx = ((i * 97 - cam) % (W + 60) + W + 60) % (W + 60) - 30; c.fillRect(wx, this.wy + 30 + (i % 5) * 40, 26, 3); }
      var far = 2400 - cam; if (far < W + 60) { c.fillStyle = "#4e9a4a"; c.fillRect(far, this.wy - 10, W, H); art(c, "sg_tree_pine", far + 60, this.wy - 70, 70); }
      c.fillStyle = "#4e9a4a"; c.fillRect(-cam - 40, this.wy - 10, 70, H); person(c, "tn_m_kick", 10 - cam, this.wy - 60, 100, false);
      for (i = 0; i < this.rip.length; i++) { var r = this.rip[i]; c.strokeStyle = "rgba(255,255,255," + Math.max(0, r.l * 0.6) + ")"; c.lineWidth = 2; c.beginPath(); c.ellipse(r.x - cam, this.wy + 2, r.r * 1.6, r.r * 0.4, 0, 0, TAU); c.stroke(); }
      var s = this.s; if (this.ph !== "sink" || this.tm2 < 0.3) { c.fillStyle = "rgba(0,0,0,0.25)"; c.beginPath(); c.ellipse(s.x - cam, this.wy + 4, 12, 3, 0, 0, TAU); c.fill(); c.save(); c.translate(s.x - cam, s.y - 4); c.rotate(s.a); c.fillStyle = "#7d828a"; c.beginPath(); c.ellipse(0, 0, 11, 5, 0, 0, TAU); c.fill(); c.fillStyle = "#a3a8b0"; c.beginPath(); c.ellipse(-2, -1, 6, 2, 0, 0, TAU); c.fill(); c.restore(); }
      if (this.ph === "fly" && s.vy > 0 && this.wy - s.y < 40) this.ghost(this.cx, H - this.pb - 40, now);
    }
  }), "sea", ["Tocá la pantalla", "Cuando la piedra toca el agua", "Perdés si se hunde"]);

  /* J8. Lazo: el lazo da vueltas sobre el corral; tocá cuando el aro está sobre un caballo */
  RG("lazo", "Lazo", "El aro del lazo da vueltas por el campo: tocá cuando está encima de un caballo para atraparlo antes de que se escape.", "#c98a4b", G("Lazo", { jz: true, real: true,
    init: function () { this.la = 0; this.hs = []; this.sp = 0.3; this.th2 = null; this.cd = 0; this.ocx = this.cx - 25; this.ocy = this.H * 0.5; },
    lp2: function () { return { x: this.ocx + Math.sin(this.la) * (this.W * 0.38), y: this.ocy - 16 + Math.cos(this.la * 2) * 10 }; },
    act: function () { if (this.th2 || this.cd > 0) return; var p = this.lp2(); this.th2 = { x: p.x, y: p.y, tm: 0 }; syn("whoosh", 0.35, 1.1); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.la += dt * 2.2 * Math.sqrt(k); this.cd = Math.max(0, this.cd - dt); this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(1.8, 2.8) / k; var d = Math.random() < 0.5 ? 1 : -1; this.hs.push({ x: d > 0 ? -50 : this.W + 30, y: this.ocy + rnd(-8, 8), d: d, v: rnd(80, 120) * k, cg: 0, col: ["#8a5a33", "#c98a4b", "#3a2516", "#e8e1d4"][Math.floor(Math.random() * 4)] }); syn("thud", 0.08, 1.6); }
      if (this.th2) { this.th2.tm += dt; if (this.th2.tm > 0.22) { var got = null; for (i = 0; i < this.hs.length; i++) { var h = this.hs[i]; if (!h.cg && Math.hypot(h.x + h.d * 26 - this.th2.x, h.y - 16 - this.th2.y) < 48) { got = h; break; } }
          if (got) { got.cg = 0.0001; syn("squeak", 0.3, 0.6); syn("cheer", 0.15); this.good(1, got.x, got.y - 60, Math.hypot(got.x + got.d * 26 - this.th2.x, got.y - 16 - this.th2.y) < 20); } else { syn("thud", 0.2, 1.4); this.cd = 0.4; } this.th2 = null; } }
      for (i = this.hs.length - 1; i >= 0; i--) { var h2 = this.hs[i]; if (h2.cg) { h2.cg += dt; if (h2.cg > 0.8) this.hs.splice(i, 1); continue; } h2.x += h2.d * h2.v * dt; if (h2.x < -70 || h2.x > this.W + 50) { this.hs.splice(i, 1); syn("whistle", 0.25, 0.8); this.hurt(); if (this.state !== "play") return; } }
    },
    horse: function (c, x, y, d, col, now, run) {
      c.save(); c.translate(x, y); c.scale(d, 1); var g = Math.sin(now / 70) * 10 * run;
      c.strokeStyle = col; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(-24, 6); c.lineTo(-30 - g, 34); c.moveTo(-14, 6); c.lineTo(-10 + g, 34); c.moveTo(16, 6); c.lineTo(10 - g, 34); c.moveTo(26, 6); c.lineTo(32 + g, 34); c.stroke();
      c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 36, 16, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(24, -6); c.lineTo(40, -30); c.lineTo(50, -26); c.lineTo(34, 2); c.fill(); c.beginPath(); c.ellipse(52, -26, 14, 8, 0.4, 0, TAU); c.fill();
      c.fillStyle = "#2b2d33"; c.beginPath(); c.moveTo(26, -10); c.lineTo(40, -34); c.lineTo(36, -38); c.lineTo(22, -12); c.fill(); c.beginPath(); c.moveTo(-34, -4); c.quadraticCurveTo(-52, 4 + Math.sin(now / 90) * 4, -48, 20); c.lineTo(-36, 4); c.fill(); dot(c, 50, -30, 2, "#ffffff"); c.restore();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#f2c88a"; c.fillRect(0, 0, W, H); c.fillStyle = "#9fd3e8"; c.fillRect(0, 0, W, this.pt + 110); art(c, "pr_cactus", 40, this.pt + 96, 34); art(c, "pr_cactus", W - 120, this.pt + 100, 26);
      c.fillStyle = "#e3b574"; for (i = 0; i < 40; i++) c.fillRect((i * 83) % W, this.pt + 120 + (i * 47) % (H - this.pt - 120), 12, 3);
      c.fillStyle = "#8a5a33"; for (i = 0; i < W; i += 40) c.fillRect(i, this.pt + 110, 6, 30); c.fillRect(0, this.pt + 116, W, 5); c.fillRect(0, this.pt + 130, W, 5);
      for (i = 0; i < this.hs.length; i++) { var h = this.hs[i]; this.horse(c, h.x, h.y, h.d, h.col, now, h.cg ? 0.2 : 1); if (h.cg) { c.strokeStyle = "#d9a066"; c.lineWidth = 3; c.beginPath(); c.ellipse(h.x + h.d * 40, h.y - 18, 14, 6, 0, 0, TAU); c.stroke(); } }
      var p = this.lp2(); if (this.th2) p = this.th2; c.strokeStyle = "#d9a066"; c.lineWidth = 4; c.beginPath(); c.ellipse(p.x, p.y, 44, 22, 0, 0, TAU); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, p.y + 22); c.quadraticCurveTo((p.x + this.cx) / 2, H - this.pb - 40, this.cx - 25, H - this.pb - 60); c.stroke();
      person(c, "tn_m_hold", this.cx - 25, H - this.pb - 40, 100, false);
      for (i = 0; i < this.hs.length; i++) { var h3 = this.hs[i]; if (!h3.cg && Math.hypot(h3.x + h3.d * 26 - p.x, h3.y - 16 - p.y) < 60) { this.ghost(this.cx + 60, H - this.pb - 60, now); break; } }
    }
  }), "desert", ["Tocá la pantalla", "Cuando el aro está sobre un caballo", "Perdés si se escapa uno"]);

  /* J9. Hámster: tocá para que corra en la rueda; la lamparita tiene que estar prendida pero sin explotar */
  RG("hamster", "Hámster", "Tocá para que el hámster corra en la rueda. La lamparita tiene que quedar prendida en verde: si va muy lento se apaga y si va muy rápido explota.", "#ffd23f", G("Hamster", { jz: true, real: true,
    init: function () { this.v = 0.5; this.wa = 0; this.lo = 0; this.tk = 0; this.brk = 0; },
    act: function () { if (this.brk) return; this.v = Math.min(1.2, this.v + 0.09); syn("squeak", 0.08, 2.2); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.014); if (this.brk) { this.brk -= dt; if (this.brk <= 0) { this.brk = 0; this.v = 0.5; } return; }
      this.v = Math.max(0, this.v - (0.16 + 0.05 * Math.sin(this.t * 0.8)) * k * dt); this.wa += this.v * 9 * dt;
      if (this.v > 0.35 && this.v < 0.8) { this.lo = 0; this.tk += dt; if (this.tk > 0.9) { this.tk = 0; this.good(1, this.cx + 20, this.H * 0.3, this.v > 0.45 && this.v < 0.7); syn("ding", 0.12, 1.4); } }
      else if (this.v <= 0.35) { this.lo += dt; if (this.lo > 1.2) { this.lo = 0; this.v = 0.5; syn("thud", 0.3, 0.6); smp("error", 0.3); this.hurt(); } }
      if (this.v >= 1) { smp("glass", 0.6, 1.2); syn("crack", 0.5); this.burst(this.cx - 25, this.H * 0.3, "#fff3b0", 12); this.brk = 0.8; this.hurt(); }
      if (Math.random() < dt * this.v * 12) syn("step", 0.05, 2);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, bx = this.cx - 25, by = this.H * 0.3, gy = H - this.pb - 90; c.fillStyle = "#3a2f4a"; c.fillRect(0, 0, W, H);
      var lum = this.brk ? 0 : clamp((this.v - 0.15) / 0.6, 0, 1); c.fillStyle = "rgba(255,240,170," + (lum * 0.25) + ")"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,240,170," + (lum * 0.35) + ")"; c.beginPath(); c.arc(bx, by, 60 + lum * 80, 0, TAU); c.fill();
      c.fillStyle = "#c98a4b"; c.fillRect(0, gy, W, H); c.fillStyle = "#e8d3a8"; for (i = 0; i < 50; i++) c.fillRect((i * 53) % W, gy + 6 + (i * 29) % (H - gy), 10, 3);
      c.strokeStyle = "#2b2d33"; c.lineWidth = 3; c.beginPath(); c.moveTo(bx, 0); c.lineTo(bx, by - 34); c.stroke(); c.fillStyle = "#6f747c"; c.fillRect(bx - 12, by - 38, 24, 14);
      if (!this.brk) { var hot = this.v > 0.8, col = hot ? "#ff6b4a" : "rgb(255," + Math.round(200 + 50 * lum) + "," + Math.round(120 + 60 * lum) + ")"; c.fillStyle = lum > 0.05 || hot ? col : "#cfd6dc"; c.beginPath(); c.arc(bx, by, 26, 0, TAU); c.fill(); c.strokeStyle = "#8a6a3a"; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 6, by - 20); c.lineTo(bx - 6, by - 2); c.lineTo(bx + 6, by - 8); c.lineTo(bx + 6, by - 20); c.stroke(); } else { for (i = 0; i < 5; i++) { c.fillStyle = "rgba(220,230,240,0.7)"; c.beginPath(); c.moveTo(bx + Math.cos(i) * 10, by - 20); c.lineTo(bx + Math.cos(i + 0.5) * 22, by + 6); c.lineTo(bx + Math.cos(i) * 18, by - 4); c.fill(); } }
      var ga = -PI * 0.75, gb = PI * 0.75, rr = 44; c.lineWidth = 7; c.strokeStyle = "rgba(0,0,0,0.3)"; c.beginPath(); c.arc(bx, by, rr, -PI / 2 + ga, -PI / 2 + gb); c.stroke(); c.strokeStyle = "rgba(61,220,132,0.8)"; c.beginPath(); c.arc(bx, by, rr, -PI / 2 + ga + (gb - ga) * 0.35, -PI / 2 + ga + (gb - ga) * 0.8); c.stroke(); c.strokeStyle = "rgba(255,77,109,0.8)"; c.beginPath(); c.arc(bx, by, rr, -PI / 2 + ga + (gb - ga) * 0.8, -PI / 2 + gb); c.stroke();
      var na = -PI / 2 + ga + (gb - ga) * clamp(this.v, 0, 1); c.fillStyle = "#ffffff"; dot(c, bx + Math.cos(na) * rr, by + Math.sin(na) * rr, 7, "#ffffff");
      var wx = bx, wy = gy - 110, wr = 100; c.strokeStyle = "#8f98a3"; c.lineWidth = 8; c.beginPath(); c.arc(wx, wy, wr, 0, TAU); c.stroke(); c.lineWidth = 3; for (i = 0; i < 16; i++) { var a = this.wa + i * TAU / 16; c.beginPath(); c.moveTo(wx + Math.cos(a) * (wr - 4), wy + Math.sin(a) * (wr - 4)); c.lineTo(wx + Math.cos(a) * (wr - 14), wy + Math.sin(a) * (wr - 14)); c.stroke(); }
      c.lineWidth = 4; for (i = 0; i < 4; i++) { var a2 = this.wa + i * PI / 2; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + Math.cos(a2) * wr, wy + Math.sin(a2) * wr); c.stroke(); } dot(c, wx, wy, 8, "#6f747c"); c.fillStyle = "#6f747c"; c.fillRect(wx - 6, wy, 12, 110); c.fillRect(wx - 50, gy - 6, 100, 10);
      var hy = wy + wr - 26, bob = Math.sin(now / 50 * Math.max(0.2, this.v)) * 3; c.save(); c.translate(wx, hy + bob); c.globalAlpha = this.fadeA();
      var lg = Math.sin(this.wa * 3) * 8; c.fillStyle = "#e8a87c"; c.fillRect(-18 + lg, 10, 6, 12); c.fillRect(10 - lg, 10, 6, 12); c.fillStyle = "#f0b27a"; c.beginPath(); c.ellipse(0, 0, 30, 20, 0, 0, TAU); c.fill(); c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(6, 6, 18, 12, 0, 0, TAU); c.fill();
      dot(c, 24, -6, 14, "#f0b27a"); dot(c, 20, -20, 6, "#e8a87c"); dot(c, 20, -20, 3, "#ffb3c6"); dot(c, 30, -8, 2.5, "#1b1e24"); dot(c, 37, -2, 3, "#ff8fab"); c.restore(); c.globalAlpha = 1;
      if (this.v < 0.45 && !this.brk) this.ghost(this.cx, gy + 40, now);
    }
  }), "workshop", ["Tocá para que corra", "Lamparita en verde", "Perdés si se apaga o explota"]);

  /* J10. Ballenas: sacale la foto a la ballena cuando salta; mejor si es arriba de todo */
  RG("ballenas", "Ballenas", "Una ballena va a saltar: tocá para sacarle la foto mientras está en el aire. Si es arriba de todo, vale más.", "#3b6fb5", G("Ballenas", { jz: true, real: true,
    init: function () { this.sea = this.H * 0.55; this.wh = null; this.wt = 0.8; this.fl = 0; this.cdw = 0; this.ph2 = []; this.sp2 = []; },
    act: function () { if (this.fl > 0 || this.cdw > 0) return; this.fl = 0.25; smp("click", 0.5, 0.8); syn("crack", 0.1, 2.5); var w = this.wh; if (!(w && w.st === "air" && !w.shot)) { this.cdw = 1; syn("step", 0.2, 0.6); } if (w && w.st === "air" && !w.shot) { w.shot = 1; var u = w.tm / w.dur, h = Math.sin(u * PI), pf = h > 0.85; this.good(pf ? 2 : 1, w.x, this.sea - 200, pf); this.ph2.push({ x: w.x, tm: 0 }); } },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01), i; this.fl = Math.max(0, this.fl - dt); this.cdw = Math.max(0, this.cdw - dt);
      if (!this.wh) { this.wt -= dt; if (this.wt <= 0) { this.wh = { x: rnd(80, this.W - 150), st: "under", tm: 0, ud: rnd(0.8, 1.6) / Math.sqrt(k), dur: rnd(1.0, 1.3) / Math.sqrt(k), d: Math.random() < 0.5 ? 1 : -1, shot: 0 }; syn("rumble", 0.12); } }
      else { var w = this.wh; w.tm += dt; if (w.st === "under" && w.tm > w.ud) { w.st = "air"; w.tm = 0; syn("splash", 0.4, 0.8); }
        else if (w.st === "air") { if (w.tm >= w.dur) { w.st = "splash"; w.tm = 0; syn("splash", 0.6, 0.6); for (i = 0; i < 14; i++) this.sp2.push({ x: w.x + w.d * 70, y: this.sea, vx: rnd(-140, 140), vy: rnd(-380, -160) }); if (!w.shot) { smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } } }
        else if (w.st === "splash" && w.tm > 0.7) { this.wh = null; this.wt = rnd(0.4, 1.0); } }
      for (i = this.sp2.length - 1; i >= 0; i--) { var s = this.sp2[i]; s.vy += 700 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.y > this.sea + 10) this.sp2.splice(i, 1); }
      for (i = this.ph2.length - 1; i >= 0; i--) { this.ph2[i].tm += dt; if (this.ph2[i].tm > 1.2) this.ph2.splice(i, 1); }
    },
    whale: function (c, x, y, a, d) {
      c.save(); c.translate(x, y); c.scale(d, 1); c.rotate(a); c.fillStyle = "#2f4f7a"; c.beginPath(); c.moveTo(-80, 0); c.quadraticCurveTo(-30, -36, 50, -26); c.quadraticCurveTo(84, -18, 86, 4); c.quadraticCurveTo(40, 30, -80, 0); c.fill();
      c.beginPath(); c.moveTo(-76, 0); c.lineTo(-104, -22); c.lineTo(-96, 0); c.lineTo(-104, 22); c.fill(); c.fillStyle = "#d9e2ea"; c.beginPath(); c.moveTo(-50, 6); c.quadraticCurveTo(30, 28, 84, 6); c.quadraticCurveTo(30, 14, -50, 6); c.fill();
      c.strokeStyle = "#b5c2cd"; c.lineWidth = 2; for (var g = 0; g < 5; g++) { c.beginPath(); c.moveTo(20 + g * 10, 10); c.lineTo(16 + g * 10, 18); c.stroke(); } c.fillStyle = "#2f4f7a"; c.beginPath(); c.moveTo(10, 10); c.lineTo(-10, 40); c.lineTo(26, 14); c.fill(); dot(c, 60, -4, 3, "#1b1e24"); c.restore();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#a8dcf2"; c.fillRect(0, 0, W, this.sea); art(c, "jp_cloud", W * 0.25, this.pt + 80, 120); art(c, "jp_cloud", W * 0.7, this.pt + 140, 90);
      c.fillStyle = "#2a6fa8"; c.fillRect(0, this.sea, W, H); c.fillStyle = "rgba(255,255,255,0.35)"; for (i = 0; i < 16; i++) c.fillRect(((i * 61 + now / 40) % (W + 60)) - 30, this.sea + 10 + (i % 6) * 30, 30, 3);
      var w = this.wh; if (w) { if (w.st === "under") { c.fillStyle = "rgba(20,40,70," + Math.min(0.45, w.tm) + ")"; c.beginPath(); c.ellipse(w.x, this.sea + 40, 70, 18, 0, 0, TAU); c.fill(); for (i = 0; i < 3; i++) dot(c, w.x + Math.sin(now / 200 + i) * 30, this.sea + 4, 4, "rgba(255,255,255,0.7)"); }
        else if (w.st === "air") { var u = w.tm / w.dur, hx = w.x + w.d * (u - 0.5) * 120, hy = this.sea + 30 - Math.sin(u * PI) * 210, a = -(1 - 2 * u) * 0.9; this.whale(c, hx, hy, a * w.d * w.d, w.d); c.fillStyle = "rgba(255,255,255,0.8)"; c.beginPath(); c.ellipse(w.x, this.sea, 60 * (1 - u * 0.6), 8, 0, 0, TAU); c.fill(); }
        else { c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 3; c.beginPath(); c.ellipse(w.x + w.d * 70, this.sea + 4, 40 + w.tm * 80, 10, 0, 0, TAU); c.stroke(); } }
      for (i = 0; i < this.sp2.length; i++) dot(c, this.sp2[i].x, this.sp2[i].y, 4, "#e8f6ff");
      c.fillStyle = "#a8743f"; c.fillRect(0, H - this.pb - 90, W, H); c.fillStyle = "#8a5a33"; for (i = 0; i < 6; i++) c.fillRect(0, H - this.pb - 90 + i * 22, W, 3); c.fillStyle = "#ffffff"; c.fillRect(0, H - this.pb - 96, W, 10); c.fillStyle = "#8a5a33"; for (i = 0; i < W; i += 40) c.fillRect(i, H - this.pb - 140, 6, 50); c.fillRect(0, H - this.pb - 144, W, 6);
      c.strokeStyle = "rgba(255,255,255,0.7)"; c.lineWidth = 3; var fx = 40, fy = this.pt + 70, fw = W - 150, fh = this.sea - this.pt - 40; c.beginPath(); c.moveTo(fx, fy + 30); c.lineTo(fx, fy); c.lineTo(fx + 30, fy); c.moveTo(fx + fw - 30, fy); c.lineTo(fx + fw, fy); c.lineTo(fx + fw, fy + 30); c.moveTo(fx, fy + fh - 30); c.lineTo(fx, fy + fh); c.lineTo(fx + 30, fy + fh); c.moveTo(fx + fw - 30, fy + fh); c.lineTo(fx + fw, fy + fh); c.lineTo(fx + fw, fy + fh - 30); c.stroke();
      for (i = 0; i < this.ph2.length; i++) { var p = this.ph2[i], pu = Math.min(1, p.tm * 3); c.save(); c.translate(W - 120, H - this.pb - 180); c.rotate(0.1); c.fillStyle = "#ffffff"; c.fillRect(-40, -34, 80, 74); c.fillStyle = "#2a6fa8"; c.fillRect(-34, -28, 68, 52); c.fillStyle = "#2f4f7a"; c.beginPath(); c.ellipse(0, -2, 22, 8, -0.4, 0, TAU); c.fill(); c.restore(); }
      if (this.fl > 0) { c.fillStyle = "rgba(255,255,255," + this.fl * 1.2 + ")"; c.fillRect(0, 0, W, H); }
      if (w && w.st === "air" && !w.shot) this.ghost(this.cx, H - this.pb - 50, now);
    }
  }), "sea", ["Tocá la pantalla", "Cuando la ballena salta", "Perdés si no le sacás la foto"]);
