  /* ---------- 150 juegos nuevos, tanda G ---------- */

  /* G1. Topadora: caen cajas en el galpón; arrastrá la topadora para empujarlas afuera antes de que se llene */
  RG("topadora", "Topadora", "Caen cajas: arrastrá la topadora para empujarlas afuera por los costados antes de que se junten muchas.", "#ffd23f", G("Topadora", { jz: true, real: true, ctl: "drag",
    init: function () { var M = Matter; this.eng = M.Engine.create(); this.gy = this.H - this.pb - 90; this.pl = 30; this.pr = this.W - 80; M.Composite.add(this.eng.world, M.Bodies.rectangle((this.pl + this.pr) / 2, this.gy + 20, this.pr - this.pl, 40, { isStatic: true, friction: 0.4 })); this.tx = this.cx - 25; this.dz = M.Bodies.rectangle(this.tx, this.gy - 26, 90, 50, { isStatic: true }); M.Composite.add(this.eng.world, this.dz); this.bx = []; this.sp = 0.8; this.face = 1; },
    drag: function (x) { this.tx = clamp(x, this.pl - 20, this.pr + 20); },
    step: function (dt) {
      var M = Matter, i, k = 1 + Math.min(1.2, this.t * 0.012), p = this.dz.position, nx = p.x + clamp(this.tx - p.x, -500 * dt, 500 * dt); if (Math.abs(nx - p.x) > 0.5) this.face = nx > p.x ? 1 : -1; M.Body.setVelocity(this.dz, { x: nx - p.x, y: 0 }); M.Body.setPosition(this.dz, { x: nx, y: this.gy - 26 });
      if (Math.abs(nx - p.x) > 1 && Math.random() < dt * 8) syn("engine", 0.1, 1.2);
      var n = Math.max(1, Math.round(dt * 60)); for (var q = 0; q < n; q++) M.Engine.update(this.eng, 1000 / 60);
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.9, 1.5) / k; var w = rnd(34, 50), b = M.Bodies.rectangle(rnd(this.pl + 40, this.pr - 40), this.pt - 20, w, w, { friction: 0.5, restitution: 0.1 }); b.w = w; b.k = Math.random() < 0.5 ? "ph_wood_box" : "pr_boxCrate"; M.Composite.add(this.eng.world, b); this.bx.push(b); }
      var onP = 0; for (i = this.bx.length - 1; i >= 0; i--) { var o = this.bx[i]; if (!o.land && o.position.y > this.gy - 60 && o.speed < 2) { o.land = 1; syn("thud", 0.3, 1.2); } if (o.position.y > this.H + 60) { M.Composite.remove(this.eng.world, o); this.bx.splice(i, 1); syn("crack", 0.3, 0.8); this.add(1); continue; } if (o.position.y < this.gy && o.position.x > this.pl && o.position.x < this.pr && o.land) onP++; }
      if (onP >= 7) { smp("error", 0.5); syn("rumble", 0.5); this.hurt(); if (this.state !== "play") return; for (i = 0; i < this.bx.length; i++) M.Composite.remove(this.eng.world, this.bx[i]); this.bx = []; }
      this.load = onP;
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; c.fillStyle = "#c9b48e"; c.fillRect(0, 0, W, H); c.fillStyle = "#b8a27a"; for (var x = 0; x < W; x += 60) c.fillRect(x, 0, 4, this.gy); c.fillStyle = "#5d6570"; c.fillRect(0, this.pt + 20, W, 12);
      c.fillStyle = "#3a3a46"; c.fillRect(0, this.gy + 40, W, H); brick(c, "ph_stone_plank", (this.pl + this.pr) / 2, this.gy + 20, this.pr - this.pl, 40); c.fillStyle = "#ffd23f"; for (x = this.pl; x < this.pr; x += 30) { c.beginPath(); c.moveTo(x, this.gy); c.lineTo(x + 15, this.gy); c.lineTo(x + 5, this.gy + 8); c.fill(); }
      for (i = 0; i < this.bx.length; i++) { var o = this.bx[i]; c.save(); c.translate(o.position.x, o.position.y); c.rotate(o.angle); art(c, o.k, 0, 0, o.w + 2, o.w + 2); c.restore(); }
      var p = this.dz.position; c.save(); c.translate(p.x, p.y - 6); c.scale(-this.face, 1); art(c, "ck_tractorShovel", 0, 0, 120); c.restore();
      var ld = (this.load || 0) / 7; c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 44, W - 110, 10); c.fillStyle = ld > 0.6 ? "#ff4d6d" : "#3ddc84"; c.fillRect(20, this.pt + 44, (W - 110) * ld, 10);
      this.ghostDrag(this.gy + 70, now);
    }
  }), "build", ["Arrastrá la topadora", "Empujá las cajas afuera", "Perdés si se juntan muchas"]);

  /* G2. Onda: tocá para lanzar una onda desde el planeta que empuja los meteoritos; tarda en recargarse */
  RG("onda", "Onda expansiva", "Tocá para lanzar una onda desde tu planeta que empuja los meteoritos lejos. Tarda un poco en recargarse.", "#4dc3ff", G("Onda", { jz: true, real: true,
    init: function () { this.px = this.cx - 25; this.py = this.cy + 20; this.ms = []; this.wv = []; this.cd = 0; this.sp = 0.8; this.scr = 0; },
    act: function () { if (this.cd > 0) { syn("zap", 0.1, 0.5); return; } this.cd = 0.9; this.wv.push({ r: 50, hit: [] }); syn("whoosh", 0.4, 0.6); syn("thud", 0.4, 0.6); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.013), i, j; this.scr += 10 * dt; if (this.cd > 0) this.cd -= dt; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.5, 0.9) / k; var a = rnd(0, TAU), D = 430; this.ms.push({ x: this.px + Math.cos(a) * D, y: this.py + Math.sin(a) * D, v: rnd(60, 90) * k, r: rnd(14, 22), rot: 0, push: 0 }); }
      for (i = this.wv.length - 1; i >= 0; i--) { var w = this.wv[i]; w.r += 500 * dt; for (j = 0; j < this.ms.length; j++) { var m = this.ms[j], d = Math.hypot(m.x - this.px, m.y - this.py); if (Math.abs(d - w.r) < 24 && w.hit.indexOf(m) < 0) { w.hit.push(m); m.push = 380; if (!m.scored) { m.scored = 1; this.good(1, m.x, m.y - 20, false); syn("crack", 0.2, 1.4); } } } if (w.r > 520) this.wv.splice(i, 1); }
      for (i = this.ms.length - 1; i >= 0; i--) { var q = this.ms[i], dx = this.px - q.x, dy = this.py - q.y, dd = Math.hypot(dx, dy); q.rot += dt; var sp = q.push > 0 ? -q.push : q.v; if (q.push > 0) q.push = Math.max(0, q.push - 500 * dt); q.x += dx / dd * sp * dt; q.y += dy / dd * sp * dt; if (q.push <= 0 && q.scored) q.scored = q.scored; if (dd > 560) { this.ms.splice(i, 1); continue; } if (dd < 48) { this.ms.splice(i, 1); smp("boom", 0.5); syn("rumble", 0.4); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; spaceBg(c, W, H, this.scr);
      for (i = 0; i < this.wv.length; i++) { var w = this.wv[i]; c.strokeStyle = "rgba(77,195,255," + (1 - w.r / 520) + ")"; c.lineWidth = 8; c.beginPath(); c.arc(this.px, this.py, w.r, 0, TAU); c.stroke(); }
      for (i = 0; i < this.ms.length; i++) art(c, "ss_met_big3", this.ms[i].x, this.ms[i].y, this.ms[i].r * 2.4, null, this.ms[i].rot);
      planetDraw(c, this.px, this.py, 42, PCOL[4], now / 3000);
      c.strokeStyle = "rgba(255,255,255,0.4)"; c.lineWidth = 4; c.beginPath(); c.arc(this.px, this.py, 52, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - Math.max(0, this.cd) / 0.9)); c.stroke();
      var near = null; for (i = 0; i < this.ms.length; i++) { var d = Math.hypot(this.ms[i].x - this.px, this.ms[i].y - this.py); if (d < 160) near = 1; } if (near && this.cd <= 0) this.ghost(this.cx, H - this.pb - 40, now);
    }
  }), "space", ["Tocá para lanzar la onda", "Empujá los meteoritos", "Perdés si uno te pega"]);

  /* G3. Colectivo: mantené para acelerar y soltá para frenar; pará justo en la parada donde espera la gente */
  RG("colectivo", "Colectivo", "Mantené apretado para acelerar y soltá para frenar. Pará justo en la parada donde espera la gente.", "#ff4d6d", G("Colectivo", { jz: true, real: true, ctl: "hold",
    init: function () { this.x = 0; this.v = 0; this.stop = 420; this.ph = "go"; this.tm = 0; this.gy = this.H - this.pb - 130; this.lp = synLoop("engine"); this.ppl = 2; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01); this.tm += dt; if (this.ph === "board") { if (this.tm > 0.9) { this.ph = "go"; this.stop = this.x + rnd(380, 560); this.ppl = 1 + Math.floor(Math.random() * 3); } return; }
      if (this.holding) this.v = Math.min(320 * k, this.v + 260 * dt); else this.v = Math.max(0, this.v - 380 * dt); this.x += this.v * dt; this.lp.set(0.03 + this.v / 6000, 0.7 + this.v / 250); if (!this.holding && this.v > 40 && Math.random() < dt * 8) syn("sizzle", 0.05, 0.8);
      var d = this.x - this.stop; if (this.v === 0 && Math.abs(d) < 45 && !this.holding) { this.ph = "board"; this.tm = 0; syn("ding", 0.3); smp("select", 0.3, 1.2); this.good(Math.abs(d) < 15 ? 2 : 1, this.W * 0.4, this.gy - 120, Math.abs(d) < 15); }
      else if (d > 70) { syn("honk", 0.35, 0.8); this.hurt(); if (this.state !== "play") return; this.stop = this.x + rnd(380, 560); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, cam = this.x - W * 0.35; c.fillStyle = "#b9e6f7"; c.fillRect(0, 0, W, H);
      for (i = 0; i < 8; i++) { var bx = ((i * 120 - cam * 0.5) % (W + 240) + W + 240) % (W + 240) - 120, bh = 120 + (i * 53) % 140; c.fillStyle = ["#e8b77e", "#c98a4b", "#ffb3c6", "#9fd6f5"][i % 4]; c.fillRect(bx, this.gy - bh, 100, bh); c.fillStyle = "rgba(255,255,255,0.6)"; for (var yy = this.gy - bh + 14; yy < this.gy - 20; yy += 26) for (var xx = bx + 12; xx < bx + 90; xx += 26) c.fillRect(xx, yy, 14, 16); }
      c.fillStyle = "#8a8f99"; c.fillRect(0, this.gy, W, 30); c.fillStyle = "#3a3a46"; c.fillRect(0, this.gy + 30, W, H); c.fillStyle = "#ffffff"; for (var x = -(cam % 60); x < W; x += 60) c.fillRect(x, this.gy + 70, 30, 5);
      var sx = this.stop - cam + W * 0; c.fillStyle = "#3a3a46"; c.fillRect(sx + 40, this.gy - 110, 6, 110); c.fillStyle = "#ffd23f"; c.fillRect(sx + 24, this.gy - 120, 40, 26); c.fillStyle = "rgba(255,210,63,0.35)"; c.fillRect(sx - 45, this.gy + 30, 90, 40);
      if (this.ph !== "board") for (i = 0; i < this.ppl; i++) person(c, i % 2 ? "tn_f_idle" : "tn_m_idle", sx + 70 + i * 26, this.gy - 34, 66, true);
      var bxs = this.x - cam; c.save(); c.translate(bxs, this.gy + 18); c.rotate(this.holding ? -0.02 : (this.v > 20 ? 0.03 : 0)); art(c, "ck_delivery", 0, -30, 160); c.restore();
      this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "city", ["Mantené: acelera. Soltá: frena", "Pará en la parada", "Perdés si te pasás"]);

  /* G4. Mira: la mira tiembla; tocá justo cuando está sobre el centro del blanco */
  RG("mira", "Mira", "La mira se mueve sola: tocá justo cuando está sobre el centro del blanco.", "#ff4d6d", G("Mira", { jz: true, real: true, noRamp: true,
    init: function () { this.tx = this.cx - 25; this.ty = this.H * 0.45; this.mx = this.tx; this.my = this.ty; this.ph = rnd(0, 6); this.hs = []; this.lvl = 0; this.cd = 0; },
    act: function () { if (this.cd > 0) return; this.cd = 0.35; var d = Math.hypot(this.mx - this.tx, this.my - this.ty); this.hs.push({ x: this.mx, y: this.my, t: 0 }); syn("crack", 0.6, 0.8); syn("thud", 0.3, 1.4);
      if (d < 60) { var p = d < 14 ? 3 : (d < 34 ? 2 : 1); this.good(p, this.tx, this.ty - 90, p === 3); if (p === 3) syn("ding", 0.3); this.lvl++; this.tx = rnd(80, this.W - 130); this.ty = rnd(this.pt + 150, this.H - this.pb - 180); } else { smp("error", 0.4); this.hurt(); } },
    step: function (dt) {
      var s = 1 + Math.min(1.6, this.lvl * 0.08); this.ph += dt * s; if (this.cd > 0) this.cd -= dt; var R = 70 + this.lvl * 2;
      this.mx = this.tx + Math.sin(this.ph * 1.7) * R + Math.sin(this.ph * 4.3) * 18; this.my = this.ty + Math.sin(this.ph * 2.3 + 1) * R * 0.8 + Math.cos(this.ph * 3.7) * 14;
      for (var i = this.hs.length - 1; i >= 0; i--) { this.hs[i].t += dt; if (this.hs[i].t > 1.2) this.hs.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colorfall", W, H, 0, "#f7c98b"); art(c, "sg_stick_wood", this.tx, this.ty + 110, 18, 160); art(c, "sg_target_colored", this.tx, this.ty, 120);
      for (i = 0; i < this.hs.length; i++) { c.globalAlpha = 1 - this.hs[i].t / 1.2; art(c, "sg_shot_grey_large", this.hs[i].x, this.hs[i].y, 22); } c.globalAlpha = 1;
      c.fillStyle = "rgba(0,0,0,0.55)"; c.beginPath(); c.rect(0, 0, W, H); c.arc(this.mx, this.my, 90, 0, TAU, true); c.fill("evenodd");
      c.strokeStyle = "#111"; c.lineWidth = 5; c.beginPath(); c.arc(this.mx, this.my, 90, 0, TAU); c.stroke(); c.lineWidth = 2; c.beginPath(); c.moveTo(this.mx - 90, this.my); c.lineTo(this.mx - 10, this.my); c.moveTo(this.mx + 10, this.my); c.lineTo(this.mx + 90, this.my); c.moveTo(this.mx, this.my - 90); c.lineTo(this.mx, this.my - 10); c.moveTo(this.mx, this.my + 10); c.lineTo(this.mx, this.my + 90); c.stroke(); dot(c, this.mx, this.my, 3, "#ff4d6d");
      if (Math.hypot(this.mx - this.tx, this.my - this.ty) < 20) this.ghost(this.cx, H - this.pb - 40, now);
    }
  }), "arcade", ["Tocá la pantalla", "Cuando la mira está en el centro", "Perdés si errás el blanco"]);

  /* G5. Impulso: la nave gira sola; tocá para darle un empujón hacia donde apunta; juntá estrellas */
  RG("impulso", "Impulso", "La nave gira sola: tocá para darle un empujón hacia donde apunta. Juntá estrellas sin chocar las paredes.", "#c77dff", G("Impulso", { jz: true, real: true,
    init: function () { this.x = this.cx - 25; this.y = this.cy; this.vx = 0; this.vy = 0; this.a = 0; this.st12 = null; this.scr = 0; this.mk(); this.fl = 0; },
    mk: function () { this.st12 = { x: rnd(60, this.W - 110), y: rnd(this.pt + 80, this.H - this.pb - 80) }; },
    act: function () { this.vx += Math.cos(this.a) * 170; this.vy += Math.sin(this.a) * 170; this.fl = 0.2; syn("whoosh", 0.35, 1.1); smp("laser", 0.12, 0.6); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01); this.scr += 8 * dt; this.a += 2.6 * k * dt; this.vx *= Math.pow(0.5, dt); this.vy *= Math.pow(0.5, dt); this.x += this.vx * dt; this.y += this.vy * dt; if (this.fl > 0) this.fl -= dt;
      if ((this.x < 24 || this.x > this.W - 74 || this.y < this.pt + 24 || this.y > this.H - this.pb - 24) && this.invuln <= 0) { syn("thud", 0.5); smp("hurt", 0.4); this.hurt(); if (this.state !== "play") return; this.x = this.cx - 25; this.y = this.cy; this.vx = this.vy = 0; }
      this.x = clamp(this.x, 20, this.W - 70); this.y = clamp(this.y, this.pt + 20, this.H - this.pb - 20);
      if (Math.hypot(this.x - this.st12.x, this.y - this.st12.y) < 32) { smp("star", 0.5, 1.2); this.good(1, this.st12.x, this.st12.y - 20, false); this.mk(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; spaceBg(c, W, H, this.scr); c.strokeStyle = "#ff4d6d"; c.lineWidth = 4; c.setLineDash([10, 8]); c.strokeRect(14, this.pt + 14, W - 78, H - this.pt - this.pb - 28); c.setLineDash([]);
      art(c, "ss_star", this.st12.x, this.st12.y, 34, null, now / 400);
      c.strokeStyle = "rgba(255,255,255,0.25)"; c.setLineDash([3, 6]); c.beginPath(); c.moveTo(this.x, this.y); c.lineTo(this.x + Math.cos(this.a) * 80, this.y + Math.sin(this.a) * 80); c.stroke(); c.setLineDash([]);
      if (this.fl > 0) { c.save(); c.translate(this.x, this.y); c.rotate(this.a + Math.PI / 2); art(c, "ss_fire", 0, 40, 14, 30); c.restore(); }
      c.globalAlpha = this.fadeA(); art(c, "ss_ship", this.x, this.y, 52, null, this.a + Math.PI / 2); c.globalAlpha = 1;
      this.ghost(this.cx, H - this.pb - 50, now);
    }
  }), "space", ["Tocá para empujar", "Hacia donde apunta la nave", "Perdés si chocás la pared"]);

  /* G6. Faro: tocá cada barco para que doble antes de chocar con las rocas */
  RG("faro2", "Faro", "Los barcos van hacia las rocas: tocá cada barco para que doble y se salve.", "#ffd23f", G("Faro2", { jz: true, real: true,
    init: function () { this.rx = this.cx - 25; this.ry = this.H - this.pb - 120; this.sh = []; this.sp = 0.8; this.beam = 0; },
    act: function (x, y) { for (var i = 0; i < this.sh.length; i++) { var s = this.sh[i]; if (!s.turn && Math.hypot(s.x - x, s.y - y) < 50) { s.turn = s.x < this.rx ? -1 : 1; syn("honk", 0.3, 0.6); this.good(1, s.x, s.y - 30, false); return; } } },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i; this.beam += dt * 1.5; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(1.1, 1.8) / k; var x0 = rnd(30, this.W - 90); this.sh.push({ x: x0, y: this.pt - 30, a: Math.atan2(this.ry - (this.pt - 30), this.rx - x0), v: rnd(50, 70) * k, k: "pi_ship" + [2, 3, 6, 8][Math.floor(Math.random() * 4)] }); }
      for (i = this.sh.length - 1; i >= 0; i--) { var s = this.sh[i]; if (s.turn) s.a += s.turn * -1.6 * dt * 0 + (s.turn < 0 ? Math.PI : 0) * 0; if (s.turn) { var ta = s.turn < 0 ? Math.PI * 0.95 : Math.PI * 0.05; s.a += clamp(ta - s.a, -2 * dt, 2 * dt); } s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt;
        if (!s.turn && Math.hypot(s.x - this.rx, s.y - this.ry) < 70) { this.sh.splice(i, 1); syn("crack", 0.6, 0.6); syn("splash", 0.4); this.hurt(); if (this.state !== "play") return; continue; }
        if (s.x < -80 || s.x > this.W + 80 || s.y > this.H + 60) this.sh.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; seaBg(c, W, H, now / 40, "#1f5f8f"); c.fillStyle = "rgba(10,20,50,0.35)"; c.fillRect(0, 0, W, H);
      c.save(); c.translate(this.rx, this.ry - 60); c.rotate(Math.sin(this.beam) * 1.2 - Math.PI / 2); c.fillStyle = "rgba(255,240,170,0.18)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(500, -60); c.lineTo(500, 60); c.fill(); c.restore();
      for (i = 0; i < 6; i++) art(c, i % 2 ? "fs_rock" : "fs_rock2", this.rx - 70 + i * 28, this.ry + 10 + (i % 2) * 10, 50);
      c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(this.rx - 16, this.ry); c.lineTo(this.rx - 10, this.ry - 80); c.lineTo(this.rx + 10, this.ry - 80); c.lineTo(this.rx + 16, this.ry); c.fill(); c.fillStyle = "#ff4d6d"; c.fillRect(this.rx - 14, this.ry - 30, 28, 12); c.fillRect(this.rx - 11, this.ry - 62, 22, 10); dot(c, this.rx, this.ry - 88, 12, "#fff3a0"); c.fillStyle = "#3a3a46"; c.fillRect(this.rx - 14, this.ry - 104, 28, 8);
      for (i = 0; i < this.sh.length; i++) { var s = this.sh[i]; art(c, s.k, s.x, s.y, 56, null, s.a - Math.PI / 2); if (!s.turn && Math.hypot(s.x - this.rx, s.y - this.ry) < 200) { c.strokeStyle = "#ff4d6d"; c.lineWidth = 3; c.beginPath(); c.arc(s.x, s.y, 34 + Math.sin(now / 80) * 3, 0, TAU); c.stroke(); } }
      var w = null; for (i = 0; i < this.sh.length; i++) if (!this.sh[i].turn) { w = this.sh[i]; break; } if (w) this.ghost(w.x, w.y + 40, now);
    }
  }), "sea", ["Tocá un barco", "Que doble antes de las rocas", "Perdés si choca"]);

  /* G7. Soplador: caen hojas al pasto; arrastrá el soplador para echarlas por los costados */
  RG("soplador", "Soplador", "Caen hojas en el pasto: arrastrá el soplador para echarlas por los costados antes de que se junten muchas.", "#ff9f1c", G("Soplador", { jz: true, real: true, ctl: "drag",
    init: function () { this.sx = this.cx - 25; this.gy = this.H - this.pb - 100; this.lv = []; this.sp = 0.3; this.lp = synLoop("wind"); },
    drag: function (x) { this.sx = clamp(x, 20, this.W - 70); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.013), i, n = 0; this.lp.set(0.07, 1.4); this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.25, 0.5) / k; this.lv.push({ x: rnd(20, this.W - 70), y: this.pt - 10, vx: 0, vy: rnd(40, 70), r: rnd(0, 6), c: ["#ff9f1c", "#ff4d6d", "#ffd23f", "#c98a4b"][Math.floor(Math.random() * 4)] }); }
      for (i = this.lv.length - 1; i >= 0; i--) { var l = this.lv[i], d = l.x - this.sx; if (Math.abs(d) < 110 && l.y > this.gy - 160) { l.vx += Math.sign(d || 1) * 900 * dt * (1 - Math.abs(d) / 110); l.vy -= 80 * dt; } l.vx *= Math.pow(0.4, dt); l.x += l.vx * dt + Math.sin(l.r + this.t * 2) * 20 * dt; l.y += l.vy * dt; l.r += dt * 2; if (l.y > this.gy) { l.y = this.gy; l.vy = 0; } if (l.y < this.gy - 1) l.vy = Math.min(70, l.vy + 60 * dt);
        if (l.x < -20 || l.x > this.W - 40) { this.lv.splice(i, 1); if (!l.out) { this.good(1, clamp(l.x, 30, this.W - 90), l.y - 20, false); syn("whoosh", 0.12, 1.8); } continue; } if (l.y >= this.gy - 2) n++; }
      this.load = n; if (n >= 12) { smp("error", 0.5); this.hurt(); if (this.state !== "play") return; this.lv = []; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colorfall", W, H, 0, "#f7c98b"); c.fillStyle = "#6cc75f"; c.fillRect(0, this.gy, W, H); c.fillStyle = "#5ab84e"; for (var x = 0; x < W; x += 30) c.fillRect(x, this.gy, 15, H);
      for (i = 0; i < this.lv.length; i++) { var l = this.lv[i]; c.save(); c.translate(l.x, l.y - 4); c.rotate(l.r); c.fillStyle = l.c; c.beginPath(); c.ellipse(0, 0, 11, 6, 0, 0, TAU); c.fill(); c.strokeStyle = "rgba(0,0,0,0.2)"; c.lineWidth = 1; c.beginPath(); c.moveTo(-10, 0); c.lineTo(10, 0); c.stroke(); c.restore(); }
      c.fillStyle = "rgba(255,255,255,0.3)"; for (i = 0; i < 6; i++) { var yy = this.gy - 40 - ((now / 3 + i * 30) % 120); c.fillRect(this.sx - 50 + i * 18, yy, 3, 14); }
      art(c, "tn_a_hold", this.sx, this.gy - 46, 80); c.fillStyle = "#ff4d6d"; c.fillRect(this.sx - 14, this.gy - 54, 28, 22); c.fillStyle = "#3a3a46"; c.fillRect(this.sx - 4, this.gy - 34, 8, 30);
      var ld = (this.load || 0) / 12; c.fillStyle = "rgba(0,0,0,0.3)"; c.fillRect(20, this.pt + 20, W - 110, 10); c.fillStyle = ld > 0.6 ? "#ff4d6d" : "#3ddc84"; c.fillRect(20, this.pt + 20, (W - 110) * ld, 10);
      this.ghostDrag(this.gy + 60, now);
    }
  }), "garden", ["Arrastrá el soplador", "Echá las hojas afuera", "Perdés si se juntan muchas"]);

  /* G8. Hamaca: tocá cada vez que la hamaca llega arriba para darle impulso y agarrar las estrellas */
  RG("hamaca2", "Hamaca", "Tocá cada vez que la hamaca llega arriba de todo para darle impulso. Llegá alto y agarrá las estrellas.", "#3ddc84", G("Hamaca2", { jz: true, real: true, noRamp: true,
    init: function () { this.px = this.cx - 25; this.py = this.pt + 90; this.L = 230; this.a = 0.3; this.av = 0; this.amp = 0.3; this.stx = null; this.mk(); this.lastTap = 0; },
    mk: function () { var a = rnd(0.5, 1.1) * (Math.random() < 0.5 ? -1 : 1); this.stx = { a: a }; },
    act: function () { var top = Math.abs(this.av) < 0.6; if (top) { this.av += -Math.sign(this.a) * 1.1; syn("whoosh", 0.3, 1.2); } else { this.av *= 0.7; syn("thud", 0.15, 1.6); } },
    step: function (dt) {
      var g = 9.8 / (this.L / 70); this.av += -g * Math.sin(this.a) * dt; this.av *= Math.pow(0.88, dt); this.a += this.av * dt; this.a = clamp(this.a, -1.45, 1.45);
      var sx = this.px + Math.sin(this.a) * this.L, sy = this.py + Math.cos(this.a) * this.L, tx = this.px + Math.sin(this.stx.a) * this.L, ty = this.py + Math.cos(this.stx.a) * this.L;
      if (Math.hypot(sx - tx, sy - ty) < 34) { smp("star", 0.5, 1.2); this.good(Math.abs(this.stx.a) > 0.9 ? 2 : 1, tx, ty - 30, false); this.mk(); }
      this.tk = (this.tk || 0) + dt; if (this.tk > 7) { this.tk = 0; if (Math.abs(this.a) < 0.25 && Math.abs(this.av) < 0.5) { smp("error", 0.4); this.hurt(); } }
      if (Math.abs(this.av) > 0.5 && Math.floor(this.t * 2) !== Math.floor((this.t - dt) * 2)) syn("squeak", 0.04, 0.8);
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rbg(c, "pr_bg_colored_grass", W, H, 0, "#cfeaf7"); var gy = H - this.pb - 50; c.fillStyle = "#8fd36b"; c.fillRect(0, gy, W, H);
      c.fillStyle = "#c2185b"; c.fillRect(this.px - 130, this.py - 10, 260, 14); c.save(); c.translate(this.px - 120, this.py); c.rotate(0.25); c.fillRect(-5, 0, 10, gy - this.py + 10); c.restore(); c.save(); c.translate(this.px + 120, this.py); c.rotate(-0.25); c.fillRect(-5, 0, 10, gy - this.py + 10); c.restore();
      var tx = this.px + Math.sin(this.stx.a) * this.L, ty = this.py + Math.cos(this.stx.a) * this.L; art(c, "pr_star", tx, ty, 40, null, Math.sin(now / 200) * 0.3);
      var sx = this.px + Math.sin(this.a) * this.L, sy = this.py + Math.cos(this.a) * this.L; c.strokeStyle = "#5d6570"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.px - 14, this.py); c.lineTo(sx - 14, sy); c.moveTo(this.px + 14, this.py); c.lineTo(sx + 14, sy); c.stroke();
      c.save(); c.translate(sx, sy); c.rotate(-this.a); c.fillStyle = "#8a5a33"; c.fillRect(-22, 0, 44, 8); art(c, "tn_f_idle", 0, -26, 60); c.restore();
      if (Math.abs(this.av) < 0.5 && Math.abs(this.a) > 0.15) this.ghost(this.cx, H - this.pb - 20, now);
    }
  }), "garden", ["Tocá arriba de todo", "Hamacate más alto", "Perdés si te quedás quieta"]);

  /* G9. Demoledora: la bola se hamaca; tocá para soltarla y tirar el edificio */
  RG("demoledora2", "Demoledora", "La bola se hamaca: tocá para soltarla y tirar todo el edificio de bloques.", "#ff9f1c", G("Demoledora2", { jz: true, real: true, noRamp: true,
    init: function () { this.gy = this.H - this.pb - 70; this.lvl = 0; this.build(); },
    build: function () { var M = Matter; if (this.eng) M.Engine.clear(this.eng); this.eng = M.Engine.create(); M.Composite.add(this.eng.world, M.Bodies.rectangle(this.W / 2, this.gy + 20, this.W * 2, 40, { isStatic: true, friction: 0.8 })); this.bk = []; var cols = 2 + Math.min(2, Math.floor(this.lvl / 2)), rows = 4 + Math.min(4, this.lvl), bw = 40, bh = 30, x0 = this.W * 0.62 - cols * bw / 2;
      for (var r = 0; r < rows; r++) for (var q = 0; q < cols; q++) { var b = M.Bodies.rectangle(x0 + q * bw + bw / 2, this.gy - bh / 2 - r * bh, bw - 1, bh - 1, { friction: 0.7, density: 0.0015 }); b.k = (r + q) % 3 === 0 ? "ph_glass_beam" : (r % 2 ? "ph_stone_box" : "ph_wood_box"); b.x0 = b.position.x; b.y0 = b.position.y; this.bk.push(b); }
      M.Composite.add(this.eng.world, this.bk); this.ball = null; this.a = -0.9; this.av = 0; this.pv = { x: this.W * 0.3, y: this.pt + 60 }; this.L = this.gy - this.pt - 140; this.shots = 2; this.wait = 0; this.down = 0; },
    act: function () { if (this.ball || this.wait > 0 || this.shots <= 0) return; var M = Matter, x = this.pv.x + Math.sin(this.a) * this.L, y = this.pv.y + Math.cos(this.a) * this.L; this.ball = M.Bodies.circle(x, y, 26, { density: 0.02, frictionAir: 0.002 }); M.Body.setVelocity(this.ball, { x: Math.cos(this.a) * this.av * this.L / 60, y: -Math.sin(this.a) * this.av * this.L / 60 }); M.Composite.add(this.eng.world, this.ball); this.shots--; syn("whoosh", 0.5, 0.7); this.wait = 1.6; },
    step: function (dt) {
      var M = Matter, i, n = Math.max(1, Math.round(dt * 60)); for (var q = 0; q < n; q++) M.Engine.update(this.eng, 1000 / 60);
      if (!this.ball) { var g = 9.8 / (this.L / 80); this.av += -g * Math.sin(this.a) * dt; this.a += this.av * dt; var e = 0.5 * this.av * this.av - g * Math.cos(this.a), want = -g * Math.cos(1.0); if (e < want) this.av *= 1 + dt * 0.6; }
      for (i = 0; i < this.bk.length; i++) { var b = this.bk[i]; if (!b.down && Math.hypot(b.position.x - b.x0, b.position.y - b.y0) > 25) { b.down = 1; this.down++; this.add(1); syn(b.k === "ph_glass_beam" ? "ice" : "thud", 0.35, 1 + Math.random() * 0.3); if (b.k === "ph_glass_beam") smp("glass", 0.3); } }
      if (this.wait > 0) { this.wait -= dt; if (this.wait <= 0) { if (this.down >= this.bk.length * 0.8) { syn("cheer", 0.35); this.add(3); this.lvl++; this.build(); return; } if (this.ball) { M.Composite.remove(this.eng.world, this.ball); this.ball = null; } if (this.shots <= 0) { smp("error", 0.4); this.hurt(); if (this.state !== "play") return; this.build(); } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_empty", W, H, 0, "#cfeaf7"); rbg(c, "bge_hills", W, H, 0); c.fillStyle = "#c98a4b"; c.fillRect(0, this.gy, W, H);
      for (i = 0; i < this.bk.length; i++) { var b = this.bk[i]; c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle); art(c, b.k, 0, 0, 40, 30); c.restore(); }
      c.fillStyle = "#ffb703"; c.fillRect(this.pv.x - 120, this.pv.y - 12, 160, 12); c.fillRect(this.pv.x - 120, this.pv.y - 12, 12, this.gy - this.pv.y + 12);
      var bx, by; if (this.ball) { bx = this.ball.position.x; by = this.ball.position.y; } else { bx = this.pv.x + Math.sin(this.a) * this.L; by = this.pv.y + Math.cos(this.a) * this.L; c.strokeStyle = "#3a3a46"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.pv.x, this.pv.y); c.lineTo(bx, by); c.stroke(); }
      dot(c, bx, by, 26, "#3a3a46"); dot(c, bx - 8, by - 8, 7, "#7a838d");
      for (i = 0; i < this.shots; i++) dot(c, 30 + i * 26, this.gy + 30, 9, "#3a3a46");
      if (!this.ball && this.wait <= 0) this.ghost(this.cx, H - this.pb - 20, now);
    }
  }), "build", ["Tocá para soltar la bola", "Tirá el edificio", "Perdés si queda en pie"]);

  /* G10. Cometa: mantené para tirar del hilo y subir la cometa; soltá para que baje. Quedate en la franja verde */
  RG("cometa", "Cometa", "Mantené apretado para tirar del hilo y subir la cometa; soltá para que baje. El viento la mueve: quedate en la franja verde.", "#4dc3ff", G("Cometa", { jz: true, real: true, ctl: "hold",
    init: function () { this.ky = this.H * 0.45; this.vy = 0; this.band = this.H * 0.4; this.bh = 120; this.out = 0; this.tk = 0; this.lp = synLoop("wind"); this.gust = 0; },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.01); this.gust += dt; this.vy += ((this.holding ? -320 : 220) + Math.sin(this.gust * 1.3) * 160 * k + Math.sin(this.gust * 3.1) * 60) * dt; this.vy *= Math.pow(0.3, dt); this.ky += this.vy * dt; this.ky = clamp(this.ky, this.pt + 30, this.H - this.pb - 120); this.lp.set(0.06 + Math.abs(Math.sin(this.gust * 1.3)) * 0.05, 1);
      this.band = this.H * 0.42 + Math.sin(this.t * 0.4 * k) * this.H * 0.15; this.bh = Math.max(80, 130 - this.t * 0.6);
      if (Math.abs(this.ky - this.band) > this.bh / 2) { this.out += dt; if (this.out > 1 && this.invuln <= 0) { syn("whoosh", 0.4, 0.6); this.hurt(); if (this.state !== "play") return; this.out = 0; this.ky = this.band; } } else { this.out = 0; this.tk += dt; if (this.tk > 1.2) { this.tk = 0; this.add(1); smp("click", 0.15, 1.5); } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rbg(c, "pr_bg_colored_land", W, H, this.t * 10, "#cfeaf7"); c.fillStyle = "rgba(61,220,132,0.22)"; c.fillRect(0, this.band - this.bh / 2, W, this.bh); c.strokeStyle = "rgba(61,220,132,0.7)"; c.setLineDash([8, 8]); c.lineWidth = 2; c.strokeRect(-2, this.band - this.bh / 2, W + 4, this.bh); c.setLineDash([]);
      var gy = H - this.pb - 50; c.fillStyle = "#8fd36b"; c.fillRect(0, gy, W, H); var hx = W * 0.2, hy = gy - 40; art(c, "tn_m_hold", hx, gy - 36, 74);
      var kx = W * 0.62 + Math.sin(now / 700) * 20, ky = this.ky; c.strokeStyle = "rgba(255,255,255,0.8)"; c.lineWidth = 1.5; c.beginPath(); c.moveTo(hx + 10, hy - 20); c.quadraticCurveTo((hx + kx) / 2, Math.max(ky, hy) - 20, kx, ky + 30); c.stroke();
      c.save(); c.translate(kx, ky); c.rotate(Math.sin(now / 300) * 0.15 + this.vy * 0.001); c.fillStyle = "#ff4d6d"; c.beginPath(); c.moveTo(0, -36); c.lineTo(26, 0); c.lineTo(0, 36); c.lineTo(-26, 0); c.fill(); c.fillStyle = "#ffd23f"; c.beginPath(); c.moveTo(0, -36); c.lineTo(26, 0); c.lineTo(0, 0); c.fill(); c.beginPath(); c.moveTo(0, 36); c.lineTo(-26, 0); c.lineTo(0, 0); c.fill(); c.strokeStyle = "#5d4630"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -36); c.lineTo(0, 36); c.moveTo(-26, 0); c.lineTo(26, 0); c.stroke();
      for (var t = 0; t < 4; t++) { c.fillStyle = t % 2 ? "#4dc3ff" : "#ff4d6d"; c.fillRect(-4 + Math.sin(now / 150 + t) * 6, 40 + t * 14, 8, 8); } c.restore();
      this.ghostHold(this.cx, H - this.pb - 20, now);
    }
  }), "sky", ["Mantené para subir", "Quedate en lo verde", "Perdés si te salís mucho"]);
