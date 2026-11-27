  /* ---------- 150 juegos nuevos, tanda F ---------- */

  /* F1. Dragón: mantené para tirar fuego a los robots; el fuego se gasta y se recarga cuando soltás */
  RG("dragon", "Dragón", "Mantené apretado para tirar fuego a los robots que vienen. El fuego se gasta: soltá para que se recargue.", "#ff4d6d", G("Dragon", { jz: true, real: true, ctl: "hold",
    init: function () { this.dx = this.W * 0.18; this.dy = this.H * 0.55; this.fuel = 1; this.en = []; this.sp = 1; this.fl = []; this.lp = synLoop("wind"); this.off = 0; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.off += 30 * dt; var fire = this.holding && this.fuel > 0; this.fuel = clamp(this.fuel + (fire ? -0.45 : 0.32) * dt, 0, 1); if (fire) { this.lp.set(0.16, 1.2); if (Math.random() < dt * 30) this.fl.push({ x: this.dx + 40, y: this.dy - 6, vx: rnd(380, 460), vy: rnd(-40, 40), t: 0 }); }
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / k; var c2 = ["blue", "red", "green"][Math.floor(Math.random() * 3)]; this.en.push({ x: this.W + 40, y: this.dy + rnd(-60, 60), v: rnd(50, 75) * k, hp: c2 === "red" ? 1.0 : 0.6, c: c2, ph: 0 }); }
      for (i = this.fl.length - 1; i >= 0; i--) { var f = this.fl[i]; f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t > 0.55) this.fl.splice(i, 1); }
      for (i = this.en.length - 1; i >= 0; i--) { var e = this.en[i]; e.ph += dt; e.x -= e.v * dt; var hot = false; if (fire) { var reach = this.dx + 40 + 0.55 * 420; if (e.x < reach && Math.abs(e.y - this.dy) < 70 + (e.x - this.dx) * 0.15) hot = true; } e.hot = hot; if (hot) { e.hp -= dt; if (e.hp <= 0) { this.en.splice(i, 1); smp("boom", 0.4, 1.1); syn("crack", 0.3); this.good(1, e.x, e.y - 30, false); this.burst(e.x, e.y, "#ff9f1c", 10); continue; } }
        if (e.x < this.dx + 30) { this.en.splice(i, 1); smp("punch", 0.5); syn("thud", 0.5); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_castles", W, H, this.off, "#cfeaf7"); var gy = this.dy + 90; c.fillStyle = "#7a838d"; c.fillRect(0, gy, W, H); for (var x = 0; x < W + 64; x += 64) art(c, "pr_brickGrey", x + 32, gy + 32, 65);
      for (i = 0; i < this.en.length; i++) { var e = this.en[i]; c.save(); c.translate(e.x, e.y + 30); c.scale(-1, 1); if (e.hot) c.globalAlpha = 0.6 + Math.sin(now / 30) * 0.3; art(c, "rb_" + e.c + "Drive" + (Math.floor(e.ph * 6) % 2 + 1), 0, 0, 60); c.restore(); c.globalAlpha = 1; }
      for (i = 0; i < this.fl.length; i++) { var f = this.fl[i], q = f.t / 0.55; c.globalAlpha = 1 - q; dot(c, f.x, f.y, 8 + q * 22, q < 0.3 ? "#ffd23f" : (q < 0.6 ? "#ff9f1c" : "#ff4d6d")); } c.globalAlpha = 1;
      var x0 = this.dx, y0 = this.dy, fl = Math.sin(now / 150) * 6; c.fillStyle = "#2fa85f"; c.beginPath(); c.ellipse(x0 - 30, y0 + 30, 46, 30, 0, 0, TAU); c.fill(); c.fillStyle = "#1f8a4d"; c.beginPath(); c.moveTo(x0 - 50, y0 + 10); c.lineTo(x0 - 100, y0 - 30 + fl); c.lineTo(x0 - 20, y0 + 6); c.fill();
      c.fillStyle = "#2fa85f"; c.beginPath(); c.moveTo(x0 - 20, y0 + 20); c.quadraticCurveTo(x0, y0 - 20, x0 + 10, y0 - 10); c.lineTo(x0 + 20, y0 + 10); c.fill(); c.beginPath(); c.ellipse(x0 + 18, y0 - 8, 26, 18, 0.2, 0, TAU); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(x0 + 4, y0 - 24); c.lineTo(x0 - 4, y0 - 44); c.lineTo(x0 + 14, y0 - 26); c.fill(); dot(c, x0 + 22, y0 - 14, 5, "#ffffff"); dot(c, x0 + 24, y0 - 14, 2.5, "#111"); c.fillStyle = "#e8f5a0"; c.beginPath(); c.ellipse(x0 - 26, y0 + 40, 26, 14, 0, 0, TAU); c.fill();
      c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 20, 120, 10); c.fillStyle = this.fuel < 0.25 ? "#ff4d6d" : "#ff9f1c"; c.fillRect(20, this.pt + 20, 120 * this.fuel, 10);
      this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "build", ["Mantené para tirar fuego", "Quemá a los robots", "Perdés si llegan al dragón"]);

  /* F2. Lengua: tocá donde está la mosca para que la rana saque la lengua */
  RG("lengua", "Lengua", "Tocá donde está la mosca: la rana saca la lengua hasta ahí. Atrapalas antes de que se vayan.", "#3ddc84", G("Lengua", { jz: true, real: true,
    init: function () { this.fx = this.cx - 25; this.fy = this.H - this.pb - 110; this.fs = []; this.sp = 0.5; this.tg = null; },
    act: function (x, y) { if (this.tg) return; if (y > this.fy - 20) return; this.tg = { x: x, y: y, t: 0 }; syn("slurp", 0.35, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.sp -= dt; if (this.sp <= 0 && this.fs.length < 4) { this.sp = rnd(0.7, 1.3) / k; var a = rnd(0, TAU); this.fs.push({ x: rnd(40, this.W - 100), y: rnd(this.pt + 60, this.fy - 140), vx: Math.cos(a) * 60 * k, vy: Math.sin(a) * 40 * k, life: rnd(3.5, 5) / Math.sqrt(k), ph: rnd(0, 6), k: Math.random() < 0.5 ? "pr_fly" : "pr_bee" }); }
      for (i = this.fs.length - 1; i >= 0; i--) { var f = this.fs[i]; f.ph += dt; f.life -= dt; f.x += f.vx * dt + Math.sin(f.ph * 5) * 30 * dt; f.y += f.vy * dt + Math.cos(f.ph * 4) * 30 * dt; if (f.x < 30 || f.x > this.W - 80) f.vx = -f.vx; if (f.y < this.pt + 40 || f.y > this.fy - 120) f.vy = -f.vy; if (Math.random() < dt * 2) syn("buzz", 0.06, 1 + Math.random()); if (f.life <= 0) { this.fs.splice(i, 1); syn("buzz", 0.2, 1.6); this.hurt(); if (this.state !== "play") return; } }
      if (this.tg) { var g = this.tg; g.t += dt / 0.28; var p = g.t < 0.5 ? g.t * 2 : 2 - g.t * 2, tx = this.fx + (g.x - this.fx) * p, ty = this.fy - 20 + (g.y - this.fy + 20) * p; g.cx = tx; g.cy = ty;
        if (!g.got) for (i = this.fs.length - 1; i >= 0; i--) { var ff = this.fs[i]; if (Math.hypot(ff.x - tx, ff.y - ty) < 30) { g.got = ff.k; this.fs.splice(i, 1); syn("slurp", 0.4, 0.8); this.good(1, tx, ty - 20, false); break; } }
        if (g.t >= 1) { if (g.got) syn("boing", 0.2, 1.5); this.tg = null; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colorforest", W, H, 0, "#a6e3c9"); var gy = this.fy + 30; seaBg(c, W, 0, 0); c.fillStyle = "#3fa7d6"; c.fillRect(0, gy, W, H); c.fillStyle = "rgba(255,255,255,0.2)"; for (var x = -(now / 30 % 50); x < W; x += 50) c.fillRect(x, gy + 10, 24, 3);
      c.fillStyle = "#3ddc84"; c.beginPath(); c.ellipse(this.fx, gy + 6, 70, 18, 0, 0, TAU); c.fill(); c.fillStyle = "#2fa85f"; c.beginPath(); c.moveTo(this.fx, gy + 6); c.lineTo(this.fx + 70, gy); c.lineTo(this.fx + 60, gy + 14); c.fill();
      art(c, "pr_plantPurple", 50, gy - 10, 46); art(c, "pr_mushroomRed", W - 110, gy - 4, 34);
      for (i = 0; i < this.fs.length; i++) { var f = this.fs[i]; c.save(); c.translate(f.x, f.y); c.scale(f.vx < 0 ? 1 : -1, 1); if (f.life < 1) c.globalAlpha = 0.5 + Math.sin(now / 50) * 0.3; art(c, Math.floor(now / 60) % 2 ? f.k : f.k + "_move", 0, 0, 40); c.restore(); c.globalAlpha = 1; }
      if (this.tg && this.tg.cx != null) { c.strokeStyle = "#ff5f8a"; c.lineWidth = 8; c.lineCap = "round"; c.beginPath(); c.moveTo(this.fx + 4, this.fy - 22); c.lineTo(this.tg.cx, this.tg.cy); c.stroke(); dot(c, this.tg.cx, this.tg.cy, 9, "#ff5f8a"); if (this.tg.got) art(c, this.tg.got, this.tg.cx, this.tg.cy, 30); }
      c.globalAlpha = this.fadeA(); art(c, this.tg ? "pr_frog_move" : "pr_frog", this.fx, this.fy, 80); c.globalAlpha = 1;
      if (this.fs[0] && !this.tg) this.ghost(this.fs[0].x, this.fs[0].y + 30, now);
    }
  }), "garden", ["Tocá la mosca", "La rana saca la lengua", "Perdés si una se va"]);

  /* F3. Fuegos: tocá cada cohete justo arriba de todo para que explote más lindo */
  RG("fuegos", "Fuegos artificiales", "Suben cohetes: tocá cada uno justo cuando llega arriba de todo para que explote. Si se cae, perdés.", "#ffd23f", G("Fuegos", { jz: true, real: true,
    init: function () { this.rk = []; this.ex = []; this.sp = 0.5; this.gy = this.H - this.pb - 70; },
    act: function (x, y) { var best = null, bd = 1e9; for (var i = 0; i < this.rk.length; i++) { var r = this.rk[i], d = Math.abs(r.x - x) + Math.abs(r.y - y) * 0.3; if (d < bd && d < 80) { bd = d; best = i; } } if (best == null) return; var r2 = this.rk.splice(best, 1)[0], q = 1 - Math.min(1, Math.abs(r2.vy) / 220); var cols = [["#ff4d6d", "#ffd23f"], ["#4dc3ff", "#ffffff"], ["#3ddc84", "#ffd23f"], ["#c77dff", "#ff5fd2"]][Math.floor(Math.random() * 4)]; this.ex.push({ x: r2.x, y: r2.y, t: 0, big: q, c: cols }); syn("crack", 0.5, 0.8); smp("boom", 0.3 + q * 0.3, 1.2 - q * 0.3); this.good(q > 0.85 ? 3 : (q > 0.5 ? 2 : 1), r2.x, r2.y - 30, q > 0.85); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / k; this.rk.push({ x: rnd(40, this.W - 100), y: this.gy, vy: -rnd(420, 520) * Math.sqrt(k), tr: [] }); syn("whoosh", 0.25, 1.6); }
      for (i = this.rk.length - 1; i >= 0; i--) { var r = this.rk[i]; r.vy += 330 * k * dt; r.y += r.vy * dt; r.tr.push([r.x + rnd(-2, 2), r.y]); if (r.tr.length > 14) r.tr.shift(); if (r.y > this.gy + 10 && r.vy > 0) { this.rk.splice(i, 1); syn("thud", 0.4, 1.2); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.ex.length - 1; i >= 0; i--) { this.ex[i].t += dt; if (this.ex[i].t > 1.3) this.ex.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; nightCity(c, W, H, this.gy, 11); c.fillStyle = "#2b2d33"; c.fillRect(0, this.gy, W, H);
      for (i = 0; i < this.ex.length; i++) { var e = this.ex[i], R = (40 + e.big * 70) * Math.min(1, e.t * 2.5), a = 1 - Math.max(0, (e.t - 0.6) / 0.7); c.globalAlpha = a; for (var q = 0; q < 18; q++) { var an = q * TAU / 18; c.strokeStyle = q % 2 ? e.c[0] : e.c[1]; c.lineWidth = 3; c.beginPath(); c.moveTo(e.x + Math.cos(an) * R * 0.5, e.y + Math.sin(an) * R * 0.5 + e.t * 20); c.lineTo(e.x + Math.cos(an) * R, e.y + Math.sin(an) * R + e.t * 30); c.stroke(); } c.globalAlpha = 1; }
      for (i = 0; i < this.rk.length; i++) { var r = this.rk[i]; for (var t = 0; t < r.tr.length; t++) { c.globalAlpha = t / r.tr.length * 0.7; dot(c, r.tr[t][0], r.tr[t][1] + 10, 3, "#ffd23f"); } c.globalAlpha = 1; c.fillStyle = "#ff4d6d"; c.fillRect(r.x - 4, r.y - 14, 8, 18); c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(r.x - 4, r.y - 14); c.lineTo(r.x, r.y - 22); c.lineTo(r.x + 4, r.y - 14); c.fill(); if (Math.abs(r.vy) < 140) { c.strokeStyle = "#ffd23f"; c.lineWidth = 2; c.beginPath(); c.arc(r.x, r.y - 6, 18, 0, TAU); c.stroke(); } }
      var w = null; for (i = 0; i < this.rk.length; i++) if (Math.abs(this.rk[i].vy) < 160) w = this.rk[i]; if (w) this.ghost(w.x, w.y + 40, now);
    }
  }), "city", ["Tocá el cohete", "Justo arriba de todo", "Perdés si se cae sin explotar"]);

  /* F4. Rescate: mantené para subir la plataforma y soltá para bajar; frená al lado de quien pide ayuda */
  RG("rescate", "Rescate", "Mantené apretado para subir la plataforma y soltá para bajarla. Pará al lado de la ventana de quien pide ayuda.", "#ff4d6d", G("Rescate", { jz: true, real: true, ctl: "hold",
    init: function () { this.fl = 7; this.bt = this.pt + 80; this.bb = this.H - this.pb - 90; this.fh = (this.bb - this.bt) / this.fl; this.py = this.bb; this.vy = 0; this.who = null; this.hold2 = 0; this.next(); this.lp = synLoop("engine"); },
    next: function () { this.who = { f: 1 + Math.floor(Math.random() * (this.fl - 1)), t: 0, k: Math.random() < 0.5 ? "tn_m_cheer" : "tn_f_cheer" }; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012); this.vy += (this.holding ? -500 : 380) * dt; this.vy = clamp(this.vy, -220, 220); this.py += this.vy * dt; if (this.py > this.bb) { this.py = this.bb; this.vy = 0; } if (this.py < this.bt) { this.py = this.bt; this.vy = 0; } this.lp.set(this.holding ? 0.06 : 0.02, this.holding ? 1.6 : 1);
      var w = this.who; w.t += dt; var wy = this.bb - w.f * this.fh; if (Math.abs(this.py - wy) < this.fh * 0.3) { this.hold2 += dt; if (this.hold2 > 0.45) { syn("cheer", 0.3); smp("select", 0.4, 1.2); this.good(1, this.W * 0.62, wy - 40, false); this.hold2 = 0; this.next(); } } else this.hold2 = 0;
      if (w.t > 6 / Math.sqrt(k)) { syn("honk", 0.3, 0.7); this.hurt(); if (this.state !== "play") return; this.next(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; nightCity(c, W, H, this.bb + 30, 7);
      var bx = W * 0.42, bw = W * 0.4; c.fillStyle = "#b5693a"; c.fillRect(bx, this.bt - 40, bw, this.bb - this.bt + 70); for (i = 0; i < this.fl; i++) { var y = this.bb - i * this.fh - this.fh * 0.7; c.fillStyle = "#9fd6f5"; c.fillRect(bx + 20, y, bw - 40, this.fh * 0.55); c.fillStyle = "#ffffff"; c.fillRect(bx + bw / 2 - 2, y, 4, this.fh * 0.55); }
      for (i = 0; i < 3; i++) { var fy = this.bt + 20 + i * 90; dot(c, bx + 30 + i * 40, fy, 14 + Math.sin(now / 90 + i) * 3, "#ff9f1c"); dot(c, bx + 30 + i * 40, fy - 6, 8, "#ffd23f"); }
      var w = this.who, wy = this.bb - w.f * this.fh; c.save(); c.beginPath(); c.rect(bx + 20, wy - this.fh * 0.7, bw - 40, this.fh * 0.55); c.clip(); art(c, w.k + (Math.floor(now / 250) % 2), bx + bw / 2, wy - this.fh * 0.3, 70); c.restore();
      var warn = w.t / (6 / Math.sqrt(1 + Math.min(1.2, this.t * 0.012))); c.fillStyle = warn > 0.7 ? "#ff4d6d" : "#ffd23f"; c.fillRect(bx + 20, wy - this.fh * 0.78, (bw - 40) * (1 - warn), 5);
      c.fillStyle = "#c2185b"; c.fillRect(20, this.bb + 6, bx - 30, 30); dot(c, 40, this.bb + 40, 12, "#2b2d33"); dot(c, bx - 30, this.bb + 40, 12, "#2b2d33");
      c.strokeStyle = "#d9dee6"; c.lineWidth = 6; c.beginPath(); c.moveTo(60, this.bb + 6); c.lineTo(bx - 40, this.py + 20); c.stroke(); c.lineWidth = 2; for (i = 0; i < 8; i++) { var t = i / 8; c.beginPath(); c.moveTo(60 + (bx - 100) * t, this.bb + 6 + (this.py + 20 - this.bb - 6) * t - 6); c.lineTo(60 + (bx - 100) * t, this.bb + 6 + (this.py + 20 - this.bb - 6) * t + 6); c.stroke(); }
      c.fillStyle = "#ff4d6d"; c.fillRect(bx - 70, this.py, 60, 26); c.fillStyle = "#d9dee6"; c.fillRect(bx - 70, this.py - 4, 60, 4); art(c, "tn_a_hold", bx - 40, this.py - 18, 52);
      if (this.hold2 > 0) { c.strokeStyle = "#3ddc84"; c.lineWidth = 4; c.beginPath(); c.arc(bx - 40, this.py - 50, 14, -Math.PI / 2, -Math.PI / 2 + TAU * this.hold2 / 0.45); c.stroke(); }
      this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "city", ["Mantené: sube. Soltá: baja", "Pará al lado de la ventana", "Perdés si tardás mucho"]);

  /* F5. Limbo: la barra viene; mantené apretado para agacharte y pasar por abajo */
  RG("limbo", "Limbo", "Viene la barra cada vez más baja: mantené apretado para agacharte y pasar por abajo.", "#ff9f1c", G("Limbo", { jz: true, real: true, ctl: "hold",
    init: function () { this.px = this.W * 0.35; this.gy = this.H - this.pb - 100; this.bars = []; this.sp = 1; this.bend = 0; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.bend += ((this.holding ? 1 : 0) - this.bend) * Math.min(1, dt * 10); this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(1.3, 2.1) / k; this.bars.push({ x: this.W + 40, h: Math.random() < 0.35 ? 120 : 64, v: 170 * k }); }
      for (i = this.bars.length - 1; i >= 0; i--) { var b = this.bars[i]; b.x -= b.v * dt; var ph = 120 - this.bend * 70; if (!b.done && Math.abs(b.x - this.px) < 16) { b.done = 1; if (ph > b.h + 6 && b.h < 100 || (b.h >= 100 && this.bend > 0.5)) { smp("wood", 0.5, 1.2); syn("thud", 0.3); this.hurt(); if (this.state !== "play") return; } else { syn("crowd", 0.15); syn("ding", 0.2, 1.2); this.add(1); } } if (b.x < -60) this.bars.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#ff9f6a"; c.fillRect(0, 0, W, H); dot(c, W * 0.5, this.gy - 40, 90, "#ffd23f"); c.fillStyle = "#3fa7d6"; c.fillRect(0, this.gy - 40, W, 30); c.fillStyle = "#e9d9a8"; c.fillRect(0, this.gy, W, H);
      for (i = 0; i < 2; i++) { var tx = i ? W - 90 : 20; c.fillStyle = "#8a5a33"; c.fillRect(tx + 18, this.gy - 160, 10, 160); c.fillStyle = "#2fa85f"; for (var q = 0; q < 5; q++) { c.beginPath(); c.ellipse(tx + 23 + Math.cos(q * 1.3) * 30, this.gy - 160 + Math.sin(q * 1.3) * 10, 34, 10, q * 1.3, 0, TAU); c.fill(); } }
      for (i = 0; i < this.bars.length; i++) { var b = this.bars[i], by = this.gy - b.h; c.fillStyle = "#5d6570"; c.fillRect(b.x - 30, by, 6, b.h); c.fillRect(b.x + 24, by, 6, b.h); c.fillStyle = b.h >= 100 ? "#3ddc84" : "#ff4d6d"; c.fillRect(b.x - 34, by - 8, 68, 10); if (b.h >= 100) { c.fillStyle = "rgba(61,220,132,0.3)"; c.fillRect(b.x - 30, by + 2, 60, b.h - 2); } }
      c.save(); c.translate(this.px, this.gy - 10); c.rotate(-this.bend * 1.0); c.globalAlpha = this.fadeA(); art(c, this.bend > 0.5 ? "tn_m_duck" : "tn_m_idle", 0, -46 + this.bend * 20, 92); c.restore(); c.globalAlpha = 1;
      this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "beach", ["Mantené para agacharte", "Pasá por abajo de la barra roja", "Perdés si la tocás"]);

  /* F6. Sapitos: la piedra rebota en el agua; tocá justo cuando toca el agua para que siga rebotando */
  RG("sapitos", "Sapitos", "La piedra rebota en el lago: tocá justo cuando toca el agua para que siga saltando.", "#4dc3ff", G("Sapitos", { jz: true, real: true, noRamp: true,
    init: function () { this.gy = this.H * 0.6; this.throw2(); },
    throw2: function () { this.x = 40; this.y = this.gy - 80; this.vx = 260; this.vy = -100; this.sk = 0; this.cam = 0; this.ok = 0; this.dead = 0; this.rs = []; },
    act: function () { if (this.dead) return; var d = this.gy - this.y; if (d < 34 && this.vy > -50) { this.vy = -Math.max(120, 300 - this.sk * 12); this.vx *= 0.97; this.sk++; this.rs.push({ x: this.x, t: 0 }); syn("splash", 0.25, 1.8); syn("drip", 0.25, 1 + this.sk * 0.05); this.good(1, this.x - this.cam, this.y - 40, d < 12); } else { syn("whoosh", 0.15, 0.6); } },
    step: function (dt) {
      var i; for (i = this.rs.length - 1; i >= 0; i--) { this.rs[i].t += dt; if (this.rs[i].t > 1) this.rs.splice(i, 1); }
      if (this.dead) { this.dead -= dt; if (this.dead <= 0) this.throw2(); return; }
      this.vy += 600 * (1 + Math.min(0.6, this.t * 0.006)) * dt; this.x += this.vx * dt; this.y += this.vy * dt; this.cam = Math.max(0, this.x - this.W * 0.35); this.rot = (this.rot || 0) + dt * 12;
      if (this.y > this.gy) { this.dead = 0.9; this.rs.push({ x: this.x, t: 0 }); syn("splash", 0.6, 0.7); this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colorforest", W, H * 0.62, this.cam * 0.2, "#a6e3c9"); c.fillStyle = "#3b9fd1"; c.fillRect(0, this.gy, W, H); c.fillStyle = "rgba(255,255,255,0.2)"; for (var x = -(this.cam % 70); x < W; x += 70) c.fillRect(x, this.gy + 20 + (x % 3) * 10, 30, 3);
      c.save(); c.translate(-this.cam, 0); for (i = 0; i < this.rs.length; i++) { var r = this.rs[i]; c.strokeStyle = "rgba(255,255,255," + (1 - r.t) + ")"; c.lineWidth = 2; c.beginPath(); c.ellipse(r.x, this.gy + 2, 10 + r.t * 50, 3 + r.t * 10, 0, 0, TAU); c.stroke(); }
      if (!this.dead) { c.fillStyle = "rgba(0,0,0,0.2)"; c.beginPath(); c.ellipse(this.x, this.gy + 4, 12, 3, 0, 0, TAU); c.fill(); c.save(); c.translate(this.x, this.y); c.rotate(this.rot); c.fillStyle = "#8a8f99"; c.beginPath(); c.ellipse(0, 0, 12, 7, 0, 0, TAU); c.fill(); c.fillStyle = "#aab3bf"; c.beginPath(); c.ellipse(-3, -2, 6, 3, 0, 0, TAU); c.fill(); c.restore(); }
      c.restore(); art(c, "tn_a_hold", 40 - this.cam, this.gy - 60, 70); c.fillStyle = "#8fd36b"; c.fillRect(-this.cam - 40, this.gy - 14, 120, 20);
      if (!this.dead && this.vy > 0 && this.gy - this.y < 80) this.ghost(this.cx, this.gy + 80, now);
    }
  }), "sea", ["Tocá cuando toca el agua", "Que la piedra siga saltando", "Perdés si se hunde"]);

  /* F7. Paraguas volador: caés con el paraguas; mantené para abrirlo y caer despacio, soltá para caer rápido; pasá por los huecos */
  RG("paraguasvolador", "Paraguas volador", "Caés con el paraguas: mantené para abrirlo y bajar despacio, soltá para caer rápido. Pasá por los huecos de las nubes.", "#c77dff", G("ParaguasVolador", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = this.cx - 25; this.py = this.pt + 170; this.off = 0; this.v = 120; this.ls = []; this.ny = 260; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), i; var tv = this.holding ? 70 : 300 * k; this.v += (tv - this.v) * Math.min(1, dt * 4); this.off += this.v * dt; if (!this.holding && Math.random() < dt * 4) syn("wind", 0.05, 1.5);
      while (this.ny < this.off + this.H) { var gw = Math.max(90, 130 - this.t * 0.8); this.ls.push({ wy: this.ny, gx: rnd(40 + gw / 2, this.W - 90 - gw / 2), gw: gw, v: rnd(50, 100) * (Math.random() < 0.5 ? -1 : 1) * k }); this.ny += rnd(180, 230); }
      for (i = this.ls.length - 1; i >= 0; i--) { var l = this.ls[i], sy = this.py + (l.wy - this.off); l.gx += l.v * dt; if (l.gx < 30 + l.gw / 2 || l.gx > this.W - 80 - l.gw / 2) l.v = -l.v;
        if (!l.done && sy < this.py + 20) { l.done = 1; if (Math.abs(this.x - l.gx) < l.gw / 2 - 12) { syn("whoosh", 0.25, 1.5); smp("select", 0.3, 1.3); this.add(1); } else { syn("thud", 0.4, 1.3); this.hurt(); if (this.state !== "play") return; } } if (sy < -60) this.ls.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#b9e6f7"; c.fillRect(0, 0, W, H); for (i = 0; i < 5; i++) { var cy = ((i * 220 - this.off * 0.3) % (H + 200) + H + 200) % (H + 200) - 100; art(c, "bge_cloudLayer1" in ART ? "jp_cloud" : "jp_cloud", (i * 151) % W, cy, 90); }
      for (i = 0; i < this.ls.length; i++) { var l = this.ls[i], sy = this.py + (l.wy - this.off); for (var x = 0; x < W; x += 58) { if (x + 58 > l.gx - l.gw / 2 && x < l.gx + l.gw / 2) continue; art(c, "jp_cloud", x + 29, sy, 70); } }
      var open = this.holding; c.save(); c.translate(this.x, this.py); c.globalAlpha = this.fadeA(); c.fillStyle = "#3a3a46"; c.fillRect(-2, -54, 4, 44); if (open) { for (var s = 0; s < 6; s++) { c.fillStyle = s % 2 ? "#ffd23f" : "#c77dff"; c.beginPath(); c.moveTo(0, -80); c.lineTo(-54 + s * 18, -54); c.lineTo(-54 + (s + 1) * 18, -54); c.fill(); } } else { c.fillStyle = "#c77dff"; c.beginPath(); c.moveTo(0, -80); c.lineTo(-8, -40); c.lineTo(8, -40); c.fill(); }
      art(c, open ? "tn_f_hang" : "tn_f_fall", 0, 0, 62); c.restore(); c.globalAlpha = 1;
      this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "sky", ["Mantené: bajás despacio", "Pasá por los huecos", "Perdés si chocás una nube"]);

  /* F8. Natación: tocá izquierda y derecha alternando para nadar más rápido que el otro */
  RG("natacion", "Natación", "Tocá izquierda y derecha alternando, como brazadas, para llegar antes que el otro nadador.", "#4dc3ff", G("Natacion", { jz: true, real: true,
    init: function () { this.rc = 0; this.newR(); },
    newR: function () { this.rc++; this.me = 0; this.cpu = 0; this.v = 0; this.last = 0; this.done = 0; this.go = 0.8; this.len = this.H - this.pt - this.pb - 120; this.cs = 70 + this.rc * 8; this.arm = 0; },
    act: function (x) { if (this.go > 0 || this.done) return; var s = x < this.W / 2 - 25 ? -1 : 1; if (s === this.last) { this.v *= 0.5; syn("splash", 0.2, 0.6); } else { this.v = Math.min(260, this.v + 34); syn("splash", 0.25, 1.4); } this.last = s; this.arm = s; },
    step: function (dt) {
      if (this.done > 0) { this.done -= dt; if (this.done <= 0) this.newR(); return; } if (this.go > 0) { this.go -= dt; if (this.go <= 0) smp("bell", 0.4, 1.3); return; }
      this.v *= Math.pow(0.45, dt); this.me += this.v * dt; this.cpu += this.cs * (1 + Math.sin(this.t * 2) * 0.15) * dt;
      if (this.me >= this.len || this.cpu >= this.len) { this.done = 1.2; if (this.me >= this.cpu) { syn("cheer", 0.35); this.add(3); } else { syn("whoosh", 0.3, 0.6); this.hurt(); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#4fb3e0"; c.fillRect(0, 0, W, H); c.fillStyle = "rgba(255,255,255,0.12)"; for (i = 0; i < 12; i++) c.fillRect((i * 61 + now / 20) % W, (i * 89) % H, 30, 3);
      var lanes = [W * 0.28, W * 0.58]; for (i = 0; i < 3; i++) { var lx = W * 0.13 + i * W * 0.3; for (var y = this.pt + 40; y < H - this.pb; y += 18) dot(c, lx, y, 5, y % 36 < 18 ? "#ff4d6d" : "#ffffff"); }
      var fy = this.pt + 60; c.fillStyle = "#ffffff"; c.fillRect(0, fy, W, 4); var sy = H - this.pb - 60;
      function sw(x, y, ph, col) { c.save(); c.translate(x, y); dot(c, 0, 0, 13, "#ffd9b3"); c.fillStyle = col; c.beginPath(); c.arc(0, -2, 13, Math.PI, 0); c.fill(); c.strokeStyle = "#ffd9b3"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(-10, 4); c.lineTo(-18, 4 - Math.sin(ph) * 22); c.moveTo(10, 4); c.lineTo(18, 4 + Math.sin(ph) * 22); c.stroke(); c.fillStyle = "rgba(255,255,255,0.6)"; c.beginPath(); c.ellipse(0, 16, 16, 5, 0, 0, TAU); c.fill(); c.restore(); }
      sw(lanes[0], sy - this.me / this.len * (sy - fy), this.arm * 1.2 + now / 300 * (this.v > 20 ? 1 : 0), "#ff4d6d"); sw(lanes[1], sy - this.cpu / this.len * (sy - fy), now / 150, "#3a3a46");
      if (this.go <= 0 && !this.done) this.ghost(this.last > 0 ? W * 0.2 : W * 0.65, H - this.pb - 20, now);
    }
  }), "sea", ["Tocá izquierda y derecha", "Alternando, como brazadas", "Perdés si llega primero el otro"]);

  /* F9. Roca gigante: tocá rapidísimo para correr y que no te alcance la roca */
  RG("roca", "Roca gigante", "Viene una roca rodando: tocá rapidísimo para correr y que no te alcance.", "#c98a4b", G("Roca", { jz: true, real: true,
    init: function () { this.px = this.W * 0.55; this.rx = 40; this.v = 0; this.off = 0; this.rr = 0; this.gy = this.H - this.pb - 110; },
    act: function () { this.v = Math.min(420, this.v + 38); syn("thud", 0.08, 2 + Math.random() * 0.4); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.014), rv = 150 * k; this.v *= Math.pow(0.35, dt); this.off += this.v * dt; this.rr += rv * dt / 60; this.px += (this.v - rv) * dt * 0.5; this.px = clamp(this.px, 60, this.W - 80); if (Math.random() < dt * 5) syn("rumble", 0.12, 1);
      this.dist = (this.dist || 0) + this.v * dt; if (this.dist > 300) { this.dist -= 300; this.add(1); }
      if (this.px < 120 && this.invuln <= 0) { syn("thud", 0.6, 0.6); smp("punch", 0.5); this.hurt(); if (this.state !== "play") return; this.px = this.W * 0.55; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#5a3d28"; c.fillRect(0, 0, W, H); rtile(c, "pr_brickBrown", 0, this.pt + 40, W, this.gy - this.pt - 40, 48, 0); c.fillStyle = "rgba(40,20,10,0.4)"; c.fillRect(0, 0, W, H);
      for (i = 0; i < 4; i++) { var tx = ((i * 140 - this.off) % (W + 140) + W + 140) % (W + 140) - 70; c.fillStyle = "#3a2a20"; c.fillRect(tx, this.gy - 200, 6, 30); dot(c, tx + 3, this.gy - 206, 9 + Math.sin(now / 80 + i) * 2, "#ff9f1c"); }
      c.fillStyle = "#c98a4b"; c.fillRect(0, this.gy + 30, W, H); for (var x = -(this.off % 48); x < W; x += 48) art(c, "pr_brickBrown", x + 24, this.gy + 54, 49);
      c.save(); c.translate(this.rx, this.gy - 50); c.rotate(this.rr); dot(c, 0, 0, 90, "#8a8f99"); c.fillStyle = "#6b7480"; c.beginPath(); c.arc(-30, -20, 20, 0, TAU); c.fill(); c.beginPath(); c.arc(30, 30, 14, 0, TAU); c.fill(); c.strokeStyle = "#5d6570"; c.lineWidth = 3; c.beginPath(); c.moveTo(-60, 10); c.lineTo(-10, 30); c.lineTo(20, -40); c.stroke(); c.restore();
      c.globalAlpha = this.fadeA(); art(c, "tn_a_walk" + (Math.floor(this.off / 30) % 4), this.px, this.gy - 10, 76); c.globalAlpha = 1;
      var dang = clamp(1 - (this.px - 120) / (this.W * 0.4), 0, 1); c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 20, W - 110, 10); c.fillStyle = dang > 0.6 ? "#ff4d6d" : "#3ddc84"; c.fillRect(20, this.pt + 20, (W - 110) * (1 - dang), 10);
      this.ghost(this.cx, H - this.pb - 30, now);
    }
  }), "cave", ["Tocá rapidísimo", "Corré de la roca", "Perdés si te alcanza"]);

  /* F10. Catapulta: tocá donde querés que caiga la piedra; frená a los robots antes de que lleguen al castillo */
  RG("catapulta2", "Catapulta", "Tocá donde querés que caiga la piedra de la catapulta: frená a los robots antes de que lleguen al castillo.", "#9aa3ad", G("Catapulta2", { jz: true, real: true,
    init: function () { this.cx2 = 70; this.gy = this.H - this.pb - 90; this.en = []; this.sh = []; this.ex = []; this.sp = 1; this.cd = 0; this.arm = 0; },
    act: function (x, y) { if (this.cd > 0) return; this.cd = 0.55; this.arm = 0.25; var tx = clamp(x, this.cx2 + 60, this.W - 40); this.sh.push({ x0: this.cx2 + 20, y0: this.gy - 70, tx: tx, t: 0, T: 0.55 + (tx - this.cx2) / 900 }); syn("whoosh", 0.4, 0.8); smp("wood", 0.4, 0.8); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; if (this.cd > 0) this.cd -= dt; if (this.arm > 0) this.arm -= dt; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(1, 1.7) / k; this.en.push({ x: this.W + 30, v: rnd(40, 60) * k, c: ["blue", "red", "green"][Math.floor(Math.random() * 3)], ph: 0 }); }
      for (i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i]; s.t += dt / s.T; if (s.t >= 1) { this.sh.splice(i, 1); this.ex.push({ x: s.tx, t: 0 }); syn("thud", 0.6, 0.8); var hit = 0; for (j = this.en.length - 1; j >= 0; j--) if (Math.abs(this.en[j].x - s.tx) < 46) { var e = this.en.splice(j, 1)[0]; hit++; smp("metal", 0.4, 1.2); this.burst(e.x, this.gy - 20, "#9aa3ad", 8); } if (hit) this.good(hit, s.tx, this.gy - 70, hit > 1); } }
      for (i = this.en.length - 1; i >= 0; i--) { var e2 = this.en[i]; e2.ph += dt; e2.x -= e2.v * dt; if (e2.x < this.cx2 + 50) { this.en.splice(i, 1); syn("crack", 0.5, 0.7); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.ex.length - 1; i >= 0; i--) { this.ex[i].t += dt; if (this.ex[i].t > 0.4) this.ex.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_castles", W, H, 0, "#cfeaf7"); c.fillStyle = "#8fd36b"; c.fillRect(0, this.gy, W, H); for (var x = 0; x < W + 64; x += 64) art(c, "pr_grass", x + 32, this.gy + 30, 65);
      c.fillStyle = "#9aa3ad"; c.fillRect(0, this.gy - 160, 50, 160); for (i = 0; i < 3; i++) c.fillRect(i * 18, this.gy - 176, 12, 16); c.fillStyle = "#3a3a46"; c.fillRect(16, this.gy - 60, 18, 60);
      for (i = 0; i < this.en.length; i++) { var e = this.en[i]; c.save(); c.translate(e.x, this.gy - 26); c.scale(-1, 1); art(c, "rb_" + e.c + "Drive" + (Math.floor(e.ph * 6) % 2 + 1), 0, 0, 56); c.restore(); }
      for (i = 0; i < this.sh.length; i++) { var s = this.sh[i], px = s.x0 + (s.tx - s.x0) * s.t, py = s.y0 + (this.gy - 20 - s.y0) * s.t - Math.sin(s.t * Math.PI) * 180; dot(c, px, py, 11, "#7a838d"); dot(c, px - 3, py - 3, 4, "#aab3bf"); c.fillStyle = "rgba(0,0,0,0.15)"; c.beginPath(); c.ellipse(s.tx, this.gy + 4, 20, 5, 0, 0, TAU); c.fill(); }
      for (i = 0; i < this.ex.length; i++) { var q = this.ex[i].t / 0.4; c.globalAlpha = 1 - q; dot(c, this.ex[i].x, this.gy - 10, 20 + q * 40, "#c98a4b"); c.globalAlpha = 1; }
      var cx = this.cx2; c.fillStyle = "#8a5a33"; c.fillRect(cx - 24, this.gy - 24, 56, 14); dot(c, cx - 14, this.gy - 8, 9, "#5d4630"); dot(c, cx + 22, this.gy - 8, 9, "#5d4630"); c.save(); c.translate(cx, this.gy - 26); c.rotate(this.arm > 0 ? -0.2 : -1.2); c.fillStyle = "#b5693a"; c.fillRect(-3, -70, 6, 70); c.fillStyle = "#5d4630"; c.beginPath(); c.arc(0, -70, 10, 0, Math.PI); c.fill(); c.restore();
      if (this.en[0]) this.ghost(this.en[0].x - 30, this.gy - 120, now);
    }
  }), "build", ["Tocá donde cae la piedra", "Aplastá a los robots", "Perdés si llegan al castillo"]);
