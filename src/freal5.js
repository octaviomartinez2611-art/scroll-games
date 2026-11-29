  /* ---------- juegos con dibujos reales, tanda 5 (Kenney) ---------- */

  /* Latas y Bolos: mismos juegos con física, con dibujos reales */
  Smash.prototype.real = true;
  var smDraw0 = Smash.prototype.draw;
  Smash.prototype.draw = function (now) {
    var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "sg_bg_wood", 0, 0, W, H, 128);
    var im = ART.sg_curtain_top; if (okImg(im)) { var cw = 120, ch = cw * im.naturalHeight / im.naturalWidth; for (var x = 0; x < W; x += cw) c.drawImage(im, x, this.pt - 10, cw + 1, ch); }
    art(c, "sg_curtain", 22, H * 0.42, 50, H * 0.9); c.save(); c.translate(W - 22, H * 0.42); c.scale(-1, 1); art(c, "sg_curtain", 0, 0, 50, H * 0.9); c.restore();
    brick(c, "ph_wood_plank", this.shX, this.shY + 9, this.shW + 20, 22); art(c, "ph_wood_post", this.shX - this.shW / 2 + 20, this.shY + 18 + 110, 22, 220); art(c, "ph_wood_post", this.shX + this.shW / 2 - 20, this.shY + 18 + 110, 22, 220);
    var CK = ["fd_sodaCan", "fd_can", "fd_canSmall"];
    for (i = 0; i < this.cans.length; i++) { var b = this.cans[i]; c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle); art(c, CK[i % 3], 0, 0, 34, 46); c.restore(); }
    if (this.ball) { var p = this.ball.position; soccerBall(c, p.x, p.y, 15, this.ball.angle); }
    for (i = 0; i < this.balls; i++) soccerBall(c, this.cx - (this.balls - 1) * 17 + i * 34, this.H - this.pb - 60, 13, 0);
    if (!this.acts && this.balls > 0 && this.state === "play") this.ghost(this.shX, this.shY - 60, now);
  };
  /* 23. Garra: la garra va y viene; tocá para bajarla y agarrar un peluche */
  var PEL = ["bear", "panda", "pig", "rabbit", "monkey", "penguin", "frog", "chick", "dog", "cow", "owl", "hippo"];
  var Garra = G("Garra", { jz: true, real: true,
    init: function () { this.bx0 = 24; this.bx1 = this.W - 84; this.floor = this.H - this.pb - 120; this.top = this.pt + 70; this.cx2 = this.bx0 + 60; this.dir = 1; this.cy2 = this.top; this.st4 = "move"; this.held = null; this.fill(); },
    fill: function () { this.pl = []; var n = 9; for (var i = 0; i < n; i++) this.pl.push({ x: this.bx0 + 90 + (i % 5) * ((this.bx1 - this.bx0 - 110) / 4) + rnd(-10, 10), y: this.floor - 30 - Math.floor(i / 5) * 46 + rnd(-6, 6), k: PEL[Math.floor(Math.random() * PEL.length)], a: rnd(-0.4, 0.4) }); },
    act: function () { if (this.st4 !== "move") return; this.st4 = "down"; smp("click", 0.3, 0.8); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012), i;
      if (this.st4 === "move") { this.cx2 += this.dir * 130 * k * dt; if (this.cx2 > this.bx1 - 30) this.dir = -1; if (this.cx2 < this.bx0 + 70) this.dir = 1; }
      else if (this.st4 === "down") { this.cy2 += 420 * dt; var hit = null; for (i = 0; i < this.pl.length; i++) { var p = this.pl[i]; if (Math.abs(p.x - this.cx2) < 32 && this.cy2 + 40 > p.y - 20) { hit = i; break; } }
        if (hit !== null) { this.held = this.pl.splice(hit, 1)[0]; this.st4 = "up"; smp("soft", 0.5, 1.2); } else if (this.cy2 > this.floor - 20) { this.st4 = "up"; } }
      else if (this.st4 === "up") { this.cy2 -= 360 * dt; if (this.cy2 <= this.top) { this.cy2 = this.top; if (this.held) { this.st4 = "home"; } else { smp("error", 0.4); this.st4 = "move"; this.hurt(); if (this.state !== "play") return; } } }
      else if (this.st4 === "home") { this.cx2 -= 420 * dt; if (this.cx2 <= this.bx0 + 40) { this.cx2 = this.bx0 + 40; smp("confirm", 0.45); this.good(1, this.cx2, this.top + 60, false); this.burst(this.cx2, this.floor, "#ffd23f", 10); this.held = null; this.st4 = "move"; this.dir = 1; if (this.pl.length < 4) { this.fill(); this.add(2); } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; SC(c, W, H, now / 1000, "neon", { gy: H * 0.55 }); c.fillStyle = "#e0307a"; c.fillRect(this.bx0 - 14, this.top - 40, this.bx1 - this.bx0 + 28, this.floor - this.top + 100);
      c.fillStyle = "#ffe6f0"; c.fillRect(this.bx0, this.top - 26, this.bx1 - this.bx0, this.floor - this.top + 56);
      c.fillStyle = "#ffd23f"; for (i = 0; i < 12; i++) { c.beginPath(); c.arc(this.bx0 + i * (this.bx1 - this.bx0) / 11, this.top - 33, 5, 0, TAU); c.fill(); }
      c.fillStyle = "#4a2040"; c.fillRect(this.bx0, this.floor + 30, 70, 30); c.fillStyle = "#2b1026"; c.fillRect(this.bx0 + 6, this.floor + 30, 58, 22);
      for (i = 0; i < this.pl.length; i++) { var p = this.pl[i]; art(c, "an_" + p.k, p.x, p.y, 60, null, p.a); }
      c.fillStyle = "#9aa3ad"; c.fillRect(this.bx0, this.top - 6, this.bx1 - this.bx0, 8); c.fillStyle = "#7a838d"; c.fillRect(this.cx2 - 3, this.top, 6, this.cy2 - this.top + 6);
      var open = this.st4 === "down" ? 1 : (this.held ? 0.2 : 0.6), y = this.cy2 + 6;
      c.fillStyle = "#5d6570"; c.fillRect(this.cx2 - 14, y, 28, 12);
      for (var s = -1; s <= 1; s += 2) { c.save(); c.translate(this.cx2 + s * 10, y + 10); c.rotate(-s * open * 0.5); c.fillStyle = "#9aa3ad"; c.fillRect(-3, 0, 6, 30); c.translate(0, 30); c.rotate(s * 0.9); c.fillRect(-3, -2, 6, 16); c.restore(); }
      if (this.held) art(c, "an_" + this.held.k, this.cx2, y + 52, 58);
      c.fillStyle = "rgba(255,255,255,0.18)"; c.beginPath(); c.moveTo(this.bx0 + 20, this.top - 26); c.lineTo(this.bx0 + 60, this.top - 26); c.lineTo(this.bx0 + 10, this.floor + 30); c.lineTo(this.bx0, this.floor + 30); c.fill();
      if (this.st4 === "move") this.ghost(this.cx2, this.top + 90, now);
    }
  });
  regD("garra", "Garra", "La garra va y viene: tocá para bajarla justo arriba de un peluche.", "#ff5fd2", Garra, "arcade");

  /* 24. Caramelo: el caramelo se hamaca; tocá para cortar la soga y que caiga en la boca del hipopótamo */
  var Caramelo = G("Caramelo", { jz: true, real: true,
    init: function () { this.px = this.cx - 25; this.py = this.pt + 70; this.len = 150; this.newOne(); this.hx = this.cx; this.hd = 1; },
    newOne: function () { this.a = rnd(-1, 1); this.av = 0; this.free = null; this.amp = 1.0; },
    act: function () { if (this.free) return; var a = this.a, x = this.px + Math.sin(a) * this.len, y = this.py + Math.cos(a) * this.len; this.free = { x: x, y: y, vx: Math.cos(a) * this.av * this.len, vy: -Math.sin(a) * this.av * this.len, r: 0 }; smp("swish", 0.35, 1.5); },
    step: function (dt) {
      var k = 1 + Math.min(1, this.t * 0.012); this.hx += this.hd * 90 * k * dt; if (this.hx > this.W - 100) this.hd = -1; if (this.hx < 50) this.hd = 1;
      if (!this.free) { var g = 9.8 / (this.len / 60); this.av += -g * Math.sin(this.a) * dt; this.a += this.av * dt; var e = 0.5 * this.av * this.av - g * Math.cos(this.a), want = -g * Math.cos(1.1); if (e < want) this.av *= 1 + dt * 0.8; return; }
      var f = this.free; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt * 6; var my = this.H - this.pb - 110;
      if (f.y > my - 10 && f.y < my + 30 && Math.abs(f.x - this.hx) < 48) { smp("pop", 0.6, 0.8); smp("confirm", 0.35); this.good(1, this.hx, my - 60, Math.abs(f.x - this.hx) < 14); this.burst(this.hx, my, "#ff5fd2", 10); this.eat = 0.4; this.newOne(); return; }
      if (f.y > this.H + 40) { smp("error", 0.4); this.hurt(); if (this.state !== "play") return; this.newOne(); }
      if (this.eat > 0) this.eat -= dt;
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rbg(c, "pr_bg_colored_shroom", W, H, 0, "#d9c2f0"); var gy = this.H - this.pb - 70; c.fillStyle = "#8fd36b"; c.fillRect(0, gy, W, H); for (var x = 0; x < W + 64; x += 64) art(c, "pr_grass", x + 32, gy + 30, 65);
      brick(c, "ph_wood_plank", this.px, this.py - 14, 90, 22); dot(c, this.px, this.py, 7, "#5d6570");
      var cx = this.free ? this.free.x : this.px + Math.sin(this.a) * this.len, cy = this.free ? this.free.y : this.py + Math.cos(this.a) * this.len;
      if (!this.free) { c.strokeStyle = "#c98a4b"; c.lineWidth = 4; c.beginPath(); c.moveTo(this.px, this.py); c.lineTo(cx, cy); c.stroke(); }
      art(c, "fd_lollypop", cx, cy + 20, 50, null, this.free ? this.free.r : -this.a);
      var my = this.H - this.pb - 110, open = this.free && this.free.vy > 0 ? 1 : 0; c.save(); c.translate(this.hx, my + 20); c.scale(1, open ? 1.08 : 1); art(c, "an_hippo", 0, 0, 92); c.restore();
      this.ghost(cx + 30, cy + 60, now);
    }
  });
  regD("caramelo", "Caramelo", "El caramelo se hamaca: tocá para cortar la soga y que caiga en la boca del hipopótamo.", "#ff5fd2", Caramelo, "garden");

  /* 25. Hachero: tocá izquierda o derecha para hachar el tronco; que no te pegue una rama */
  var Hachero = G("Hachero", { jz: true, real: true,
    init: function () { this.side = -1; this.seg = []; for (var i = 0; i < 10; i++) this.seg.push(i < 3 ? 0 : this.br()); this.sw = 0; this.fl = []; this.tx3 = this.cx - 25; this.bh = 56; },
    br: function () { var last = this.seg && this.seg.length ? this.seg[this.seg.length - 1] : 0; if (last) return Math.random() < 0.5 ? 0 : last; return Math.random() < 0.55 ? (Math.random() < 0.5 ? -1 : 1) : 0; },
    act: function (x) { this.side = x < this.tx3 ? -1 : 1; if (this.seg[0] === this.side) { smp("punch", 0.6); this.hurt(); if (this.state !== "play") return; }
      var cut = this.seg.shift(); this.fl.push({ x: this.tx3, y: this.H - this.pb - 100, vx: -this.side * 420, vy: -200, r: 0, b: cut }); this.seg.push(this.br()); this.sw = 0.12; smp("wood", 0.55, 0.9 + Math.random() * 0.25);
      if (this.seg[0] === this.side) { smp("punch", 0.6); this.hurt(); if (this.state !== "play") return; } else this.good(1, this.tx3 + this.side * 60, this.H - this.pb - 170, false); },
    step: function (dt) { if (this.sw > 0) this.sw -= dt; for (var i = this.fl.length - 1; i >= 0; i--) { var f = this.fl[i]; f.vy += 1400 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.r += dt * 8 * Math.sign(f.vx); if (f.y > this.H + 80) this.fl.splice(i, 1); } },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, bh = this.bh, base = H - this.pb - 100; rbg(c, "pr_bg_colored_land", W, H, 0, "#cfeaf7");
      var gy = base + bh / 2; c.fillStyle = "#8fd36b"; c.fillRect(0, gy, W, H); for (var x = 0; x < W + 64; x += 64) art(c, "pr_grass", x + 32, gy + 30, 65);
      for (i = 0; i < this.seg.length; i++) { var y = base - i * bh; if (y < -bh) break; art(c, "ph_wood_box", this.tx3, y, 74, bh + 1); if (this.seg[i]) { c.save(); c.translate(this.tx3 + this.seg[i] * 80, y); brick(c, "ph_wood_plank", 0, 0, 96, 24); art(c, "jp_grass1" in ART ? "jp_grass1" : "pr_bush", this.seg[i] * 40, -14, 40); c.restore(); } }
      for (i = 0; i < this.fl.length; i++) { var f = this.fl[i]; c.save(); c.translate(f.x, f.y); c.rotate(f.r); art(c, "ph_wood_box", 0, 0, 74, bh); c.restore(); }
      var px = this.tx3 + this.side * 78; c.save(); c.translate(px, base + 4); c.scale(-this.side, 1); c.globalAlpha = this.fadeA(); art(c, this.sw > 0 ? "pr_alien_jump" : "pr_alien_stand", 0, 0, 62);
      c.translate(-26, -6); c.rotate(this.sw > 0 ? -0.2 : -1.1); c.fillStyle = "#8a5a33"; c.fillRect(-3, -40, 6, 44); c.fillStyle = "#aab3bf"; c.beginPath(); c.moveTo(-3, -40); c.lineTo(-18, -46); c.lineTo(-18, -26); c.lineTo(-3, -30); c.fill(); c.restore(); c.globalAlpha = 1;
      this.ghost(this.tx3 + (this.seg[0] === -1 ? 90 : -90), base + 60, now);
    }
  });
  regD("hachero", "Hachero", "Tocá a la izquierda o a la derecha del tronco para hacharlo. Que no te pegue una rama.", "#3ddc84", Hachero, "forest");

  /* 26. Carriles: tocá a la izquierda o a la derecha para cambiar de carril; esquivá conos y barriles */
  var OBS = ["rc_cone_straight", "rc_barrel_red", "rc_oil", "rc_tires_red", "rc_rock2"];
  var Carriles = G("Carriles", { jz: true, real: true,
    init: function () { this.rw = Math.min(this.W - 70, 300); this.rx = (this.W - 60 - this.rw) / 2 + 4; this.ln = 1; this.x = this.lx(1); this.y = this.H - this.pb - 110; this.ob = []; this.off = 0; this.sp = 0.6; },
    lx: function (l) { return this.rx + this.rw * (l + 0.5) / 3; },
    act: function (x) { var d = x < this.x ? -1 : 1; this.ln = clamp(this.ln + d, 0, 2); smp("swish", 0.2, 1.4); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.013), v = 380 * k, i; this.off += v * dt; this.x += (this.lx(this.ln) - this.x) * Math.min(1, dt * 14); this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.45, 0.8) / k; var l = Math.floor(Math.random() * 3); this.ob.push({ l: l, y: this.pt - 40, k: OBS[Math.floor(Math.random() * OBS.length)] }); if (Math.random() < 0.35) this.ob.push({ l: (l + 1 + Math.floor(Math.random() * 2)) % 3, y: this.pt - 40, star: 1 }); }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i]; o.y += v * dt; var ox = this.lx(o.l);
        if (!o.hit && Math.abs(ox - this.x) < 36 && Math.abs(o.y - this.y) < 44) { if (o.star) { this.ob.splice(i, 1); smp("select", 0.4, 1.2); this.good(1, ox, o.y - 30, false); continue; } if (this.invuln <= 0) { o.hit = 1; smp("metal", 0.6); this.burst(this.x, this.y - 20, "#ff9f1c", 12); this.hurt(); if (this.state !== "play") return; } }
        if (!o.ok && !o.star && o.y > this.y + 50) { o.ok = 1; if (!o.hit) this.add(1); } if (o.y > this.H + 60) this.ob.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, o = this.off; rtile(c, "rc_grass", 0, 0, W, H, 128, o);
      var im = ART.rc_road; if (okImg(im)) { var t = 128, sw = im.naturalWidth, sh = im.naturalHeight, oy = o % t;
        for (var y = -t + oy; y < H; y += t) { c.drawImage(im, 0, 0, sw * 0.35, sh, this.rx, y, t * 0.35, t + 0.5); for (var x = this.rx + t * 0.35; x < this.rx + this.rw - t * 0.35; x += t * 0.3) c.drawImage(im, sw * 0.35, 0, sw * 0.3, sh, x, y, Math.min(t * 0.3, this.rx + this.rw - t * 0.35 - x) + 0.5, t + 0.5); c.drawImage(im, sw * 0.65, 0, sw * 0.35, sh, this.rx + this.rw - t * 0.35, y, t * 0.35, t + 0.5); } }
      for (var s = 0; s < 2; s++) for (var y3 = -200 + ((o + s * 170) % 340); y3 < H + 100; y3 += 340) art(c, "rc_tree_large", s ? this.rx + this.rw + 30 : this.rx - 26, y3, 60);
      for (i = 0; i < this.ob.length; i++) { var q = this.ob[i]; if (q.star) art(c, "pr_star", this.lx(q.l), q.y, 44, null, Math.sin(now / 200) * 0.2); else art(c, q.k, this.lx(q.l), q.y, 50); }
      c.globalAlpha = this.fadeA(); art(c, "rc_car_green_1", this.x, this.y, 58, null, (this.lx(this.ln) - this.x) * 0.006); c.globalAlpha = 1;
      this.ghost(this.x + 90, this.y + 30, now);
    }
  });
  regD("carriles", "Carriles", "Tocá a la izquierda o a la derecha del auto para cambiar de carril. Esquivá conos y barriles.", "#3ddc84", Carriles, "road");

  /* 27. Ping pong: arrastrá tu paleta y devolvé la pelota */
  var PingPong = G("PingPong", { jz: true, real: true, ctl: "drag",
    init: function () { this.tx0 = 16; this.tw = this.W - 92; this.tt = this.pt + 40; this.tb = this.H - this.pb - 40; this.px = this.cx - 20; this.cpx = this.px; this.pw = 110; this.serve(1); },
    serve: function (d) { this.bx = this.tx0 + this.tw / 2; this.by = (this.tt + this.tb) / 2; var a = rnd(-0.5, 0.5); this.sp = 380; this.vx = Math.sin(a) * this.sp; this.vy = Math.cos(a) * this.sp * d; this.wait = 0.6; },
    drag: function (x) { this.px = clamp(x, this.tx0 + this.pw / 2, this.tx0 + this.tw - this.pw / 2); },
    step: function (dt) {
      if (this.wait > 0) { this.wait -= dt; return; }
      var cs = 260 + Math.min(220, this.t * 4), tgt = this.vy < 0 ? this.bx : this.tx0 + this.tw / 2; this.cpx += clamp(tgt - this.cpx, -cs * dt, cs * dt);
      this.bx += this.vx * dt; this.by += this.vy * dt;
      if (this.bx < this.tx0 + 10) { this.bx = this.tx0 + 10; this.vx = Math.abs(this.vx); } if (this.bx > this.tx0 + this.tw - 10) { this.bx = this.tx0 + this.tw - 10; this.vx = -Math.abs(this.vx); }
      var my = this.tb - 30, cy = this.tt + 30;
      if (this.vy > 0 && this.by > my - 12 && this.by < my + 10 && Math.abs(this.bx - this.px) < this.pw / 2 + 12) { var off = clamp((this.bx - this.px) / (this.pw / 2), -1, 1); this.sp = Math.min(760, this.sp + 18); this.vx = off * this.sp * 0.75; this.vy = -Math.sqrt(Math.max(1, this.sp * this.sp - this.vx * this.vx)); smp("plate", 0.45, 1.3); this.good(1, this.bx, my - 30, Math.abs(off) < 0.15); }
      if (this.vy < 0 && this.by < cy + 12 && this.by > cy - 10 && Math.abs(this.bx - this.cpx) < this.pw / 2 + 8) { this.vx += rnd(-120, 120); this.vy = Math.sqrt(Math.max(1, this.sp * this.sp - this.vx * this.vx)); smp("plate", 0.35, 1.1); }
      if (this.by < this.tt - 10) { smp("confirm", 0.4); this.add(2); this.serve(1); }
      if (this.by > this.tb + 10) { smp("error", 0.4); this.hurt(); if (this.state !== "play") return; this.serve(-1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H; rtile(c, "sg_bg_wood", 0, 0, W, H, 128);
      c.fillStyle = "#1f7a4d"; c.fillRect(this.tx0, this.tt, this.tw, this.tb - this.tt); c.strokeStyle = "#ffffff"; c.lineWidth = 4; c.strokeRect(this.tx0 + 2, this.tt + 2, this.tw - 4, this.tb - this.tt - 4);
      c.beginPath(); c.moveTo(this.tx0 + this.tw / 2, this.tt); c.lineTo(this.tx0 + this.tw / 2, this.tb); c.lineWidth = 2; c.stroke();
      c.fillStyle = "#e8e8e8"; c.fillRect(this.tx0 - 6, (this.tt + this.tb) / 2 - 3, this.tw + 12, 6); c.fillStyle = "rgba(255,255,255,0.4)"; for (var x = this.tx0; x < this.tx0 + this.tw; x += 8) c.fillRect(x, (this.tt + this.tb) / 2 - 10, 2, 7);
      art(c, "pz_paddle_09", this.cpx, this.tt + 30, this.pw, 24); art(c, "pz_paddle_01", this.px, this.tb - 30, this.pw, 24);
      c.fillStyle = "rgba(0,0,0,0.2)"; c.beginPath(); c.arc(this.bx + 5, this.by + 7, 10, 0, TAU); c.fill(); dot(c, this.bx, this.by, 11, "#ffffff"); dot(c, this.bx - 3, this.by - 3, 4, "#ffe9c9");
      this.ghostDrag(this.tb + 10, now);
    }
  });
  regD("pingpong", "Ping pong", "Arrastrá tu paleta de costado y devolvé la pelota. Si se le escapa a la otra, sumás doble.", "#3ddc84", PingPong, "table");

  /* 28. Arquero: arrastrá los guantes y atajá los tiros */
  var Arquero = G("Arquero", { jz: true, real: true, ctl: "drag",
    init: function () { this.gx = 22; this.gw = this.W - 104; this.gt = this.pt + 120; this.gb = this.H - this.pb - 170; this.kx = this.gx + this.gw / 2; this.tk = this.kx; this.shot = null; this.wait = 0.8; this.fx = []; },
    drag: function (x) { this.tk = clamp(x, this.gx + 30, this.gx + this.gw - 30); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.014), i; this.kx += clamp(this.tk - this.kx, -1300 * dt, 1300 * dt);
      if (!this.shot) { this.wait -= dt; if (this.wait <= 0) { this.shot = { t: 0, T: rnd(0.9, 1.25) / k, x0: this.gx + this.gw / 2 + rnd(-30, 30), tx: rnd(this.gx + 30, this.gx + this.gw - 30), ty: rnd(this.gt + 50, this.gb - 30), cur: rnd(-80, 80) }; smp("punch", 0.35, 0.8); } return; }
      var s = this.shot; s.t += dt; var p = Math.min(1, s.t / s.T);
      if (p >= 1) { if (Math.abs(s.tx - this.kx) < 66) { smp("soft", 0.7, 0.9); this.good(1, s.tx, s.ty - 60, Math.abs(s.tx - this.kx) < 18); this.burst(s.tx, s.ty, "#ffffff", 12); this.fx.push({ x: s.tx, y: s.ty, vx: (s.tx - this.kx) * 6 + rnd(-200, 200), vy: -300, t: 0 }); } else { smp("bong", 0.4, 0.7); this.burst(s.tx, s.ty, "#ff4d6d", 12); this.hurt(); } this.shot = null; this.wait = rnd(0.4, 0.8) / k; }
      for (i = this.fx.length - 1; i >= 0; i--) { var f = this.fx[i]; f.t += dt; f.vy += 900 * dt; f.x += f.vx * dt; f.y += f.vy * dt; if (f.t > 1) this.fx.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "pr_bg_colored_grass", W, H, 0, "#cfeaf7");
      c.fillStyle = "#4cbf5a"; c.fillRect(0, this.gb, W, H); c.fillStyle = "#3fae4d"; for (var y = this.gb; y < H; y += 44) c.fillRect(0, y, W, 22);
      c.strokeStyle = "rgba(255,255,255,0.55)"; c.lineWidth = 1.5; for (var x = this.gx; x <= this.gx + this.gw; x += 18) { c.beginPath(); c.moveTo(x, this.gt); c.lineTo(x, this.gb); c.stroke(); } for (var y2 = this.gt; y2 <= this.gb; y2 += 18) { c.beginPath(); c.moveTo(this.gx, y2); c.lineTo(this.gx + this.gw, y2); c.stroke(); }
      c.fillStyle = "#ffffff"; c.fillRect(this.gx - 8, this.gt - 8, this.gw + 16, 10); c.fillRect(this.gx - 8, this.gt - 8, 10, this.gb - this.gt + 8); c.fillRect(this.gx + this.gw - 2, this.gt - 8, 10, this.gb - this.gt + 8);
      c.fillStyle = "#ffffff"; c.fillRect(0, this.gb, W, 4);
      var ky = this.gb - 70; c.globalAlpha = this.fadeA(); art(c, "pr_alien_front" in ART ? "pr_alien_front" : "pr_alien_stand", this.kx, ky, 86); glove(c, this.kx - 44, ky - 30, -1); glove(c, this.kx + 44, ky - 30, 1); c.globalAlpha = 1;
      for (i = 0; i < this.fx.length; i++) soccerBall(c, this.fx[i].x, this.fx[i].y, 22, this.fx[i].t * 8);
      if (this.shot) { var s = this.shot, p = Math.min(1, s.t / s.T), e = p * p; var bx = s.x0 + (s.tx - s.x0) * e + Math.sin(p * Math.PI) * s.cur, by = (H - this.pb - 40) + (s.ty - (H - this.pb - 40)) * e - Math.sin(p * Math.PI) * 80; soccerBall(c, bx, by, 10 + 22 * e, p * 10); }
      this.ghostDrag(this.gb + 60, now);
    }
  });
  function glove(c, x, y, s) { c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(x, y, 17, 0, TAU); c.fill(); c.fillStyle = "#ff9f1c"; c.fillRect(x - 12, y + 10, 24, 12); c.fillStyle = "#fff3c4"; c.beginPath(); c.arc(x - 5 * s, y - 5, 5, 0, TAU); c.fill(); }
  regD("arquero", "Arquero", "Arrastrá al arquero de costado y atajá todos los tiros.", "#3ddc84", Arquero, "court");

  /* 29. Largada: esperá el verde y tocá lo más rápido que puedas */
  var Largada = G("Largada", { jz: true, real: true, noRamp: true,
    init: function () { this.reset3(); this.carY = 0; },
    reset3: function () { this.ph = "wait"; this.lit = 0; this.tm = 0; this.go = rnd(1.6, 3.2); this.carY = 0; this.rt = 0; },
    act: function () { if (this.ph === "wait") { smp("error", 0.5); this.ph = "bad"; this.tm = 0; this.hurt(); return; } if (this.ph === "go") { this.rt = this.tm; this.ph = "run"; this.tm = 0; smp("swish", 0.5, 0.8); var pts = this.rt < 0.3 ? 3 : (this.rt < 0.45 ? 2 : 1); this.good(pts, this.W * 0.4, this.H * 0.5, pts === 3); } },
    step: function (dt) {
      this.tm += dt;
      if (this.ph === "wait") { var n = Math.min(5, Math.floor(this.tm / (this.go / 5)) + 1); if (n > this.lit) { this.lit = n; smp("click", 0.35, 0.8); } if (this.tm >= this.go) { this.ph = "go"; this.tm = 0; smp("bell", 0.5, 1.3); } }
      else if (this.ph === "go") { if (this.tm > 0.9) { smp("error", 0.5); this.ph = "bad"; this.tm = 0; this.hurt(); } }
      else if (this.ph === "run") { this.carY += (300 + this.tm * 1400) * dt; if (this.tm > 1.1) this.reset3(); }
      else if (this.ph === "bad") { if (this.tm > 0.9) this.reset3(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "rc_grass", 0, 0, W, H, 128);
      var rx = W * 0.14, rw = W * 0.56, im = ART.rc_road; if (okImg(im)) { var t = 128, sw = im.naturalWidth, sh = im.naturalHeight, oy = this.carY % t;
        for (var y = -t + oy; y < H; y += t) { c.drawImage(im, 0, 0, sw * 0.35, sh, rx, y, t * 0.35, t + 0.5); for (var x = rx + t * 0.35; x < rx + rw - t * 0.35; x += t * 0.3) c.drawImage(im, sw * 0.35, 0, sw * 0.3, sh, x, y, Math.min(t * 0.3, rx + rw - t * 0.35 - x) + 0.5, t + 0.5); c.drawImage(im, sw * 0.65, 0, sw * 0.35, sh, rx + rw - t * 0.35, y, t * 0.35, t + 0.5); } }
      var ly = this.pt + 100, gw = rw - 30; c.fillStyle = "#2b2d33"; c.fillRect(rx + 15, ly - 30, gw, 60); c.fillStyle = "#5d6570"; c.fillRect(rx + 25, ly + 30, 8, H); c.fillRect(rx + gw + 5, ly + 30, 8, H);
      for (i = 0; i < 5; i++) { var on = this.ph === "go" || this.ph === "run" ? "#3ddc84" : (this.ph === "bad" ? "#ff4d6d" : (i < this.lit ? "#ff4d6d" : "#4a2626")); dot(c, rx + 15 + gw * (i + 0.5) / 5, ly, 16, on); }
      var sy = H - this.pb - 150; for (i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#222" : "#fff"; c.fillRect(rx + 20 + i * (rw - 40) / 8, sy + 40, (rw - 40) / 8 + 1, 10); }
      art(c, "rc_car_red_1", rx + rw / 2, sy - this.carY * 0.4, 66, null, this.ph === "bad" ? 0.2 : 0);
      for (i = 0; i < 3; i++) art(c, "rc_tires_red", rx + rw + 26, sy - 60 + i * 34, 34);
      if (this.ph === "run" && this.rt) { c.fillStyle = "#ffd23f"; for (i = 0; i < 3; i++) { var w2 = this.rt < 0.3 ? 3 : (this.rt < 0.45 ? 2 : 1); if (i < w2) art(c, "pr_star", rx + rw / 2 - 40 + i * 40, this.H * 0.45, 38); } }
    }
  });
  regD("semaforo", "Semáforo", "Esperá que se pongan verdes las luces y tocá lo más rápido que puedas. Si tocás antes, perdés.", "#ff4d6d", Largada, "road");
