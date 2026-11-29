  /* ---------- 150 juegos nuevos, tanda I ---------- */

  /* I1. Saltá la soga: dos chicas giran la soga; tocá para saltar justo cuando pasa por tus pies */
  RG("saltasoga", "Saltá la soga", "Dos chicas giran la soga: tocá para saltar justo cuando la soga pasa por tus pies.", "#ff4d6d", G("SaltaSoga", { jz: true, real: true, noRamp: true,
    init: function () { this.gy = this.H - this.pb - 120; this.ph = 3.4; this.w = 4.6; this.jt = -1; this.jh = 0; this.lx = 50; this.rx = this.W - 120; this.kx = (this.lx + this.rx) / 2; },
    act: function () { if (this.jt >= 0) return; this.jt = 0; syn("step", 0.4, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), old = this.ph; this.ph += this.w * k * dt;
      if (this.jt >= 0) { this.jt += dt; var u = this.jt / 0.5; if (u >= 1) { this.jt = -1; this.jh = 0; syn("step", 0.35, 0.9); } else this.jh = 4 * 95 * u * (1 - u); }
      var a0 = Math.floor(old / TAU), a1 = Math.floor(this.ph / TAU);
      if (a1 > a0) { if (this.jh > 14) { syn("rope", 0.35, 1.2); this.good(1, this.kx, this.gy - 170, this.jh > 60); this.w = clamp(this.w * rnd(0.9, 1.12), 4.2, 6.4); } else { syn("rope", 0.4, 0.8); syn("thud", 0.45, 0.9); this.hurt(); if (this.state !== "play") return; this.ph = TAU * (a1) + 3.4; } }
      var b0 = Math.floor((old - PI) / TAU), b1 = Math.floor((this.ph - PI) / TAU); if (b1 > b0) syn("rope", 0.18, 0.7);
    },
    rope: function (c, front) {
      var hy = this.gy - 70, cy = hy + Math.cos(this.ph) * 78, s = Math.sin(this.ph), isF = s < 0;
      if (isF !== front) return; c.strokeStyle = front ? "#ff3d6e" : "rgba(170,40,70,0.6)"; c.lineWidth = front ? 6 : 4; c.beginPath(); c.moveTo(this.lx + 22, hy); c.quadraticCurveTo(this.kx, cy * 2 - hy + 6, this.rx - 22, hy); c.stroke();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rbg(c, "pr_bg_colored_grass", W, H, 0, "#cfeaf7"); c.fillStyle = "#c9b38f"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#b39b74"; c.fillRect(0, this.gy, W, 6);
      c.fillStyle = "rgba(0,0,0,0.12)"; c.beginPath(); c.ellipse(this.kx, this.gy + 4, 34 - this.jh * 0.12, 7, 0, 0, TAU); c.fill();
      this.rope(c, false);
      var hand = Math.sin(this.ph) * 10; person(c, "tn_f_hold", this.lx, this.gy - 52, 104, false); person(c, "tn_f_hold", this.rx, this.gy - 52, 104, true);
      dot(c, this.lx + 22 + Math.cos(this.ph) * 6, this.gy - 70 + hand, 5, "#8a5a33"); dot(c, this.rx - 22 - Math.cos(this.ph) * 6, this.gy - 70 + hand, 5, "#8a5a33");
      c.globalAlpha = this.fadeA(); person(c, this.jt >= 0 ? "tn_m_jump" : "tn_m_idle", this.kx, this.gy - 52 - this.jh, 104, false); c.globalAlpha = 1;
      this.rope(c, true);
      var m = ((this.ph % TAU) + TAU) % TAU; if (this.jt < 0 && m > TAU - 1.5) this.ghost(this.kx + 60, this.gy + 40, now);
    }
  }), "garden", ["Tocá para saltar", "Cuando la soga llega a los pies", "Perdés si te engancha"]);

  /* I2. Tiburón: tocá donde querés que se lance; comé peces y esquivá las minas */
  RG("tiburon", "Tiburón", "Tocá donde querés que se lance el tiburón. Comé los peces y no toques las minas.", "#2f7fb8", G("Tiburon", { jz: true, real: true,
    init: function () { this.sx = this.cx - 25; this.sy = this.cy; this.tx = this.sx; this.ty = this.sy; this.vx = 0; this.vy = 0; this.fs = []; this.ms = []; this.sp = 0.3; this.mp = 2.5; this.dir = 1; this.off = 0; },
    act: function (x, y) { this.tx = clamp(x, 30, this.W - 90); this.ty = clamp(y, this.pt + 60, this.H - this.pb - 50); var dx = this.tx - this.sx, dy = this.ty - this.sy, d = Math.hypot(dx, dy) || 1; this.vx = dx / d * 620; this.vy = dy / d * 620; if (Math.abs(dx) > 4) this.dir = dx > 0 ? 1 : -1; syn("whoosh", 0.3, 0.7); syn("splash", 0.12, 1.6); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.013), i; this.off += 30 * dt;
      var dx = this.tx - this.sx, dy = this.ty - this.sy; if (Math.hypot(dx, dy) < 12) { this.vx *= Math.pow(0.02, dt); this.vy *= Math.pow(0.02, dt); } else { this.vx *= Math.pow(0.4, dt); this.vy *= Math.pow(0.4, dt); }
      this.sx += this.vx * dt; this.sy += this.vy * dt; this.sy += Math.sin(this.t * 2) * 8 * dt;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.5, 0.9) / k; var d = Math.random() < 0.5 ? 1 : -1; this.fs.push({ x: d > 0 ? -30 : this.W + 30, y: rnd(this.pt + 70, this.H - this.pb - 60), d: d, v: rnd(70, 120) * k, k: ["fs_fishblue", "fs_fishgreen", "fs_fishorange", "fs_fishpink", "fs_fishred"][Math.floor(Math.random() * 5)], w: rnd(0, 6) }); }
      this.mp -= dt; if (this.mp <= 0 && this.t > 2) { this.mp = rnd(1.6, 2.6) / k; this.ms.push({ x: rnd(40, this.W - 110), y: this.pt - 30, v: rnd(40, 70) * k, a: 0 }); }
      for (i = this.fs.length - 1; i >= 0; i--) { var f = this.fs[i]; f.x += f.d * f.v * dt; f.w += dt * 3; f.y += Math.sin(f.w) * 20 * dt; if (Math.hypot(f.x - (this.sx + this.dir * 34), f.y - this.sy) < 38) { this.fs.splice(i, 1); syn("slurp", 0.4, 0.8); smp("pop", 0.3, 0.8); this.good(1, f.x, f.y - 20, Math.hypot(this.vx, this.vy) > 300); this.burst(f.x, f.y, "#ffffff", 6); continue; } if (f.x < -60 || f.x > this.W + 60) this.fs.splice(i, 1); }
      for (i = this.ms.length - 1; i >= 0; i--) { var m = this.ms[i]; m.y += m.v * dt; m.a += dt; if (Math.hypot(m.x - this.sx, m.y - this.sy) < 46 && this.invuln <= 0) { this.ms.splice(i, 1); smp("boom", 0.6); syn("rumble", 0.5); this.burst(m.x, m.y, "#ff9f1c", 12); this.hurt(); if (this.state !== "play") return; continue; } if (m.y > this.H + 40) this.ms.splice(i, 1); }
    },
    shark: function (c, x, y, dir, now) {
      c.save(); c.translate(x, y); c.scale(dir, 1); var tw = Math.sin(now / 120) * 0.25;
      c.fillStyle = "#6f8796"; c.beginPath(); c.moveTo(-46, 0); c.lineTo(-72, -20 + tw * 30); c.lineTo(-66, 0); c.lineTo(-72, 20 + tw * 30); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(-10, -30, 40, -10); c.quadraticCurveTo(58, -2, 56, 6); c.quadraticCurveTo(10, 24, -50, 0); c.fill();
      c.fillStyle = "#e6eef2"; c.beginPath(); c.moveTo(-40, 4); c.quadraticCurveTo(10, 22, 54, 6); c.quadraticCurveTo(10, 12, -40, 4); c.fill();
      c.fillStyle = "#5b7281"; c.beginPath(); c.moveTo(-8, -18); c.lineTo(4, -42); c.lineTo(16, -14); c.fill(); c.beginPath(); c.moveTo(0, 8); c.lineTo(-14, 26); c.lineTo(14, 10); c.fill();
      dot(c, 36, -6, 3, "#1b1e24"); c.strokeStyle = "#4b5f6b"; c.lineWidth = 1.5; for (var g = 0; g < 3; g++) { c.beginPath(); c.moveTo(18 - g * 5, -6); c.lineTo(16 - g * 5, 4); c.stroke(); }
      c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(42, 7); c.lineTo(52, 6); c.lineTo(47, 11); c.fill(); c.restore();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; seaBg(c, W, H, this.off, "#2f7fb8"); c.fillStyle = "rgba(255,255,255,0.08)"; for (i = 0; i < 5; i++) { c.beginPath(); c.moveTo(i * 110 + 20, 0); c.lineTo(i * 110 + 70, 0); c.lineTo(i * 110 - 60, H); c.lineTo(i * 110 - 110, H); c.fill(); }
      rtile(c, "fs_sand", 0, H - this.pb - 30, W, this.pb + 30, 64); art(c, "fs_weed1", 40, H - this.pb - 50, 40); art(c, "fs_coral", W * 0.5, H - this.pb - 46, 60); art(c, "fs_weed2", W - 120, H - this.pb - 52, 40);
      for (i = 0; i < this.fs.length; i++) { var f = this.fs[i]; c.save(); c.translate(f.x, f.y); c.scale(f.d, 1); art(c, f.k, 0, 0, 44); c.restore(); }
      for (i = 0; i < this.ms.length; i++) { var m = this.ms[i]; c.strokeStyle = "#3a4048"; c.lineWidth = 2; c.beginPath(); c.moveTo(m.x, m.y - 400); c.lineTo(m.x, m.y - 20); c.stroke(); c.save(); c.translate(m.x, m.y); c.rotate(m.a * 0.3); c.fillStyle = "#3a4048"; for (var q = 0; q < 8; q++) { c.save(); c.rotate(q * TAU / 8); c.fillRect(-3, -28, 6, 12); c.restore(); } dot(c, 0, 0, 20, "#4a5058"); dot(c, -6, -6, 5, "rgba(255,255,255,0.25)"); dot(c, 0, 0, 4, "#ff4d6d"); c.restore(); }
      c.globalAlpha = this.fadeA(); this.shark(c, this.sx, this.sy, this.dir, now); c.globalAlpha = 1;
      if (this.fs.length) { var n = this.fs[0]; this.ghost(n.x, n.y, now); }
    }
  }), "sea", ["Tocá donde ir", "Comé los peces", "Perdés si tocás una mina"]);

  /* I3. Cohete por etapas: cuando el motor de abajo se apaga, tocá para soltarlo y prender el siguiente */
  RG("etapas", "Cohete por etapas", "Cuando el fuego del motor de abajo se achica y se apaga, tocá para soltar esa parte y prender la siguiente.", "#ff9f1c", G("Etapas", { jz: true, real: true, noRamp: true,
    init: function () { this.alt = 0; this.v = 120; this.st = []; for (var i = 0; i < 4; i++) this.st.push(this.mkSt()); this.fu = this.st[0].dur; this.sput = 0; this.drop = []; this.lp = synLoop("engine"); this.rx = this.cx - 25; this.ry = this.H * 0.56; },
    mkSt: function () { return { dur: rnd(1.3, 2.4), c: ["#e8e8ec", "#ff4d6d", "#e8e8ec", "#4dc3ff"][Math.floor(Math.random() * 4)] }; },
    act: function () {
      if (this.fu > 0) { var s0 = this.st.shift(); this.drop.push({ x: this.rx, y: this.ry + 40, vy: 0, a: 0, c: s0.c, boom: 1 }); smp("boom", 0.5, 1.2); syn("crack", 0.5); this.burst(this.rx, this.ry + 40, "#ff9f1c", 12); this.st.push(this.mkSt()); this.fu = this.st[0].dur; this.sput = 0; this.hurt(); return; }
      var s = this.st.shift(); this.drop.push({ x: this.rx, y: this.ry + 40, vy: 40, a: 0, c: s.c }); this.st.push(this.mkSt()); this.good(1, this.rx + 50, this.ry, this.sput < 0.3); syn("crack", 0.35, 1.4); smp("metal", 0.3, 1.5); syn("whoosh", 0.4, 0.6); this.fu = this.st[0].dur; this.sput = 0; this.v += 30;
    },
    step: function (dt) {
      var k = 1 + Math.min(0.8, this.t * 0.01), i; if (this.fu > 0) { this.fu -= dt * k; this.v = Math.min(this.v + 60 * dt, 520); if (this.fu <= 0) this.sput = 0.0001; } else { this.sput += dt; this.v = Math.max(40, this.v - 160 * dt); if (Math.random() < dt * 10) syn("engine", 0.08, 0.7); if (this.sput > 0.95) { syn("thud", 0.5, 0.6); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; this.fu = this.st[0].dur; this.sput = 0; } }
      this.alt += this.v * dt; this.lp.set(this.fu > 0 ? 0.22 : 0.05, this.fu > 0 ? 1 : 0.6);
      for (i = this.drop.length - 1; i >= 0; i--) { var d = this.drop[i]; d.vy += 300 * dt; d.y += (d.vy + this.v * 0.6) * dt; d.a += dt * (d.boom ? 4 : 1.2); d.x += (d.boom ? 40 : 15) * dt; if (d.y > this.H + 100) this.drop.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, u = Math.min(1, this.alt / 9000);
      var r1 = Math.round(120 * (1 - u) + 8 * u), g1 = Math.round(200 * (1 - u) + 10 * u), b1 = Math.round(240 * (1 - u) + 30 * u); c.fillStyle = "rgb(" + r1 + "," + g1 + "," + b1 + ")"; c.fillRect(0, 0, W, H);
      c.fillStyle = "rgba(255,255,255," + (u * 0.9) + ")"; for (i = 0; i < 50; i++) c.fillRect((i * 97) % W, ((i * 61 + this.alt * 0.05) % H), 2, 2);
      c.globalAlpha = Math.max(0, 1 - u * 2); for (i = 0; i < 6; i++) { var cy = ((i * 170 + this.alt * 0.5) % (H + 200)) - 100; art(c, "jp_cloud", (i * 137) % (W - 60) + 30, cy, 120); } if (this.alt < 900) { c.fillStyle = "#4e9a4a"; c.fillRect(0, H - this.pb - 30 + this.alt * 0.6, W, 400); } c.globalAlpha = 1;
      for (i = 0; i < this.drop.length; i++) { var d = this.drop[i]; c.save(); c.translate(d.x, d.y); c.rotate(d.a); c.fillStyle = d.c; c.fillRect(-20, -26, 40, 52); c.fillStyle = "#5d6570"; c.fillRect(-14, 26, 28, 8); c.restore(); }
      var x = this.rx, y = this.ry; c.save(); c.translate(x + Math.sin(now / 40) * (this.fu > 0 ? 1 : 0), y);
      var fl = this.fu > 0 ? 1 : Math.max(0, 0.4 - this.sput * 0.45), fh = (50 + Math.sin(now / 30) * 8) * fl + 6;
      c.fillStyle = "#ff9f1c"; c.beginPath(); c.moveTo(-14, 66); c.quadraticCurveTo(0, 66 + fh * 1.3, 14, 66); c.fill(); c.fillStyle = "#ffe066"; c.beginPath(); c.moveTo(-8, 66); c.quadraticCurveTo(0, 66 + fh * 0.8, 8, 66); c.fill();
      if (this.fu <= 0) { c.fillStyle = "rgba(200,200,200,0.5)"; for (var q = 0; q < 4; q++) dot(c, Math.sin(now / 90 + q) * 14, 76 + q * 12, 8 + q * 3, "rgba(190,190,190," + (0.5 - q * 0.1) + ")"); }
      c.fillStyle = "#5d6570"; c.fillRect(-16, 56, 32, 10);
      for (i = 0; i < 3; i++) { var s = this.st[i], sy = 30 - i * 56; c.fillStyle = s.c; c.fillRect(-22, sy - 26, 44, 52); c.fillStyle = "rgba(0,0,0,0.12)"; c.fillRect(8, sy - 26, 14, 52); c.fillStyle = "#3a4048"; c.fillRect(-22, sy + 24, 44, 4);
        if (i === 0) { var fr = Math.max(0, this.fu / s.dur); c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(-16, sy - 18, 6, 38); c.fillStyle = fr > 0.25 ? "#3ddc84" : "#ff4d6d"; c.fillRect(-16, sy + 20 - 38 * fr, 6, 38 * fr); } }
      var ty = 30 - 3 * 56; c.fillStyle = "#e8e8ec"; c.beginPath(); c.moveTo(-22, ty + 26); c.quadraticCurveTo(-20, ty - 30, 0, ty - 50); c.quadraticCurveTo(20, ty - 30, 22, ty + 26); c.fill(); dot(c, 0, ty, 9, "#4dc3ff"); dot(c, 0, ty, 6, "#9fe3ff");
      c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(-22, 40); c.lineTo(-38, 66); c.lineTo(-22, 60); c.fill(); c.beginPath(); c.moveTo(22, 40); c.lineTo(38, 66); c.lineTo(22, 60); c.fill(); c.restore();
      if (this.fu <= 0) this.ghost(x + 70, y + 60, now);
    }
  }), "space", ["Tocá la pantalla", "Cuando el fuego se apaga", "Perdés si esperás mucho o soltás antes"]);

  /* I4. Al corral: las vacas se escapan; tocá detrás de una vaca para espantarla hacia el granero */
  RG("corral", "Al corral", "Las vacas se escapan para abajo: tocá cerca de una vaca para espantarla hacia la puerta del granero.", "#8a5a33", G("Corral", { jz: true, real: true,
    init: function () { this.cs = []; this.sp = 0.2; this.dx = this.cx - 25; this.dw = 70; this.top = this.pt + 150; this.bot = this.H - this.pb - 10; },
    act: function (x, y) { var hit = false; for (var i = 0; i < this.cs.length; i++) { var o = this.cs[i], dx = o.x - x, dy = o.y - y, d = Math.hypot(dx, dy); if (d < 170) { var f = 340 * (1 - d / 220); o.vx += dx / (d || 1) * f; o.vy += dy / (d || 1) * f; o.sc = 0.6; hit = true; } } syn(hit ? "whistle" : "step", hit ? 0.25 : 0.2, hit ? 1 : 1.3); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.sp -= dt;
      if (this.sp <= 0 && this.cs.length < 2 + Math.floor(this.t / 15)) { this.sp = rnd(1.6, 2.6) / k; this.cs.push({ x: rnd(50, this.W - 120), y: this.top + rnd(40, 120), vx: 0, vy: 0, wd: rnd(0, 6), sc: 0, fl: 1, a: 0 }); syn("moo", 0.2, rnd(0.9, 1.1)); }
      for (i = this.cs.length - 1; i >= 0; i--) { var o = this.cs[i]; o.wd += dt * 0.8; o.a = Math.min(1, o.a + dt * 2); var wx = Math.sin(o.wd) * 25, wy = 26 * k;
        o.vx += (wx - o.vx) * Math.min(1, dt * (o.sc > 0 ? 0.6 : 1.5)); o.vy += (wy - o.vy) * Math.min(1, dt * (o.sc > 0 ? 0.6 : 1.5)); o.sc = Math.max(0, o.sc - dt);
        o.x += o.vx * dt; o.y += o.vy * dt; if (Math.abs(o.vx) > 3) o.fl = o.vx > 0 ? 1 : -1;
        if (o.x < 34) { o.x = 34; o.vx = Math.abs(o.vx) * 0.5; } if (o.x > this.W - 104) { o.x = this.W - 104; o.vx = -Math.abs(o.vx) * 0.5; }
        if (o.y < this.top) { if (Math.abs(o.x - this.dx) < this.dw - 10) { this.cs.splice(i, 1); syn("moo", 0.35, 1.15); smp("wood", 0.3); this.good(1, this.dx, this.top - 40, o.sc > 0.2); continue; } o.y = this.top; o.vy = Math.abs(o.vy) * 0.4; smp("wood", 0.15, 1.4); }
        if (o.y > this.bot) { this.cs.splice(i, 1); syn("moo", 0.4, 0.8); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } }
    },
    cow: function (c, x, y, fl, now, mv) {
      c.save(); c.translate(x, y); c.scale(fl, 1); var lg = Math.sin(now / 90) * 5 * mv;
      c.fillStyle = "#3a3a46"; c.fillRect(-26 + lg, 6, 7, 20); c.fillRect(16 - lg, 6, 7, 20); c.fillRect(-16 - lg, 8, 7, 18); c.fillRect(6 + lg, 8, 7, 18);
      c.fillStyle = "#f4f1ea"; c.beginPath(); c.ellipse(0, 0, 34, 18, 0, 0, TAU); c.fill(); c.fillStyle = "#2b2d33"; c.beginPath(); c.ellipse(-10, -4, 10, 7, 0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(14, 6, 7, 5, 0, 0, TAU); c.fill();
      c.strokeStyle = "#2b2d33"; c.lineWidth = 3; c.beginPath(); c.moveTo(-33, -4); c.quadraticCurveTo(-42, 4, -40, 14 + Math.sin(now / 200) * 3); c.stroke();
      art(c, "an_cow", 36, -10, 38); c.restore();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#7cbf5a"; c.fillRect(0, 0, W, H); c.fillStyle = "#6fb24e"; for (i = 0; i < 40; i++) c.fillRect((i * 89) % W, (i * 53) % H, 18, 3);
      c.fillStyle = "#c9b38f"; c.fillRect(0, this.bot, W, H); c.fillStyle = "#b39b74"; c.fillRect(0, this.bot, W, 5);
      var bx = this.dx, by = this.top; c.fillStyle = "#b3322f"; c.fillRect(bx - 110, by - 120, 220, 120); c.fillStyle = "#8f2522"; c.beginPath(); c.moveTo(bx - 124, by - 116); c.lineTo(bx, by - 170); c.lineTo(bx + 124, by - 116); c.fill();
      c.fillStyle = "#3a2516"; c.fillRect(bx - this.dw + 10, by - 92, (this.dw - 10) * 2, 92); c.strokeStyle = "#ffffff"; c.lineWidth = 4; c.strokeRect(bx - this.dw + 10, by - 92, (this.dw - 10) * 2, 92); c.beginPath(); c.moveTo(bx - this.dw + 10, by - 92); c.lineTo(bx + this.dw - 10, by); c.moveTo(bx + this.dw - 10, by - 92); c.lineTo(bx - this.dw + 10, by); c.stroke();
      c.fillStyle = "#e8d3a8"; for (var x = 0; x < W; x += 26) { if (Math.abs(x + 4 - bx) < this.dw) continue; c.fillRect(x, by - 26, 8, 30); } c.fillRect(0, by - 20, bx - this.dw, 5); c.fillRect(bx + this.dw, by - 20, W - bx - this.dw, 5); c.fillRect(0, by - 6, bx - this.dw, 5); c.fillRect(bx + this.dw, by - 6, W - bx - this.dw, 5);
      for (i = 0; i < this.cs.length; i++) { var o = this.cs[i]; c.globalAlpha = o.a; this.cow(c, o.x, o.y, o.fl, now, Math.min(1, Math.hypot(o.vx, o.vy) / 60)); c.globalAlpha = 1; }
      var w = null; for (i = 0; i < this.cs.length; i++) if (!w || this.cs[i].y > w.y) w = this.cs[i]; if (w) this.ghost(w.x, w.y + 70, now);
    }
  }), "farm", ["Tocá abajo de la vaca", "Espantala hacia el granero", "Perdés si se escapa una"]);

  /* I5. Jabalina: mantené para correr y soltá justo antes de la raya para tirar lejos */
  RG("jabalina", "Jabalina", "Mantené apretado para correr y soltá justo antes de la raya blanca para tirar la jabalina lejos. Si pisás la raya, no vale.", "#ffd23f", G("Jabalina", { jz: true, real: true, noRamp: true, ctl: "hold",
    init: function () { this.gy = this.H - this.pb - 140; this.lineX = this.W * 0.56; this.reset6(); },
    reset6: function () { this.x = 40; this.v = 0; this.ph = "wait"; this.cam = 0; this.jv = null; this.tm = 0; },
    release: function () { if (this.ph !== "run") return; if (this.x > this.lineX) return; var dist = this.lineX - this.x, q = Math.max(0, 1 - dist / 220), pw = this.v / 420; this.ph = "fly"; this.jv = { x: this.x + 20, y: this.gy - 66, vx: 150 + 450 * pw * (0.2 + 0.8 * q), vy: -300 - 200 * pw, a: -0.6 }; syn("whoosh", 0.5, 0.7); },
    step: function (dt) {
      this.tm += dt;
      if (this.ph === "wait") { if (this.holding) { this.ph = "run"; this.tm = 0; } return; }
      if (this.ph === "run") { if (this.holding) { this.v = Math.min(420, this.v + 380 * dt); } else { this.v = Math.max(0, this.v - 500 * dt); if (this.v <= 0) this.ph = "wait"; } this.x += this.v * dt; if (Math.floor(this.x / 34) !== Math.floor((this.x - this.v * dt) / 34)) syn("step", 0.18, 1 + this.v / 600);
        if (this.x > this.lineX + 6) { this.ph = "foul"; this.tm = 0; syn("whistle", 0.5); this.hurt(); if (this.state !== "play") return; } return; }
      if (this.ph === "foul") { this.v = Math.max(0, this.v - 600 * dt); this.x += this.v * dt; if (this.tm > 1) this.reset6(); return; }
      if (this.ph === "fly") { var j = this.jv; j.vy += 520 * dt; j.x += j.vx * dt; j.y += j.vy * dt; j.a = Math.atan2(j.vy, j.vx); this.v = Math.max(0, this.v - 500 * dt); this.x += this.v * dt; this.cam = Math.max(this.cam, j.x - this.W * 0.55);
        if (j.y >= this.gy) { j.y = this.gy; var d = j.x - this.lineX, n = d > 900 ? 3 : d > 560 ? 2 : d > 260 ? 1 : 0; this.ph = "land"; this.tm = 0; syn("thud", 0.45, 1.3); if (n > 0) { this.good(n, j.x - this.cam, j.y - 60, n === 3); if (n === 3) syn("cheer", 0.3); else syn("crowd", 0.15); } else { smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } } return; }
      if (this.ph === "land") { if (this.tm > 1.1) this.reset6(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, cam = this.cam, i; c.fillStyle = "#9fd3e8"; c.fillRect(0, 0, W, H);
      c.fillStyle = "#5d6570"; c.fillRect(0, this.gy - 250, W, 120); for (i = 0; i < 80; i++) { var px = ((i * 23 - cam * 0.3) % (W + 40) + W + 40) % (W + 40) - 20; dot(c, px, this.gy - 230 + (i % 4) * 26, 8, ["#ff4d6d", "#ffd23f", "#4dc3ff", "#3ddc84", "#ffffff"][i % 5]); }
      c.fillStyle = "#3a4048"; c.fillRect(0, this.gy - 130, W, 8);
      c.fillStyle = "#4e9a4a"; c.fillRect(0, this.gy - 122, W, H); c.fillStyle = "#c2563a"; c.fillRect(0, this.gy - 30, W, 50);
      var zs = [[260, 560, "rgba(61,220,132,0.35)"], [560, 900, "rgba(255,210,63,0.4)"], [900, 2400, "rgba(255,159,28,0.45)"]]; for (i = 0; i < 3; i++) { var z0 = this.lineX + zs[i][0] - cam, z1 = this.lineX + zs[i][1] - cam; c.fillStyle = zs[i][2]; c.fillRect(z0, this.gy - 4, z1 - z0, 30); c.fillStyle = ["#3ddc84", "#ffd23f", "#ff9f1c"][i]; c.fillRect(z0 - 2, this.gy - 40, 4, 40); c.beginPath(); c.moveTo(z0 + 2, this.gy - 40); c.lineTo(z0 + 22, this.gy - 33); c.lineTo(z0 + 2, this.gy - 26); c.fill(); }
      c.fillStyle = "#ffffff"; c.fillRect(this.lineX - cam - 3, this.gy - 30, 6, 50);
      var k = this.ph === "run" ? "tn_m_run" + (Math.floor(now / 90) % 3) : (this.ph === "fly" || this.ph === "land" ? "tn_m_cheer0" : (this.ph === "foul" ? "tn_m_hurt" : "tn_m_idle"));
      c.globalAlpha = this.fadeA(); person(c, k, this.x - cam, this.gy - 52, 104, false); c.globalAlpha = 1;
      var j = this.jv; if (!j && (this.ph === "run" || this.ph === "wait")) j = { x: this.x + 14, y: this.gy - 70, a: -0.35 }; if (j) { c.save(); c.translate(j.x - cam, j.y); c.rotate(j.a); c.strokeStyle = "#e8e8ec"; c.lineWidth = 4; c.beginPath(); c.moveTo(-50, 0); c.lineTo(46, 0); c.stroke(); c.fillStyle = "#3a4048"; c.beginPath(); c.moveTo(46, -3); c.lineTo(60, 0); c.lineTo(46, 3); c.fill(); c.strokeStyle = "#ff4d6d"; c.lineWidth = 6; c.beginPath(); c.moveTo(-6, 0); c.lineTo(6, 0); c.stroke(); c.restore(); }
      if (this.ph === "wait") this.ghostHold(this.cx, H - this.pb - 30, now); else if (this.ph === "run" && this.x > this.lineX - 120) this.ghost(this.cx, H - this.pb - 40, now);
    }
  }), "golf", ["Mantené para correr", "Soltá antes de la raya", "Perdés si la pisás o tirás corto"]);

  /* I6. 100 metros: tocá izquierda y derecha alternando para correr; llegá antes que los demás */
  RG("cienmetros", "100 metros", "Tocá izquierda y derecha alternando, un pie y el otro, para correr más rápido que los demás. Si tocás dos veces el mismo lado te tropezás.", "#ff4d6d", G("CienMetros", { jz: true, real: true, noRamp: true,
    init: function () { this.race = 0; this.newRace(); },
    newRace: function () { this.race++; this.d = 0; this.v = 0; this.last = 0; this.trip = 0; this.ph = "go"; this.tm = 0; this.len = 2200; var b = 150 + this.race * 12; this.rv = [{ d: 0, v: 0, top: Math.min(380, b + 40), c: "tn_f_run" }, { d: 0, v: 0, top: Math.min(360, b), c: "tn_a_walk" }]; syn("whistle", 0.35, 1.2); },
    act: function (x) { if (this.ph !== "go") return; var s = x < this.W / 2 - 25 ? 1 : 2; if (s === this.last) { this.trip = 0.35; this.v *= 0.4; syn("thud", 0.3, 1.4); this.last = 0; return; } this.last = s; if (this.trip > 0) return; this.v = Math.min(440, this.v + 46); syn("step", 0.35, s === 1 ? 1 : 1.2); },
    step: function (dt) {
      var i; this.tm += dt; if (this.trip > 0) this.trip -= dt;
      if (this.ph === "go") { this.v = Math.max(0, this.v - this.v * 0.9 * dt - 20 * dt); this.d += this.v * dt; for (i = 0; i < 2; i++) { var r = this.rv[i]; r.v = Math.min(r.top, r.v + 220 * dt) * (1 + Math.sin(this.tm * 3 + i) * 0.04); r.d += r.v * dt; }
        if (Math.random() < dt * 2) syn("crowd", 0.05);
        var done = this.d >= this.len, any = this.rv[0].d >= this.len && this.rv[1].d >= this.len; if (done || any || this.tm > 22) { var pl = 1; for (i = 0; i < 2; i++) if (this.rv[i].d > this.d) pl++; this.ph = "end"; this.tm = 0;
          if (pl === 1) { syn("cheer", 0.35); this.good(3, this.cx - 25, this.H * 0.4, true); } else if (pl === 2) { syn("crowd", 0.2); this.good(1, this.cx - 25, this.H * 0.4, false); } else { smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } } return; }
      if (this.ph === "end") { this.d += this.v * dt; this.v *= Math.pow(0.2, dt); for (i = 0; i < 2; i++) this.rv[i].d += this.rv[i].v * dt * 0.5; if (this.tm > 1.3) this.newRace(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, cam = this.d - 90, ly = [this.H * 0.48, this.H * 0.6, this.H * 0.72];
      c.fillStyle = "#8fc9e8"; c.fillRect(0, 0, W, H); c.fillStyle = "#5d6570"; c.fillRect(0, ly[0] - 190, W, 110); for (i = 0; i < 90; i++) { var px = ((i * 19 - cam * 0.25) % (W + 30) + W + 30) % (W + 30) - 15; dot(c, px, ly[0] - 175 + (i % 4) * 25, 7, ["#ff4d6d", "#ffd23f", "#4dc3ff", "#ffffff"][i % 4]); }
      c.fillStyle = "#4e9a4a"; c.fillRect(0, ly[0] - 80, W, 30); c.fillStyle = "#c2563a"; c.fillRect(0, ly[0] - 50, W, H); c.fillStyle = "#4e9a4a"; c.fillRect(0, ly[2] + 50, W, H);
      c.fillStyle = "rgba(255,255,255,0.8)"; for (i = 0; i < 4; i++) c.fillRect(0, ly[0] - 50 + i * (ly[1] - ly[0]) + 4, W, 3);
      for (var m = Math.floor(cam / 220) * 220; m < cam + W; m += 220) { c.fillStyle = "rgba(255,255,255,0.35)"; c.fillRect(m - cam, ly[0] - 46, 3, 3 * (ly[1] - ly[0])); }
      var fx = this.len - cam + 40; c.fillStyle = "#ffffff"; c.fillRect(fx - 4, ly[0] - 50, 8, 3 * (ly[1] - ly[0]) + 4); for (i = 0; i < 12; i++) { c.fillStyle = i % 2 ? "#2b2d33" : "#ffffff"; c.fillRect(fx + 4, ly[0] - 50 + i * 18, 10, 18); }
      for (i = 0; i < 2; i++) { var r = this.rv[i]; person(c, r.c + (r.c === "tn_a_walk" ? Math.floor(now / 70) % 4 : Math.floor(now / 80) % 3), r.d - cam + 40, ly[i === 0 ? 0 : 2] - 30, 84, false); }
      c.globalAlpha = this.fadeA(); person(c, this.trip > 0 ? "tn_m_hurt" : (this.v > 20 ? "tn_m_run" + (Math.floor(this.d / 30) % 3) : "tn_m_idle"), this.d - cam + 40, ly[1] - 30, 84, false); c.globalAlpha = 1;
      var by = H - this.pb - 70; for (i = 1; i <= 2; i++) { var bx = i === 1 ? W * 0.2 : W * 0.62, nx = this.last !== i; c.fillStyle = nx ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.25)"; c.beginPath(); c.ellipse(bx, by, 26, 40, i === 1 ? -0.2 : 0.2, 0, TAU); c.fill(); c.fillStyle = nx ? "#ff4d6d" : "rgba(0,0,0,0.2)"; c.beginPath(); c.ellipse(bx, by + 10, 18, 22, i === 1 ? -0.2 : 0.2, 0, TAU); c.fill(); }
      var rem = Math.max(0, this.len - this.d) / this.len; c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 24, W - 110, 8); c.fillStyle = "#ffd23f"; c.fillRect(20, this.pt + 24, (W - 110) * (1 - rem), 8);
      for (i = 0; i < 2; i++) { dot(c, 20 + (W - 110) * Math.min(1, this.rv[i].d / this.len), this.pt + 28, 5, i ? "#c77dff" : "#ff9f1c"); }
      if (this.ph === "go") this.ghost(this.last === 1 ? W * 0.62 : W * 0.2, by - 10, now);
    }
  }), "court", ["Izquierda, derecha, izquierda…", "Corré más rápido que ellos", "Perdés si llegás último"]);

  /* I7. Palillos: la mosca da vueltas; tocá para cerrar los palillos justo cuando pasa por el medio */
  RG("palillos", "Palillos", "La mosca da vueltas sobre el arroz: tocá para cerrar los palillos justo cuando pasa por el círculo.", "#c98a4b", G("Palillos", { jz: true, real: true,
    init: function () { this.zx = this.cx - 25; this.zy = this.H * 0.42; this.cl = 0; this.cd = 0; this.nf(); },
    nf: function () { this.fx = rnd(40, this.W - 110); this.fy = this.pt + 80; this.fa = rnd(0, 6); this.fb = rnd(0, 6); this.fsp = rnd(1.3, 1.9); this.pat = 7; this.land = 0; },
    act: function () { if (this.cd > 0) return; this.cl = 0.18; this.cd = 0.45; smp("wood", 0.35, 1.7); var d = Math.hypot(this.fx - this.zx, this.fy - this.zy); if (d < 36 && !this.land) { syn("ding", 0.35); syn("buzz", 0.2, 1.6); this.good(1, this.zx, this.zy - 60, d < 16); this.nf(); } else { this.pat -= 1.2; syn("buzz", 0.15, 1.3); } },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012); this.cl = Math.max(0, this.cl - dt); this.cd = Math.max(0, this.cd - dt);
      if (this.land) { this.land += dt; if (this.land > 0.8) { this.nf(); } return; }
      this.fa += dt * this.fsp * k; this.fb += dt * this.fsp * 1.37 * k; var tx = this.zx + Math.sin(this.fa) * 120 + Math.sin(this.fb * 2.3) * 25, ty = this.zy + Math.sin(this.fb) * 90 + Math.cos(this.fa * 1.7) * 20;
      this.fx += (tx - this.fx) * Math.min(1, dt * 5); this.fy += (ty - this.fy) * Math.min(1, dt * 5);
      if (Math.random() < dt * 3) syn("buzz", 0.06, 1.4 + Math.random() * 0.3);
      this.pat -= dt; if (this.pat <= 0) { this.land = 0.0001; this.fx = this.cx - 25 + rnd(-40, 40); this.fy = this.H - this.pb - 120; syn("buzz", 0.3, 0.9); this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; c.fillStyle = "#8a5a33"; c.fillRect(0, 0, W, H); c.fillStyle = "#7a4e2c"; for (var y = 0; y < H; y += 60) c.fillRect(0, y, W, 3);
      c.fillStyle = "#c23b32"; c.fillRect(0, H * 0.25, W, H * 0.6); c.fillStyle = "#d94a3f"; c.fillRect(0, H * 0.25, W, 6);
      var bx = this.cx - 25, by = H - this.pb - 110; c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(bx, by + 10, 96, 30, 0, 0, TAU); c.fill(); c.fillStyle = "#e8e8ec"; c.beginPath(); c.moveTo(bx - 96, by + 10); c.quadraticCurveTo(bx, by + 110, bx + 96, by + 10); c.fill(); c.fillStyle = "#3a78bf"; c.fillRect(bx - 80, by + 40, 160, 6);
      c.fillStyle = "#faf7ef"; c.beginPath(); c.ellipse(bx, by + 4, 84, 24, 0, 0, TAU); c.fill(); for (var q = 0; q < 40; q++) dot(c, bx + Math.cos(q * 2.4) * (q % 9) * 9, by + 4 + Math.sin(q * 2.4) * (q % 9) * 2.4, 2.5, "#ffffff");
      c.strokeStyle = "rgba(255,255,255,0.45)"; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.arc(this.zx, this.zy, 36, 0, TAU); c.stroke(); c.setLineDash([]);
      var fa2 = this.fa * 40, fx = this.fx, fy = this.fy; c.save(); c.translate(fx, fy); art(c, Math.floor(now / 40) % 2 ? "pr_fly" : "pr_fly_move", 0, 0, 34); c.restore();
      var g = this.cl > 0 ? 0 : 22, sx = this.zx + 220, sy = this.zy - 140; c.lineCap = "round"; for (var s = -1; s <= 1; s += 2) { c.strokeStyle = "#d9a066"; c.lineWidth = 9; c.beginPath(); c.moveTo(sx, sy + s * 30); c.lineTo(this.zx + 6, this.zy + s * g); c.stroke(); c.strokeStyle = "#a8743f"; c.lineWidth = 3; c.beginPath(); c.moveTo(sx, sy + s * 30 - 2); c.lineTo(this.zx + 60, this.zy + s * (g + 8) - 2); c.stroke(); }
      c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 24, W - 110, 8); c.fillStyle = this.pat < 2.5 ? "#ff4d6d" : "#ffd23f"; c.fillRect(20, this.pt + 24, (W - 110) * Math.max(0, this.pat / 7), 8);
      if (Math.hypot(this.fx - this.zx, this.fy - this.zy) < 70) this.ghost(this.zx - 80, this.zy + 70, now);
    }
  }), "kitchen", ["Tocá la pantalla", "Cuando la mosca pasa por el círculo", "Perdés si llega al arroz"]);

  /* I8. Pelotón: mantené para pedalear y quedate en la sombra del ciclista de adelante, sin tocarle la rueda */
  RG("peloton", "Pelotón", "Mantené apretado para pedalear y soltá para frenar: quedate en la franja detrás del ciclista de adelante, sin tocarle la rueda y sin quedarte atrás.", "#3ddc84", G("Peloton", { jz: true, real: true, ctl: "hold",
    init: function () { this.gap = 120; this.v = 0; this.lv = 0; this.lt = 0; this.ln = 0; this.off = 0; this.tk = 0; this.lp = synLoop("wind"); this.lx = this.W * 0.62; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.013); this.lt -= dt; if (this.lt <= 0) { this.lt = rnd(0.8, 1.8) / k; this.ln = rnd(-1, 1) * (40 + 30 * k); }
      this.lv += (this.ln - this.lv) * Math.min(1, dt * 1.5); this.v += (this.holding ? 160 : -160) * dt; this.v = clamp(this.v, -150, 150);
      this.gap += (this.lv - this.v) * dt; this.off += 300 * dt; this.lp.set(0.12, 1.2);
      var inZ = this.gap > 46 && this.gap < 116; if (inZ) { this.tk += dt; if (this.tk > 1.1) { this.tk = 0; this.good(1, this.lx - this.gap - 40, this.H * 0.4, this.gap > 62 && this.gap < 100); syn("ding", 0.15, 1.3); } }
      if (this.gap < 26) { syn("crack", 0.5); smp("metal", 0.4); this.hurt(); if (this.state !== "play") return; this.gap = 90; this.v = -40; }
      else if (this.gap > 230) { syn("wind", 0.4, 0.6); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; this.gap = 90; this.v = 40; }
    },
    bike: function (c, x, y, col, now, sp) {
      var a = now / (120 / Math.max(0.3, sp)); c.strokeStyle = "#2b2d33"; c.lineWidth = 3; c.beginPath(); c.arc(x - 26, y, 17, 0, TAU); c.arc(x + 26, y, 17, 0, TAU); c.stroke(); c.lineWidth = 1; for (var s = 0; s < 4; s++) { c.beginPath(); c.moveTo(x - 26 + Math.cos(a + s) * 17, y + Math.sin(a + s) * 17); c.lineTo(x - 26 - Math.cos(a + s) * 17, y - Math.sin(a + s) * 17); c.moveTo(x + 26 + Math.cos(a + s) * 17, y + Math.sin(a + s) * 17); c.lineTo(x + 26 - Math.cos(a + s) * 17, y - Math.sin(a + s) * 17); c.stroke(); }
      c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 26, y); c.lineTo(x - 4, y - 24); c.lineTo(x + 18, y - 24); c.lineTo(x + 26, y); c.moveTo(x - 4, y - 24); c.lineTo(x, y); c.lineTo(x - 26, y); c.moveTo(x + 18, y - 24); c.lineTo(x + 22, y - 32); c.stroke();
      var px = x + Math.cos(a) * 8, py = y + Math.sin(a) * 8; c.strokeStyle = "#2b2d33"; c.lineWidth = 5; c.beginPath(); c.moveTo(x - 6, y - 40); c.lineTo(px, py - 4); c.stroke();
      c.strokeStyle = col; c.lineWidth = 8; c.beginPath(); c.moveTo(x - 8, y - 40); c.lineTo(x + 16, y - 52); c.stroke(); c.lineWidth = 4; c.beginPath(); c.moveTo(x + 14, y - 50); c.lineTo(x + 22, y - 32); c.stroke();
      dot(c, x + 22, y - 60, 8, "#f0c8a0"); c.fillStyle = col; c.beginPath(); c.ellipse(x + 20, y - 64, 11, 6, 0, PI, 0); c.fill();
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, gy = H * 0.62; c.fillStyle = "#bde3f2"; c.fillRect(0, 0, W, H); rbg(c, "bge_hills", W, H * 0.5, this.off * 0.05, "#bde3f2"); c.fillStyle = "#8fd06a"; c.fillRect(0, H * 0.5, W, H);
      for (i = 0; i < 6; i++) { var tx = ((i * 160 - this.off * 0.6) % (W + 160) + W + 160) % (W + 160) - 80; art(c, "rc_tree_small", tx, H * 0.5 + 10, 60); }
      c.fillStyle = "#5d6570"; c.fillRect(0, gy - 40, W, 90); c.fillStyle = "#ffffff"; for (i = 0; i < 8; i++) { var mx = ((i * 80 - this.off) % (W + 80) + W + 80) % (W + 80) - 40; c.fillRect(mx, gy + 30, 40, 5); }
      var lx = this.lx; c.fillStyle = "rgba(61,220,132,0.28)"; c.fillRect(lx - 116, gy - 36, 70, 80); c.fillStyle = "rgba(61,220,132,0.6)"; c.fillRect(lx - 116, gy + 38, 70, 4);
      c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 2; for (i = 0; i < 5; i++) { var wy = gy - 70 + i * 14, wx = ((i * 57 - this.off * 2) % W + W) % W; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx + 30, wy); c.stroke(); }
      this.bike(c, lx, gy + 14, "#ffd23f", now, 1 + this.lv / 200);
      c.globalAlpha = this.fadeA(); this.bike(c, lx - this.gap, gy + 14, "#ff4d6d", now, 1 + this.v / 200); c.globalAlpha = 1;
      if (this.gap < 46) this.ghost(this.cx, H - this.pb - 60, now); else this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "road", ["Mantené: pedaleás. Soltá: frenás", "Quedate en la franja verde", "Perdés si chocás o te quedás"]);

  /* I9. Macetas: arrastrá la regadera de costado; regá la planta que se está secando */
  RG("macetas", "Macetas", "Arrastrá la regadera de costado y regá las plantas antes de que se sequen.", "#3ddc84", G("Macetas", { jz: true, real: true, ctl: "drag",
    init: function () { this.n = 4; this.pw = (this.W - 80) / this.n; this.ps = []; for (var i = 0; i < this.n; i++) this.ps.push({ w: rnd(0.55, 0.95), r: rnd(0.08, 0.13), low: 0, fl: 0 }); this.x = this.cx - 25; this.tx = this.x; this.dr = []; this.lp = synLoop("water"); this.gy = this.H - this.pb - 110; },
    px: function (i) { return 10 + this.pw * (i + 0.5); },
    drag: function (x) { this.tx = clamp(x, 30, this.W - 90); },
    step: function (dt) {
      var k = 1 + Math.min(0.8, this.t * 0.01), i; this.x += (this.tx - this.x) * Math.min(1, dt * 12); var sx = this.x - 46, pi = clamp(Math.floor((sx - 10) / this.pw), 0, this.n - 1), on = Math.abs(sx - this.px(pi)) < this.pw * 0.45;
      if (Math.random() < dt * 30) this.dr.push({ x: sx + rnd(-6, 6), y: this.pt + 150, v: rnd(260, 320) });
      for (i = this.dr.length - 1; i >= 0; i--) { this.dr[i].y += this.dr[i].v * dt; if (this.dr[i].y > this.gy - 50) this.dr.splice(i, 1); }
      this.lp.set(0.14, 1); this.tk2 = (this.tk2 || 0) + dt; if (this.tk2 > 1.6) { this.tk2 = 0; this.add(1); }
      for (i = 0; i < this.n; i++) { var p = this.ps[i]; if (on && i === pi) { p.w = Math.min(1, p.w + 0.75 * dt); if (p.low && p.w > 0.95) { p.low = 0; p.fl = 1; syn("ding", 0.25, 1.2); this.good(1, this.px(i), this.gy - 140, false); } } else p.w -= p.r * k * dt; if (p.w < 0.8) p.low = 1; p.fl = Math.max(0, p.fl - dt);
        if (p.w <= 0) { syn("thud", 0.4, 0.8); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; p.w = 0.6; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#f2e2c4"; c.fillRect(0, 0, W, H); c.fillStyle = "#9fd3e8"; c.fillRect(30, this.pt + 60, W - 120, this.gy - this.pt - 110); c.fillStyle = "#ffffff"; c.fillRect(30 + (W - 120) / 2 - 4, this.pt + 60, 8, this.gy - this.pt - 110); c.fillRect(30, this.pt + 60 + (this.gy - this.pt - 110) / 2 - 4, W - 120, 8);
      art(c, "jp_cloud", W * 0.3, this.pt + 140, 90); c.fillStyle = "#c98a4b"; c.fillRect(0, this.gy - 4, W, 20); c.fillStyle = "#a8743f"; c.fillRect(0, this.gy + 16, W, H);
      for (i = 0; i < this.n; i++) { var p = this.ps[i], x = this.px(i), dr = 1 - Math.max(0, p.w), gc = p.w > 0.4 ? "#3a9a3a" : (p.w > 0.2 ? "#8a9a3a" : "#9a7a3a");
        c.strokeStyle = gc; c.lineWidth = 5; c.beginPath(); c.moveTo(x, this.gy - 50); c.quadraticCurveTo(x + dr * 30, this.gy - 90, x + dr * 50, this.gy - 120 + dr * 50); c.stroke();
        var tx = x + dr * 50, ty = this.gy - 120 + dr * 50; c.fillStyle = gc; for (var l = 0; l < 3; l++) { c.beginPath(); c.ellipse(x + dr * (14 + l * 10) + (l % 2 ? -14 : 14), this.gy - 66 - l * 18 + dr * l * 12, 14, 7, (l % 2 ? -0.5 : 0.5) + dr, 0, TAU); c.fill(); }
        if (p.w > 0.4) { var fc = ["#ff4d6d", "#ffd23f", "#c77dff", "#ff9f1c"][i]; for (var q = 0; q < 5; q++) dot(c, tx + Math.cos(q * 1.26) * 10, ty + Math.sin(q * 1.26) * 10, 7 + p.fl * 4, fc); dot(c, tx, ty, 6, "#ffe066"); } else dot(c, tx, ty, 6, "#8a6a3a");
        c.fillStyle = "#c2563a"; c.beginPath(); c.moveTo(x - 30, this.gy - 54); c.lineTo(x + 30, this.gy - 54); c.lineTo(x + 22, this.gy); c.lineTo(x - 22, this.gy); c.fill(); c.fillStyle = "#a8432c"; c.fillRect(x - 33, this.gy - 58, 66, 10);
        c.fillStyle = "rgba(0,0,0,0.25)"; c.fillRect(x - 22, this.gy + 26, 44, 6); c.fillStyle = p.w < 0.3 ? "#ff4d6d" : "#4dc3ff"; c.fillRect(x - 22, this.gy + 26, 44 * Math.max(0, p.w), 6); }
      for (i = 0; i < this.dr.length; i++) { c.fillStyle = "rgba(77,170,255,0.8)"; c.fillRect(this.dr[i].x - 1.5, this.dr[i].y, 3, 9); }
      var cx2 = this.x, cy2 = this.pt + 120; c.save(); c.translate(cx2, cy2); c.rotate(-0.25); c.fillStyle = "#4fa3d9"; c.fillRect(-26, -18, 52, 40); c.fillStyle = "#3b88bd"; c.fillRect(-26, 14, 52, 8); c.strokeStyle = "#3b88bd"; c.lineWidth = 6; c.beginPath(); c.arc(4, -18, 16, PI, 0); c.stroke(); c.lineWidth = 7; c.beginPath(); c.moveTo(-24, 10); c.lineTo(-52, -14); c.stroke(); c.fillStyle = "#3b88bd"; c.beginPath(); c.ellipse(-55, -17, 6, 9, 0.8, 0, TAU); c.fill(); c.restore();
      var lo = 0; for (i = 1; i < this.n; i++) if (this.ps[i].w < this.ps[lo].w) lo = i; if (this.ps[lo].w < 0.45) this.ghostDrag(this.pt + 190, now, true);
    }
  }), "garden", ["Arrastrá de costado", "Regá la planta seca", "Perdés si se seca una"]);

  /* I10. Perro dormido: mantené para caminar en puntitas hacia las galletitas; soltá cuando el perro abre los ojos */
  RG("perro", "Perro dormido", "Mantené apretado para caminar en puntitas hasta las galletitas. Cuando el perro mueve las orejas y abre los ojos, soltá y quedate quieto.", "#ff9f1c", G("Perro", { jz: true, real: true, noRamp: true, ctl: "hold",
    init: function () { this.gy = this.H - this.pb - 120; this.lvl = 0; this.reset7(); },
    reset7: function () { this.x = 40; this.ds = "sleep"; this.dt2 = rnd(1.2, 2.6); this.passed = 0; this.zz = 0; },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.lvl * 0.12), mv = this.holding; this.dt2 -= dt * k; this.zz += dt;
      if (mv) { this.x += 110 * dt; if (Math.floor(this.x / 26) !== Math.floor((this.x - 110 * dt) / 26)) syn("step", 0.08, 1.8); }
      if (this.ds === "sleep") { if (this.zz > 1.6) { this.zz = 0; syn("snore", 0.12); } if (this.dt2 <= 0) { this.ds = "ears"; this.dt2 = rnd(0.55, 0.8); syn("squeak", 0.12, 0.6); } }
      else if (this.ds === "ears") { if (this.dt2 <= 0) { this.ds = "look"; this.dt2 = rnd(0.9, 1.8); } }
      else if (this.ds === "look") { if (mv) { syn("bark", 0.6); this.ds = "bark"; this.dt2 = 0.9; this.hurt(); if (this.state !== "play") return; return; } if (this.dt2 <= 0) { this.ds = "sleep"; this.dt2 = rnd(1.0, 2.6) / Math.sqrt(k); } }
      else if (this.ds === "bark") { if (this.dt2 <= 0) this.reset7(); return; }
      var dogX = this.W * 0.45; if (!this.passed && this.x > dogX + 30) { this.passed = 1; this.good(1, dogX, this.gy - 120, false); syn("ding", 0.2, 1.2); }
      if (this.x > this.W - 140) { syn("crack", 0.3, 1.8); smp("confirm", 0.3); this.good(2, this.W - 130, this.gy - 140, true); this.lvl++; this.reset7(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#e9d8b6"; c.fillRect(0, 0, W, H); c.fillStyle = "#dcc79f"; for (i = 0; i < W; i += 46) c.fillRect(i, 0, 4, this.gy);
      c.fillStyle = "#8a5a33"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#7a4e2c"; for (i = 0; i < W; i += 70) c.fillRect(i, this.gy, 3, H); c.fillStyle = "#5d3a1e"; c.fillRect(0, this.gy - 12, W, 12);
      c.fillStyle = "#3a78bf"; c.fillRect(W * 0.08, this.pt + 80, 110, 80); c.fillStyle = "#9fd3e8"; c.fillRect(W * 0.08 + 6, this.pt + 86, 98, 68);
      var tx = W - 120; c.fillStyle = "#a8743f"; c.fillRect(tx - 40, this.gy - 70, 80, 70); c.fillStyle = "#8a5a33"; c.fillRect(tx - 46, this.gy - 76, 92, 10);
      c.fillStyle = "rgba(220,240,255,0.7)"; c.fillRect(tx - 22, this.gy - 130, 44, 54); c.fillStyle = "#c98a4b"; for (i = 0; i < 4; i++) dot(c, tx - 10 + (i % 2) * 18, this.gy - 90 - Math.floor(i / 2) * 18, 9, "#c98a4b"); c.fillStyle = "#ff4d6d"; c.fillRect(tx - 24, this.gy - 138, 48, 10);
      var dx = W * 0.45, dy = this.gy - 24; c.fillStyle = "#c23b32"; c.beginPath(); c.ellipse(dx, this.gy - 4, 76, 14, 0, 0, TAU); c.fill();
      var br = this.ds === "sleep" ? Math.sin(now / 500) * 3 : 0; c.fillStyle = "#8f959e"; c.beginPath(); c.ellipse(dx - 10, dy - br * 0.3, 50, 22 + br, 0, 0, TAU); c.fill(); c.fillStyle = "#e8e8ec"; c.beginPath(); c.ellipse(dx, dy + 8 - br * 0.3, 30, 10, 0, 0, TAU); c.fill(); c.strokeStyle = "#8f959e"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(dx - 56, dy); c.quadraticCurveTo(dx - 76, dy - (this.ds === "bark" ? 30 : 4), dx - 70, dy - (this.ds === "bark" ? 34 : -8)); c.stroke();
      var hy = this.ds === "sleep" ? dy + 2 : (this.ds === "ears" ? dy - 4 : dy - 16); c.save(); c.translate(dx + 36, hy); art(c, "an_dog", 0, 0, 56); if (this.ds === "sleep" || this.ds === "ears") { c.fillStyle = "#8f959e"; c.fillRect(-16, -8, 12, 7); c.fillRect(4, -8, 12, 7); c.strokeStyle = "#2b2d33"; c.lineWidth = 2; c.beginPath(); c.moveTo(-15, -3); c.lineTo(-5, -3); c.moveTo(5, -3); c.lineTo(15, -3); c.stroke(); } if (this.ds === "ears") { c.fillStyle = "#6f747c"; var ew = Math.sin(now / 50) * 0.3; c.save(); c.translate(-20, -24); c.rotate(-0.4 + ew); c.fillRect(-4, -12, 8, 14); c.restore(); c.save(); c.translate(20, -24); c.rotate(0.4 - ew); c.fillRect(-4, -12, 8, 14); c.restore(); } c.restore();
      if (this.ds === "sleep") { c.fillStyle = "rgba(60,60,80,0.6)"; c.font = "700 " + (14 + (this.zz % 1.6) * 8) + "px " + DISPLAY; c.textAlign = "left"; c.fillText("z", dx + 60 + this.zz * 14, dy - 30 - this.zz * 22); }
      if (this.ds === "look" || this.ds === "bark") { c.fillStyle = "rgba(255,77,109,0.15)"; c.beginPath(); c.moveTo(dx + 30, hy); c.lineTo(0, this.gy - 160); c.lineTo(0, this.gy); c.fill(); }
      var walking = this.holding && this.ds !== "bark"; c.globalAlpha = this.fadeA(); person(c, this.ds === "bark" ? "tn_f_hurt" : (walking ? "tn_f_walk" + (Math.floor(now / 140) % 4) : "tn_f_idle"), this.x, this.gy - 46, 92, false, walking ? Math.sin(now / 140) * 0.05 : 0); c.globalAlpha = 1;
      if (this.ds === "sleep") this.ghostHold(this.cx, H - this.pb - 30, now);
    }
  }), "build", ["Mantené para caminar", "Soltá si el perro te mira", "Perdés si te ve moverte"]);
