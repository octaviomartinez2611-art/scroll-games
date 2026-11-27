  /* ---------- 150 juegos nuevos, tanda L ---------- */

  /* L1. Hueco en la pared: viene una pared con un hueco; arrastrá al muñeco de costado para pasar justo por el hueco */
  RG("pared", "Hueco en la pared", "Se acerca una pared con un hueco: arrastrá al muñeco de costado para quedar justo en el hueco antes de que llegue.", "#4dc3ff", G("Pared", { jz: true, real: true, ctl: "drag",
    init: function () { this.x = this.cx - 25; this.tx = this.x; this.gy = this.H - this.pb - 90; this.wl = null; this.ww = 0; this.nw = 0.6; },
    drag: function (x) { this.tx = clamp(x, 40, this.W - 100); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.012); this.x += (this.tx - this.x) * Math.min(1, dt * 12);
      if (!this.wl) { this.nw -= dt; if (this.nw <= 0) { this.wl = { z: 0, hx: rnd(70, this.W - 130), hw: Math.max(70, 110 - this.t * 0.6), v: 0.42 * k, c: ["#4dc3ff", "#ffd23f", "#ff4d6d", "#3ddc84", "#c77dff"][Math.floor(Math.random() * 5)] }; syn("rumble", 0.15, 1.4); } return; }
      var w = this.wl; w.z += w.v * dt; if (Math.random() < dt * 4) syn("step", 0.05, 0.6);
      if (w.z >= 1) { if (Math.abs(this.x - w.hx) < w.hw / 2 - 16) { syn("whoosh", 0.4, 0.8); syn("ding", 0.25, 1.2); this.good(1, this.x, this.gy - 140, Math.abs(this.x - w.hx) < 10); } else { smp("punch", 0.5, 0.7); syn("thud", 0.5, 0.7); this.hurt(); if (this.state !== "play") return; } this.wl = null; this.nw = rnd(0.3, 0.7) / k; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, vy = this.pt + 150; c.fillStyle = "#1e2a44"; c.fillRect(0, 0, W, H); c.fillStyle = "#26365a"; c.fillRect(0, vy - 40, W, 40);
      c.fillStyle = "#3a8fd9"; c.beginPath(); c.moveTo(W / 2 - 25 - 60, vy); c.lineTo(W / 2 - 25 + 60, vy); c.lineTo(W + 80, H); c.lineTo(-80, H); c.fill(); c.strokeStyle = "rgba(255,255,255,0.3)"; c.lineWidth = 2; for (i = 0; i < 8; i++) { var u = i / 8, yy = vy + (H - vy) * u * u; c.beginPath(); c.moveTo(0, yy); c.lineTo(W, yy); c.stroke(); }
      for (i = 0; i < 16; i++) dot(c, (i * 61) % W, vy - 20 - (i % 3) * 8, 6, ["#ff4d6d", "#ffd23f", "#ffffff"][i % 3]);
      var w = this.wl; if (w) { var s = 0.15 + 0.85 * w.z * w.z, top = vy + (this.gy - vy) * w.z * w.z, ww = W * 1.6 * s, wh = 260 * s, cx0 = (W / 2 - 25) + ((w.hx) - (W / 2 - 25)) * 0, x0 = (W / 2 - 25) - ww / 2; var hx = (W / 2 - 25) + (w.hx - (W / 2 - 25)) * s * 1.6 / 1.6 * s / s, hxS = (W / 2 - 25) + (w.hx - (W / 2 - 25)) * s; c.fillStyle = w.c; c.fillRect(x0, top - wh, ww, wh); c.fillStyle = "rgba(0,0,0,0.15)"; c.fillRect(x0, top - wh, ww, 10 * s);
        c.fillStyle = "#1e2a44"; var hw = w.hw * s, hh = 200 * s; c.fillRect(hxS - hw / 2, top - hh, hw, hh); c.beginPath(); c.arc(hxS, top - hh, hw / 2, PI, 0); c.fill(); c.globalAlpha = 1; }
      c.globalAlpha = this.fadeA(); person(c, "tn_m_idle", this.x, this.gy - 50, 100, false); c.globalAlpha = 1;
      if (w && w.z > 0.85) { this.ghostDrag(H - this.pb - 30, now, true); }
      if (w && w.z > 0.6 && w.z < 1) { var hxN = (W / 2 - 25) + (w.hx - (W / 2 - 25)) * (0.15 + 0.85 * w.z * w.z); c.fillStyle = "rgba(255,255,255,0.25)"; c.fillRect(hxN - 3, this.gy + 6, 6, 20); }
    }
  }), "arcade", ["Arrastrá de costado", "Ponete en el hueco", "Perdés si chocás la pared"]);

  /* L2. Molino de minigolf: las aspas giran delante del hoyo; tocá para pegarle y que la pelota pase por el hueco */
  RG("minigolf2", "Molino de minigolf", "Las aspas del molino tapan la entrada: tocá para pegarle a la pelota y que pase justo cuando hay hueco.", "#3ddc84", G("Minigolf2", { jz: true, real: true, noRamp: true,
    init: function () { this.bx = this.cx - 25; this.by0 = this.H - this.pb - 90; this.mx = this.cx - 25; this.my = this.H * 0.42; this.a = 0; this.w = 1.6; this.ball = null; this.wait = 0; },
    act: function () { if (this.ball || this.wait > 0) return; this.ball = { y: this.by0, v: 560 }; smp("click", 0.5, 0.9); syn("crack", 0.15, 2); },
    blocked: function () { for (var i = 0; i < 4; i++) { var aa = ((this.a + i * PI / 2) % TAU + TAU) % TAU, d = Math.abs(aa - PI / 2); if (d < 0.32) return true; } return false; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012); this.a += this.w * k * dt; this.wait = Math.max(0, this.wait - dt);
      if (this.ball) { var b = this.ball; b.y -= b.v * dt; if (b.y < this.my + 60 && !b.chk) { b.chk = 1; if (this.blocked()) { b.v = -340; smp("wood", 0.5, 1.3); this.hurt(); if (this.state !== "play") return; } }
        if (b.v < 0) { b.v = Math.min(-120, b.v + 300 * dt); if (b.y >= this.by0) { this.ball = null; this.wait = 0.3; } }
        else if (b.y < this.my - 20) { this.ball = null; syn("ding", 0.3, 1); smp("drop", 0.4); this.good(1, this.mx, this.my - 120, !this.blocked()); this.wait = 0.4; this.w = rnd(1.4, 2.4) * (Math.random() < 0.5 ? 1 : -1); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#a6dcf2"; c.fillRect(0, 0, W, H); c.fillStyle = "#4e9a4a"; c.fillRect(0, this.pt + 60, W, H);
      c.fillStyle = "#62b85a"; c.fillRect(this.mx - 60, this.pt + 60, 120, H); c.fillStyle = "#7a4e2c"; c.fillRect(this.mx - 66, this.pt + 60, 6, H); c.fillRect(this.mx + 60, this.pt + 60, 6, H);
      dot(c, this.mx, this.pt + 110, 12, "#1b3a18"); c.fillStyle = "#ffffff"; c.fillRect(this.mx + 6, this.pt + 50, 3, 60); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(this.mx + 9, this.pt + 50); c.lineTo(this.mx + 34, this.pt + 60); c.lineTo(this.mx + 9, this.pt + 70); c.fill();
      var mx = this.mx, my = this.my; c.fillStyle = "#e8d3a8"; c.fillRect(mx - 60, my - 40, 120, 90); c.fillStyle = "#b3322f"; c.beginPath(); c.moveTo(mx - 70, my - 40); c.lineTo(mx, my - 100); c.lineTo(mx + 70, my - 40); c.fill(); c.fillStyle = "#3a2516"; c.fillRect(mx - 24, my + 4, 48, 46); c.beginPath(); c.arc(mx, my + 4, 24, PI, 0); c.fill();
      c.save(); c.translate(mx, my - 50); for (i = 0; i < 4; i++) { c.save(); c.rotate(this.a + i * PI / 2); c.fillStyle = "#f4efe4"; c.fillRect(6, -14, 110, 28); c.strokeStyle = "#8a5a33"; c.lineWidth = 2; for (var q = 20; q < 116; q += 18) { c.beginPath(); c.moveTo(q, -14); c.lineTo(q, 14); c.stroke(); } c.restore(); } dot(c, 0, 0, 10, "#5d3a1e"); c.restore();
      if (this.ball) { dot(c, this.bx, this.ball.y, 9, "#ffffff"); dot(c, this.bx - 3, this.ball.y - 3, 3, "#e8e8ec"); } else dot(c, this.bx, this.by0, 9, "#ffffff");
      person(c, "tn_f_hold", this.bx - 46, this.by0 - 30, 100, false); c.strokeStyle = "#5d6570"; c.lineWidth = 4; c.beginPath(); c.moveTo(this.bx - 30, this.by0 - 40); c.lineTo(this.bx - 10, this.by0 + 4); c.stroke(); c.fillStyle = "#3a4048"; c.fillRect(this.bx - 16, this.by0, 16, 8);
      if (!this.ball) { var fut = this.a + this.w * (1 + Math.min(1.2, this.t * 0.012)) * ((this.by0 - this.my - 60) / 560), ok = true; for (i = 0; i < 4; i++) { var aa = ((fut + i * PI / 2) % TAU + TAU) % TAU; if (Math.abs(aa - PI / 2) < 0.45) ok = false; } if (ok) this.ghost(this.cx + 60, H - this.pb - 40, now); }
    }
  }), "golf", ["Tocá para pegarle", "Que pase entre las aspas", "Perdés si choca"]);

  /* L3. Rotonda: tu auto da vueltas; tocá para cambiar de carril y no chocar a los que vienen de frente */
  RG("rotonda", "Rotonda", "Tu auto da vueltas a la rotonda: tocá para cambiar de carril (adentro o afuera) y no chocar a los que vienen de frente. Agarrá las estrellas.", "#ffd23f", G("Rotonda", { jz: true, real: true,
    init: function () { this.ox = this.cx - 25; this.oy = this.H * 0.5; this.R = [Math.min(this.W - 100, 300) * 0.32, Math.min(this.W - 100, 300) * 0.5]; this.ln = 1; this.lr = this.R[1]; this.a = PI / 2; this.os = []; this.st2 = []; this.sp = 0.8; for (var i = 0; i < 5; i++) this.st2.push({ a: i * TAU / 5 + 0.6, l: i % 2 }); },
    act: function () { this.ln = 1 - this.ln; syn("whoosh", 0.2, 1.5); smp("click", 0.15, 1.6); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.013), i; this.a += 1.6 * k * dt; this.lr += (this.R[this.ln] - this.lr) * Math.min(1, dt * 10);
      this.sp -= dt; if (this.sp <= 0 && this.os.length < Math.min(4, 2 + Math.floor(this.t / 15))) { this.sp = rnd(0.9, 1.8); var l0 = Math.floor(Math.random() * 2); this.os.push({ a: this.a + PI + rnd(-0.5, 0.5), l: l0, lr: this.R[l0], sw: rnd(1, 3) }); }
      var px = this.ox + Math.cos(this.a) * this.lr, py = this.oy + Math.sin(this.a) * this.lr;
      for (i = this.os.length - 1; i >= 0; i--) { var o = this.os[i]; o.a -= 1.2 * k * dt; o.sw -= dt; var dA = ((o.a - this.a) % TAU + TAU) % TAU; if (o.sw <= 0 && dA > 2) { o.sw = rnd(1.5, 3.5); if (Math.random() < 0.4) o.l = 1 - o.l; } o.lr += (this.R[o.l] - o.lr) * Math.min(1, dt * 3);
        var ex = this.ox + Math.cos(o.a) * o.lr, ey = this.oy + Math.sin(o.a) * o.lr; if (Math.hypot(ex - px, ey - py) < 34 && this.invuln <= 0) { smp("punch", 0.5, 0.6); syn("crack", 0.4); this.burst(px, py, "#ff9f1c", 10); this.os.splice(i, 1); this.hurt(); if (this.state !== "play") return; } }
      for (i = 0; i < this.st2.length; i++) { var s = this.st2[i], sx = this.ox + Math.cos(s.a) * this.R[s.l], sy = this.oy + Math.sin(s.a) * this.R[s.l]; if (Math.hypot(sx - px, sy - py) < 28) { smp("star", 0.3, 1.2); this.good(1, sx, sy - 30, false); s.a = this.a + rnd(1.5, 4.5); s.l = Math.floor(Math.random() * 2); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, ox = this.ox, oy = this.oy; c.fillStyle = "#7cbf5a"; c.fillRect(0, 0, W, H); for (i = 0; i < 6; i++) art(c, "rc_tree_large", (i * 113) % (W - 80) + 30, i % 2 ? this.pt + 70 : H - this.pb - 50, 70);
      c.fillStyle = "#5d6570"; c.beginPath(); c.arc(ox, oy, this.R[1] + 28, 0, TAU); c.fill(); c.fillStyle = "#7cbf5a"; c.beginPath(); c.arc(ox, oy, this.R[0] - 28, 0, TAU); c.fill(); art(c, "rc_tree_large", ox, oy, 60);
      c.strokeStyle = "#ffffff"; c.lineWidth = 3; c.setLineDash([14, 12]); c.beginPath(); c.arc(ox, oy, (this.R[0] + this.R[1]) / 2, 0, TAU); c.stroke(); c.setLineDash([]); c.strokeStyle = "#ffd23f"; c.beginPath(); c.arc(ox, oy, this.R[1] + 26, 0, TAU); c.stroke(); c.beginPath(); c.arc(ox, oy, this.R[0] - 26, 0, TAU); c.stroke();
      for (i = 0; i < this.st2.length; i++) { var s = this.st2[i]; art(c, "pr_star", ox + Math.cos(s.a) * this.R[s.l], oy + Math.sin(s.a) * this.R[s.l], 26); }
      for (i = 0; i < this.os.length; i++) { var o = this.os[i]; c.save(); c.translate(ox + Math.cos(o.a) * o.lr, oy + Math.sin(o.a) * o.lr); c.rotate(o.a + PI); art(c, "rc_car_blue_2", 0, 0, 26); c.restore(); }
      c.save(); c.translate(ox + Math.cos(this.a) * this.lr, oy + Math.sin(this.a) * this.lr); c.rotate(this.a); c.globalAlpha = this.fadeA(); art(c, "rc_car_red_1", 0, 0, 26); c.restore(); c.globalAlpha = 1;
      var px = ox + Math.cos(this.a) * this.lr, py = oy + Math.sin(this.a) * this.lr, dn = false; for (i = 0; i < this.os.length; i++) { var o2 = this.os[i]; if (o2.l === this.ln) { var da = ((o2.a - this.a) % TAU + TAU) % TAU; if (da < 1.0) dn = true; } } if (dn) this.ghost(this.cx, H - this.pb - 40, now);
    }
  }), "road", ["Tocá para cambiar de carril", "Esquivá a los de frente", "Perdés si chocás"]);

  /* L4. Huevos: ruedan por cuatro rampas; tocá la rampa para poner la canasta donde va a caer el huevo */
  RG("huevos", "Huevos", "Los huevos ruedan por cuatro rampas: tocá la rampa donde está por caer uno para ponerle la canasta abajo.", "#ffd23f", G("Huevos", { jz: true, real: true,
    init: function () { this.pos = 0; this.es = []; this.sp = 1; this.br = []; this.lx = 30; this.rx = this.W - 100; this.y0 = this.H * 0.36; this.y1 = this.H * 0.56; },
    rp: function (i) { var left = i % 2 === 0, top = i < 2; return { x0: left ? this.lx : this.rx, y0: top ? this.y0 : this.y1, x1: left ? this.cx - 75 : this.cx + 25, y1: (top ? this.y0 : this.y1) + 70 }; },
    act: function (x, y) { var left = x < this.cx - 25, top = y < (this.y0 + this.y1) / 2 + 35; this.pos = (top ? 0 : 2) + (left ? 0 : 1); smp("click", 0.15, 1.3); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.012), i; this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / k; this.es.push({ r: Math.floor(Math.random() * 4), u: 0, v: rnd(0.32, 0.42) * k }); syn("chirp", 0.12, 0.7); }
      for (i = this.es.length - 1; i >= 0; i--) { var e = this.es[i]; e.u += e.v * dt; if (Math.floor(e.u * 5) !== Math.floor((e.u - e.v * dt) * 5)) syn("step", 0.06, 1.8); if (e.u >= 1) { this.es.splice(i, 1); if (this.pos === e.r) { smp("soft", 0.35, 1.3); this.good(1, this.rp(e.r).x1, this.rp(e.r).y1 - 30, false); } else { var p = this.rp(e.r); this.br.push({ x: p.x1, tm: 0 }); syn("crack", 0.45, 1.2); syn("splash", 0.2, 2); this.hurt(); if (this.state !== "play") return; } } }
      for (i = this.br.length - 1; i >= 0; i--) { this.br[i].tm += dt; if (this.br[i].tm > 1.2) this.br.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#cfe9f5"; c.fillRect(0, 0, W, H); c.fillStyle = "#c98a4b"; c.fillRect(0, this.y1 + 150, W, H); c.fillStyle = "#e3c27f"; c.fillRect(0, this.y1 + 150, W, 8);
      c.fillStyle = "#b3322f"; c.fillRect(0, this.pt + 60, W, 30); for (i = 0; i < 4; i++) { var p = this.rp(i); c.strokeStyle = "#8a5a33"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(p.x0, p.y0); c.lineTo(p.x1, p.y1); c.stroke(); c.save(); c.translate(p.x0 + (i % 2 ? 20 : -20) * 0, p.y0 - 24); art(c, "an_chicken", 0, 0, 46); c.restore(); }
      for (i = 0; i < this.es.length; i++) { var e = this.es[i], p2 = this.rp(e.r), ex = p2.x0 + (p2.x1 - p2.x0) * e.u, ey = p2.y0 + (p2.y1 - p2.y0) * e.u - 10; c.save(); c.translate(ex, ey); c.rotate(e.u * 12 * (e.r % 2 ? -1 : 1)); c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(0, 0, 9, 12, 0, 0, TAU); c.fill(); c.restore(); }
      for (i = 0; i < this.br.length; i++) { var b = this.br[i]; c.fillStyle = "#fffaf0"; c.beginPath(); c.ellipse(b.x, this.y1 + 150, 16, 5, 0, 0, TAU); c.fill(); dot(c, b.x, this.y1 + 148, 6, "#ffc21a"); }
      var pp = this.rp(this.pos), wx = this.cx - 25 + (this.pos % 2 ? 30 : -30); c.globalAlpha = this.fadeA(); person(c, "tn_m_hold", wx, this.y1 + 100, 110, this.pos % 2 === 0); c.globalAlpha = 1;
      c.fillStyle = "#c98a4b"; c.beginPath(); c.moveTo(pp.x1 - 24, pp.y1 + 6); c.lineTo(pp.x1 + 24, pp.y1 + 6); c.lineTo(pp.x1 + 18, pp.y1 + 30); c.lineTo(pp.x1 - 18, pp.y1 + 30); c.fill(); c.strokeStyle = "#8a5a33"; c.lineWidth = 2; c.beginPath(); c.moveTo(pp.x1 - 20, pp.y1 + 14); c.lineTo(pp.x1 + 20, pp.y1 + 14); c.stroke(); c.strokeStyle = "#5d6570"; c.beginPath(); c.moveTo(wx, this.y1 + 80); c.lineTo(pp.x1, pp.y1 + 8); c.stroke();
      var w = null; for (i = 0; i < this.es.length; i++) if (!w || this.es[i].u > w.u) w = this.es[i]; if (w && w.r !== this.pos && w.u > 0.4) { var p3 = this.rp(w.r); this.ghost((p3.x0 + p3.x1) / 2, (p3.y0 + p3.y1) / 2 + 20, now); }
    }
  }), "farm", ["Tocá la rampa", "Poné la canasta abajo", "Perdés si se rompe un huevo"]);

  /* L5. Plástico de burbujas: sube una hoja de burbujas; reventalas todas antes de que se vayan */
  RG("burbujas2", "Plástico de burbujas", "Sube una hoja de plástico con burbujas: tocalas para reventarlas antes de que se vayan por arriba.", "#9fe3ff", G("Burbujas2", { jz: true, real: true,
    init: function () { this.cols = 5; this.cw = (this.W - 90) / this.cols; this.rows = []; this.off = 0; this.ny = this.H; this.miss = 0; },
    act: function (x, y) { var b = null, bd = this.cw * 0.6; for (var r = 0; r < this.rows.length; r++) { var R = this.rows[r]; for (var i = 0; i < this.cols; i++) { if (!R.b[i]) continue; var bx = 10 + this.cw * (i + 0.5) + (R.odd ? this.cw * 0.25 : -this.cw * 0.25) * 0, by = R.y; var d = Math.hypot(bx - x, by - y); if (d < bd) { bd = d; b = [R, i, bx, by]; } } }
      if (b) { b[0].b[b[1]] = 0; smp("pop", 0.55, rnd(1.1, 1.6)); syn("crack", 0.12, rnd(1.6, 2.2)); this.good(1, b[2], b[3] - 24, false); } },
    step: function (dt) {
      var v = 70 * (1 + Math.min(1.4, this.t * 0.014)), i, j; for (i = 0; i < this.rows.length; i++) this.rows[i].y -= v * dt; this.ny -= v * dt;
      while (this.ny < this.H + 40) { var bb = []; for (j = 0; j < this.cols; j++) bb.push(Math.random() < 0.55 ? 1 : 0); this.rows.push({ y: this.ny, b: bb }); this.ny += this.cw; }
      for (i = this.rows.length - 1; i >= 0; i--) { var R = this.rows[i]; if (R.y < this.pt + 30) { var left = 0; for (j = 0; j < this.cols; j++) left += R.b[j]; this.rows.splice(i, 1); if (left) { syn("squeak", 0.3, 0.5); this.hurt(); if (this.state !== "play") return; } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, j; c.fillStyle = "#e8d3a8"; c.fillRect(0, 0, W, H); c.fillStyle = "#d9c194"; for (i = 0; i < W; i += 30) c.fillRect(i, 0, 3, H);
      c.fillStyle = "rgba(210,235,250,0.55)"; c.fillRect(6, 0, W - 82, H);
      for (i = 0; i < this.rows.length; i++) { var R = this.rows[i]; for (j = 0; j < this.cols; j++) { var bx = 10 + this.cw * (j + 0.5), by = R.y, r = this.cw * 0.38; if (R.b[j]) { dot(c, bx, by, r, "rgba(190,225,245,0.95)"); c.strokeStyle = "rgba(140,190,220,0.9)"; c.lineWidth = 2; c.beginPath(); c.arc(bx, by, r, 0, TAU); c.stroke(); c.fillStyle = "rgba(255,255,255,0.85)"; c.beginPath(); c.ellipse(bx - r * 0.35, by - r * 0.35, r * 0.25, r * 0.15, -0.7, 0, TAU); c.fill(); } else { c.strokeStyle = "rgba(140,190,220,0.6)"; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - r * 0.6, by); c.lineTo(bx - r * 0.1, by - r * 0.3); c.lineTo(bx + r * 0.3, by + r * 0.2); c.lineTo(bx + r * 0.6, by - r * 0.1); c.stroke(); } } }
      c.fillStyle = "rgba(255,77,109,0.25)"; c.fillRect(0, this.pt + 26, W - 76, 4);
      var top = null; for (i = 0; i < this.rows.length; i++) { var R2 = this.rows[i]; for (j = 0; j < this.cols; j++) if (R2.b[j] && R2.y > this.pt + 40 && (!top || R2.y < top[1])) top = [10 + this.cw * (j + 0.5), R2.y]; } if (top) this.ghost(top[0], top[1], now);
    }
  }), "workshop", ["Tocá las burbujas", "Reventalas todas", "Perdés si se escapa alguna"]);

  /* L6. Dron: mantené de un lado para ir para ese lado y subir; soltá y baja. Agarrá los paquetes */
  RG("dron", "Dron", "Mantené apretado a la izquierda para ir a la izquierda y a la derecha para ir a la derecha; el dron sube mientras apretás. Agarrá los paquetes y esquivá los pájaros.", "#4dc3ff", G("Dron", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = this.cx - 25; this.y = this.H * 0.5; this.vx = 0; this.vy = 0; this.side = 0; this.pk = null; this.bs = []; this.sp = 4; this.tilt = 0; },
    drag: function (x) { this.side = x < this.cx - 25 ? -1 : 1; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01), i; if (this.holding) { this.vx += this.side * 420 * dt; this.vy -= 700 * dt; if (Math.random() < dt * 10) syn("buzz", 0.05, 2.2); } this.vy += 420 * dt; this.vx *= Math.pow(0.4, dt); this.vy *= Math.pow(0.6, dt); this.vy = clamp(this.vy, -260, 260); this.vx = clamp(this.vx, -240, 240);
      this.x += this.vx * dt; this.y += this.vy * dt; this.tilt += ((this.holding ? this.side * 0.35 : 0) - this.tilt) * Math.min(1, dt * 8);
      if (this.x < 30) { this.x = 30; this.vx = 0; } if (this.x > this.W - 95) { this.x = this.W - 95; this.vx = 0; } if (this.y < this.pt + 50) { this.y = this.pt + 50; this.vy = 0; }
      if (this.y > this.H - this.pb - 50) { if (this.vy > 120) smp("metal", 0.2, 0.8); this.y = this.H - this.pb - 50; this.vy = 0; this.vx *= 0.8; }
      if (!this.pk) this.pk = { x: rnd(40, this.W - 110), y: rnd(this.pt + 90, this.H - this.pb - 160) };
      if (Math.hypot(this.pk.x - this.x, this.pk.y - this.y) < 40) { smp("confirm", 0.3, 1.2); syn("ding", 0.2, 1.3); this.good(1, this.pk.x, this.pk.y - 30, false); this.pk = null; }
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(2, 3.2) / k; var d = Math.random() < 0.5 ? 1 : -1; this.bs.push({ x: d > 0 ? -30 : this.W + 30, y: rnd(this.pt + 80, this.H - this.pb - 120), d: d, v: rnd(80, 120) * k }); syn("chirp", 0.15, 0.8); }
      for (i = this.bs.length - 1; i >= 0; i--) { var b = this.bs[i]; b.x += b.d * b.v * dt; b.y += Math.sin(b.x / 40) * 30 * dt; if (Math.hypot(b.x - this.x, b.y - this.y) < 30 && this.invuln <= 0) { syn("squeak", 0.4, 0.6); smp("punch", 0.3); this.hurt(); if (this.state !== "play") return; } if (b.x < -50 || b.x > this.W + 50) this.bs.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; nightCity(c, W, H, H - this.pb - 40, 9); c.fillStyle = "rgba(255,180,120,0.18)"; c.fillRect(0, 0, W, H);
      if (this.pk) { var p = this.pk, bob = Math.sin(now / 300) * 4; c.fillStyle = "#c98a4b"; c.fillRect(p.x - 16, p.y - 14 + bob, 32, 28); c.fillStyle = "#e3c27f"; c.fillRect(p.x - 4, p.y - 14 + bob, 8, 28); c.strokeStyle = "rgba(255,255,255,0.5)"; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y + bob, 26 + Math.sin(now / 200) * 3, 0, TAU); c.stroke(); }
      for (i = 0; i < this.bs.length; i++) { var b = this.bs[i]; c.save(); c.translate(b.x, b.y); c.scale(-b.d, 1); art(c, Math.floor(now / 80) % 2 ? "pr_fly" : "pr_fly_move", 0, 0, 40); c.restore(); }
      c.save(); c.translate(this.x, this.y); c.rotate(this.tilt); c.globalAlpha = this.fadeA(); c.fillStyle = "#3a4048"; c.fillRect(-34, -4, 68, 6); c.fillStyle = "#e8e8ec"; c.beginPath(); c.ellipse(0, 4, 18, 12, 0, 0, TAU); c.fill(); dot(c, 0, 6, 5, "#2b2d33"); dot(c, 0, 6, 2, "#4dc3ff");
      for (var s = -1; s <= 1; s += 2) { c.fillStyle = "#3a4048"; c.fillRect(s * 32 - 2, -10, 4, 8); var rw = Math.abs(Math.sin(now / 20 + s)) * 16 + 4; c.fillStyle = "rgba(200,210,220,0.7)"; c.fillRect(s * 32 - rw, -12, rw * 2, 3); }
      c.strokeStyle = "#3a4048"; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, 14); c.lineTo(-14, 22); c.moveTo(10, 14); c.lineTo(14, 22); c.stroke(); c.restore(); c.globalAlpha = 1;
      if (this.ctlT < 2.5) { c.fillStyle = "rgba(255,255,255,0.12)"; c.fillRect(0, H - this.pb - 140, this.cx - 27, 120); c.fillRect(this.cx - 23, H - this.pb - 140, W - this.cx - 52, 120); this.ghostHold(this.pk && this.pk.x < this.x ? W * 0.2 : W * 0.65, H - this.pb - 80, now); }
    }
  }), "city", ["Mantené de un lado", "Agarrá los paquetes", "Perdés si chocás o caés"]);

  /* L7. León de circo: el aro de fuego sube y baja; tocá para que el león salte justo por el medio */
  RG("leon", "León de circo", "El aro de fuego sube y baja: tocá para que el león salte y pase justo por el medio del aro.", "#ff9f1c", G("Leon", { jz: true, real: true, noRamp: true,
    init: function () { this.gy = this.H - this.pb - 120; this.lx = 80; this.jt = -1; this.jh = 0; this.rg2 = null; this.nr = 0.5; this.ph = 0; },
    act: function () { if (this.jt >= 0) return; this.jt = 0; syn("whoosh", 0.3, 0.8); syn("thud", 0.15, 1.5); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012); if (this.jt >= 0) { this.jt += dt; var u = this.jt / 0.8; if (u >= 1) { this.jt = -1; this.jh = 0; syn("thud", 0.3, 0.9); } else this.jh = 4 * 170 * u * (1 - u); }
      if (!this.rg2) { this.nr -= dt; if (this.nr <= 0) { this.rg2 = { x: this.W + 40, v: 150 * k, a: rnd(0, 6), w: rnd(1.6, 2.6) * Math.sqrt(k), amp: rnd(50, 80) }; syn("sizzle", 0.15); } return; }
      var r = this.rg2; r.x -= r.v * dt; r.a += r.w * dt; var ry = this.gy - 120 - Math.sin(r.a) * r.amp;
      if (!r.chk && r.x < this.lx + 10) { r.chk = 1; var ly = this.gy - 40 - this.jh; if (Math.abs(ly - ry) < 36) { syn("cheer", 0.3); syn("whoosh", 0.3, 1.2); this.good(1, this.lx, ry - 60, Math.abs(ly - ry) < 12); } else { syn("sizzle", 0.5); syn("squeak", 0.4, 0.5); this.hurt(); if (this.state !== "play") return; } }
      if (r.x < -60) { this.rg2 = null; this.nr = rnd(0.2, 0.7) / k; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; for (i = 0; i < W; i += 40) { c.fillStyle = (i / 40) % 2 ? "#c23b32" : "#f4efe4"; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 40, 0); c.lineTo(W / 2 - 25 + (i - W / 2) * 0.2, this.pt + 140); c.fill(); }
      c.fillStyle = "#2b1d3a"; c.fillRect(0, this.pt + 140, W, H); for (i = 0; i < 30; i++) dot(c, (i * 47) % W, this.pt + 180 + (i % 4) * 22, 10, "#3a2a50");
      c.fillStyle = "#c2563a"; c.beginPath(); c.ellipse(W / 2 - 25, this.gy + 40, W * 0.7, 70, 0, 0, TAU); c.fill(); c.fillStyle = "#e3a35a"; c.beginPath(); c.ellipse(W / 2 - 25, this.gy + 40, W * 0.62, 56, 0, 0, TAU); c.fill();
      c.fillStyle = "#ff4d6d"; c.fillRect(this.lx - 40, this.gy - 2, 80, 30); c.fillStyle = "#ffd23f"; c.fillRect(this.lx - 40, this.gy - 2, 80, 6);
      var r = this.rg2; if (r) { var ry = this.gy - 120 - Math.sin(r.a) * r.amp; c.strokeStyle = "#5d6570"; c.lineWidth = 2; c.beginPath(); c.moveTo(r.x, this.pt + 140); c.lineTo(r.x, ry - 50); c.stroke(); c.strokeStyle = "#8f98a3"; c.lineWidth = 6; c.beginPath(); c.ellipse(r.x, ry, 14, 46, 0, 0, TAU); c.stroke();
        for (i = 0; i < 12; i++) { var a = i / 12 * TAU, fx = r.x + Math.cos(a) * 16, fy = ry + Math.sin(a) * 48; c.fillStyle = i % 2 ? "#ff9f1c" : "#ffd23f"; c.beginPath(); c.moveTo(fx - 5, fy); c.quadraticCurveTo(fx + Math.cos(a) * 10, fy - 14 - Math.sin(now / 60 + i) * 5, fx + 5, fy); c.fill(); } }
      var ly = this.gy - 40 - this.jh; c.save(); c.translate(this.lx, ly); c.globalAlpha = this.fadeA(); var st = this.jt >= 0 ? 1 : 0, lg = Math.sin(now / 120) * 4 * (1 - st);
      c.fillStyle = "#d9a04a"; c.fillRect(-26 + lg, 4, 8, 22 - st * 8); c.fillRect(16 - lg, 4, 8, 22 - st * 8); c.beginPath(); c.ellipse(0, 0, 32, 16, st * -0.2, 0, TAU); c.fill(); c.strokeStyle = "#d9a04a"; c.lineWidth = 4; c.beginPath(); c.moveTo(-30, -2); c.quadraticCurveTo(-48, -14, -44, -26); c.stroke(); dot(c, -44, -27, 5, "#8a4a1a");
      dot(c, 30, -10, 20, "#8a4a1a"); dot(c, 32, -10, 13, "#e8b45a"); dot(c, 36, -13, 2.5, "#1b1e24"); dot(c, 42, -6, 3, "#5a2a1a"); c.restore(); c.globalAlpha = 1;
      if (r && this.jt < 0) { var tl = (r.x - this.lx) / r.v; if (tl > 0.3 && tl < 0.5) this.ghost(this.cx + 60, H - this.pb - 40, now); }
    }
  }), "circus", ["Tocá para saltar", "Pasá por el medio del aro", "Perdés si te quemás"]);

  /* L8. Soldador: la costura pasa bajo el soplete; mantené mientras hay costura y soltá en los huecos */
  RG("soldador", "Soldador", "La costura de metal pasa bajo el soplete: mantené apretado mientras pasa la raya y soltá en los huecos para no agujerear la chapa.", "#ff9f1c", G("Soldador", { jz: true, real: true, ctl: "hold",
    init: function () { this.tx = this.cx - 25; this.ty = this.H * 0.48; this.segs = []; this.nx = this.W * 0.7; this.lp = synLoop("sizzle"); this.sp2 = []; this.burnt = 0; this.wl = []; },
    step: function (dt) {
      var v = 110 * (1 + Math.min(1.2, this.t * 0.012)), i; this.nx -= v * dt; while (this.nx < this.W + 200) { var len = rnd(60, 160), gap = rnd(50, 100); this.segs.push({ x: this.nx, len: len, done: 0, w: 0 }); this.nx += len + gap; }
      var on = null; for (i = this.segs.length - 1; i >= 0; i--) { var s = this.segs[i]; s.x -= v * dt; if (this.tx >= s.x && this.tx <= s.x + s.len) on = s; if (s.x + s.len < this.tx && !s.done) { s.done = 1; if (s.w / s.len > 0.75) { syn("ding", 0.25, 1.3); this.good(1, this.tx - 30, this.ty - 70, s.w / s.len > 0.92); } else { smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } } if (s.x + s.len < -20) this.segs.splice(i, 1); }
      for (i = this.wl.length - 1; i >= 0; i--) { this.wl[i].x -= v * dt; if (this.wl[i].x < -20) this.wl.splice(i, 1); }
      if (this.holding) { this.lp.set(0.25, 1.2); if (on) { on.w += v * dt; this.wl.push({ x: this.tx, ok: 1 }); } else { this.burnt += dt; this.wl.push({ x: this.tx, ok: 0 }); if (this.burnt > 0.12) { this.burnt = 0; syn("crack", 0.4, 0.7); smp("hurt", 0.3); this.hurt(); if (this.state !== "play") return; } } for (i = 0; i < 2; i++) this.sp2.push({ x: this.tx, y: this.ty, vx: rnd(-160, 160), vy: rnd(-260, -60), l: 0.4 }); } else { this.lp.set(0.0001, 1); this.burnt = 0; }
      for (i = this.sp2.length - 1; i >= 0; i--) { var p = this.sp2[i]; p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.l -= dt; if (p.l <= 0) this.sp2.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, ty = this.ty; c.fillStyle = "#2b2f38"; c.fillRect(0, 0, W, H); c.fillStyle = "#353a45"; for (i = 0; i < W; i += 60) c.fillRect(i, 0, 3, H);
      c.fillStyle = "#8f98a3"; c.fillRect(0, ty - 50, W, 100); c.fillStyle = "#a8b0ba"; c.fillRect(0, ty - 50, W, 8); c.fillStyle = "#6f777f"; c.fillRect(0, ty + 42, W, 8); for (i = 0; i < 12; i++) dot(c, ((i * 60 - now / 10) % (W + 60) + W + 60) % (W + 60) - 30, ty - 38, 3, "#6f777f");
      for (i = 0; i < this.segs.length; i++) { var s = this.segs[i]; c.strokeStyle = "rgba(40,40,50,0.8)"; c.lineWidth = 4; c.setLineDash([8, 5]); c.beginPath(); c.moveTo(s.x, ty); c.lineTo(s.x + s.len, ty); c.stroke(); c.setLineDash([]); }
      for (i = 0; i < this.wl.length; i++) { var w = this.wl[i]; if (w.ok) { c.fillStyle = "#c9a26a"; c.fillRect(w.x - 2, ty - 5, 4, 10); } else { dot(c, w.x, ty, 7, "#1b1e24"); } }
      c.fillStyle = "#3a4048"; c.fillRect(this.tx - 10, ty - 160, 20, 110); c.fillStyle = "#ff9f1c"; c.fillRect(this.tx - 14, ty - 120, 28, 14); c.fillStyle = "#c98a4b"; c.beginPath(); c.moveTo(this.tx - 6, ty - 50); c.lineTo(this.tx + 6, ty - 50); c.lineTo(this.tx + 2, ty - 16); c.lineTo(this.tx - 2, ty - 16); c.fill();
      if (this.holding) { dot(c, this.tx, ty - 8, 14, "rgba(160,220,255,0.6)"); dot(c, this.tx, ty - 8, 7, "#ffffff"); }
      for (i = 0; i < this.sp2.length; i++) dot(c, this.sp2[i].x, this.sp2[i].y, 2, "#ffd23f");
      var on = false; for (i = 0; i < this.segs.length; i++) { var s2 = this.segs[i]; if (this.tx >= s2.x - 20 && this.tx <= s2.x + s2.len) on = true; } if (on && !this.holding) this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "workshop", ["Mantené sobre la raya", "Soltá en los huecos", "Perdés si agujereás"]);

  /* L9. Broma: tocá para volcar el balde de agua justo cuando el profe pasa por la puerta */
  RG("broma", "Broma del balde", "El profe camina, se frena y vuelve a caminar: tocá para volcar el balde justo cuando pasa debajo de la puerta.", "#4dc3ff", G("Broma", { jz: true, real: true,
    init: function () { this.dx = this.cx - 25; this.gy = this.H - this.pb - 120; this.pp = null; this.np = 0.5; this.wt = null; },
    act: function () { if (this.wt || !this.pp) return; this.wt = { y: this.gy - 200, vy: 0, tm: 0 }; syn("splash", 0.2, 1.4); smp("tin", 0.3, 1.2); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012); if (!this.pp) { this.np -= dt; if (this.np <= 0) { var d = Math.random() < 0.5 ? 1 : -1; this.pp = { x: d > 0 ? -40 : this.W + 20, d: d, v: rnd(70, 110) * k, st: 0, nt: rnd(0.6, 1.4), k: Math.random() < 0.5 ? "tn_m" : "tn_f" }; } return; }
      var p = this.pp; p.nt -= dt; if (p.nt <= 0) { p.st = p.st ? 0 : 1; p.nt = p.st ? rnd(0.3, 0.9) : rnd(0.5, 1.4); }
      if (!p.st) p.x += p.d * p.v * dt;
      if (this.wt) { var w = this.wt; w.vy += 1000 * dt; w.y += w.vy * dt; if (w.y > this.gy - 90) { var hit = Math.abs(p.x - this.dx) < 40 && !p.wet; syn("splash", 0.6, 0.9); if (hit) { p.wet = 1; p.st = 1; p.nt = 0.8; syn("squeak", 0.3, 0.6); this.good(1, this.dx, this.gy - 180, Math.abs(p.x - this.dx) < 10); } else { this.hurt(); } this.wt = null; this.puddle = 0.8; if (this.state !== "play") return; } }
      if (this.puddle) this.puddle = Math.max(0, this.puddle - dt * 0.5);
      if (p.x < -60 || p.x > this.W + 40) { if (!p.wet) { smp("error", 0.3); this.hurt(); } this.pp = null; this.np = rnd(0.4, 1.0); if (this.state !== "play") return; }
      if (p.wet && p.nt <= 0.05) p.v = 220;
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, dx = this.dx, gy = this.gy; c.fillStyle = "#e9e2c8"; c.fillRect(0, 0, W, H); c.fillStyle = "#cfe0c8"; c.fillRect(0, this.pt + 60, W, gy - this.pt - 140); c.fillStyle = "#3a6a4a"; c.fillRect(30, this.pt + 90, W - 160, 4);
      c.fillStyle = "#b8925f"; c.fillRect(0, gy, W, H); c.fillStyle = "#a07c4c"; for (i = 0; i < W; i += 50) c.fillRect(i, gy, 3, H);
      c.fillStyle = "#8a5a33"; c.fillRect(dx - 56, gy - 200, 112, 200); c.fillStyle = "#3a2516"; c.fillRect(dx - 46, gy - 190, 92, 190); c.fillStyle = "#a8743f"; c.fillRect(dx - 60, gy - 206, 120, 8);
      if (this.puddle) { c.fillStyle = "rgba(77,170,255," + this.puddle * 0.6 + ")"; c.beginPath(); c.ellipse(dx, gy + 6, 60, 8, 0, 0, TAU); c.fill(); }
      var p = this.pp; if (p) { var walking = !p.st; person(c, p.k + (walking ? "_walk" + (Math.floor(now / 150) % 4) : "_idle"), p.x, gy - 50, 100, p.d < 0); if (p.wet) { for (i = 0; i < 4; i++) dot(c, p.x - 14 + i * 9, gy - 90 + ((now / 4 + i * 20) % 50), 3, "#4daaff"); } }
      if (!this.wt) { c.save(); c.translate(dx, gy - 222); c.fillStyle = "#8f98a3"; c.beginPath(); c.moveTo(-20, -18); c.lineTo(20, -18); c.lineTo(15, 14); c.lineTo(-15, 14); c.fill(); c.fillStyle = "#4daaff"; c.fillRect(-18, -18, 36, 6); c.strokeStyle = "#5d6570"; c.lineWidth = 2; c.beginPath(); c.arc(0, -18, 18, PI, 0); c.stroke(); c.restore(); }
      else { var w = this.wt; c.fillStyle = "rgba(77,170,255,0.85)"; c.beginPath(); c.ellipse(dx, w.y, 26, 34, 0, 0, TAU); c.fill(); c.save(); c.translate(dx + 30, gy - 222); c.rotate(1.8); c.fillStyle = "#8f98a3"; c.fillRect(-18, -16, 36, 30); c.restore(); }
      if (p && !this.wt) { var tt = Math.sqrt(2 * 110 / 1000), fx = p.x + (p.st ? 0 : p.d * p.v * tt); if (Math.abs(fx - dx) < 14 && !p.wet) this.ghost(this.cx + 60, H - this.pb - 40, now); }
    }
  }), "build", ["Tocá para volcar el balde", "Cuando pasa por la puerta", "Perdés si lo errás o se escapa"]);

  /* L10. Remate: tu compañera levanta la pelota; tocá para saltar y rematar arriba de la red */
  RG("remate", "Remate", "Tu compañera levanta la pelota: tocá para saltar y rematarla cuando está arriba, cerca de la red.", "#ffd23f", G("Remate", { jz: true, real: true, noRamp: true,
    init: function () { this.gy = this.H - this.pb - 110; this.nx = this.W * 0.62; this.px = this.W * 0.5; this.jt = -1; this.jh = 0; this.ball = null; this.nb = 0.6; this.sp2 = null; },
    act: function () { if (this.jt >= 0) return; this.jt = 0; syn("step", 0.4, 0.8); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01); if (this.jt >= 0) { this.jt += dt; var u = this.jt / 0.7; if (u >= 1) { this.jt = -1; this.jh = 0; syn("step", 0.3, 0.7); } else this.jh = 4 * 120 * u * (1 - u); }
      if (!this.ball) { this.nb -= dt; if (this.nb <= 0) { var T = rnd(1.0, 1.4) / Math.sqrt(k); this.ball = { x: 60, y: this.gy - 90, T: T, tm: 0, hx: this.px + 14, hy: this.gy - 236 - rnd(0, 22) }; smp("punch", 0.25, 1.4); } }
      if (this.ball) { var b = this.ball; if (b.hit) { b.x += 700 * dt; b.y += b.vy * dt; b.vy += 600 * dt; if (b.y > this.gy + 10) { syn("thud", 0.4, 1.2); this.ball = null; this.nb = rnd(0.4, 0.8); } return; }
        b.tm += dt; var u2 = b.tm / b.T, g = 2 * (this.gy - 90 - b.hy) / Math.pow(b.T, 2); b.x = 60 + (b.hx - 60) * u2; b.y = this.gy - 90 - (g * b.T) * b.tm + 0.5 * g * b.tm * b.tm;
        var hx = this.px + 14, hy = this.gy - 120 - this.jh; if (this.jt >= 0 && Math.hypot(b.x - hx, b.y - hy) < 34) { b.hit = 1; b.vy = 150; smp("punch", 0.6, 1.1); syn("crowd", 0.15); this.good(1, b.x, b.y - 40, this.jh > 90); return; }
        if (b.y > this.gy + 10) { syn("thud", 0.4, 1); smp("error", 0.3); this.ball = null; this.nb = 0.6; this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#9fdcf5"; c.fillRect(0, 0, W, H); art(c, "jp_sun1", 70, this.pt + 80, 60); c.fillStyle = "#2f8fd0"; c.fillRect(0, this.gy - 210, W, 40); c.fillStyle = "#f2d59a"; c.fillRect(0, this.gy - 170, W, H); c.fillStyle = "#e3c27f"; for (i = 0; i < 40; i++) c.fillRect((i * 71) % W, this.gy - 160 + (i * 37) % 250, 8, 3);
      c.fillStyle = "#5d6570"; c.fillRect(this.nx - 3, this.gy - 170, 6, 170); c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 1; for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(this.nx, this.gy - 170 + i * 10); c.lineTo(this.nx + 2, this.gy - 170 + i * 10); c.stroke(); } c.fillStyle = "#ffffff"; c.fillRect(this.nx - 4, this.gy - 172, 8, 6); c.strokeStyle = "rgba(40,40,40,0.5)"; for (i = 0; i < 6; i++) { c.beginPath(); c.moveTo(this.nx - 2, this.gy - 170 + i * 12); c.lineTo(this.nx + 2, this.gy - 170 + i * 12); c.stroke(); }
      person(c, "tn_f_hold", 50, this.gy - 50, 100, false); person(c, "tn_a_idle", this.W - 110, this.gy - 50, 100, true);
      c.globalAlpha = this.fadeA(); person(c, this.jt >= 0 ? "tn_m_jump" : "tn_m_idle", this.px, this.gy - 50 - this.jh, 100, false); c.globalAlpha = 1;
      if (this.ball) { var b = this.ball; c.fillStyle = "rgba(0,0,0,0.15)"; c.beginPath(); c.ellipse(b.x, this.gy + 4, 12, 3, 0, 0, TAU); c.fill(); art(c, "sp_ball_volley1", b.x, b.y, 26, null, now / 100); if (!b.hit && this.jt < 0) { var tl = b.T - b.tm; if (tl > 0.22 && tl < 0.45) this.ghost(this.cx + 60, H - this.pb - 40, now); } }
    }
  }), "beach", ["Tocá para saltar", "Rematá cuando está arriba", "Perdés si cae al piso"]);
