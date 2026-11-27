  /* ---------- juegos con dibujos reales (Kenney) ---------- */

  /* Avioncito: tocá para subir, pasá entre las rocas y agarrá estrellas */
  var Avioncito = G("Avioncito", { jz: true, real: true,
    init: function () { this.x = this.W * 0.28; this.y = this.cy - 40; this.vy = 0; this.off = 0; this.ob = []; this.st = []; this.pf = []; this.gen = this.W + 40; this.gh = 64; },
    act: function () { this.vy = -390; smp("flap", 0.35, 1 + Math.random() * 0.1); this.pf.push({ x: this.x - 26, y: this.y + 6, t: 0 }); },
    step: function (dt) {
      var v = 165 * (1 + Math.min(0.5, this.t * 0.005)), i; this.off += v * dt; this.vy = Math.min(560, this.vy + 1250 * dt); this.y += this.vy * dt;
      for (i = this.pf.length - 1; i >= 0; i--) { var p = this.pf[i]; p.t += dt; p.x -= v * dt; if (p.t > 0.5) this.pf.splice(i, 1); }
      var floor = this.H - this.gh, gap = Math.max(165, 230 - this.score * 2.5);
      while (this.gen - this.off < this.W + 120) { var gy = rnd(this.pt + 60 + gap / 2, floor - 40 - gap / 2); this.ob.push({ wx: this.gen, gy: gy, gap: gap }); this.st.push({ wx: this.gen, y: gy }); this.st.push({ wx: this.gen + 130, y: clamp(gy + rnd(-90, 90), this.pt + 60, floor - 60) }); this.gen += rnd(250, 300); }
      var hit = false, r = 20;
      if (this.y > floor - r) { this.y = floor - r; this.vy = -330; hit = true; }
      if (this.y < 10) { this.y = 10; this.vy = 0; }
      for (i = this.ob.length - 1; i >= 0; i--) { var o = this.ob[i], sx = o.wx - this.off; if (sx < -120) { this.ob.splice(i, 1); continue; }
        var hw = 54, dx = Math.abs(this.x - sx); if (dx < hw + r) { var k = Math.max(0, (dx - r * 0.6) / hw), topTip = o.gy - o.gap / 2, botTip = o.gy + o.gap / 2;
          var topEdge = topTip - k * (topTip), botEdge = botTip + k * (floor - botTip); if (this.y - r * 0.8 < topEdge || this.y + r * 0.8 > botEdge) hit = true; }
        if (!o.ok && sx < this.x - hw) { o.ok = 1; this.add(1); } }
      for (i = this.st.length - 1; i >= 0; i--) { var s = this.st[i], x2 = s.wx - this.off; if (x2 < -40) { this.st.splice(i, 1); continue; } if (Math.hypot(x2 - this.x, s.y - this.y) < 34) { this.st.splice(i, 1); smp("star", 0.45, 1 + (this.combo % 5) * 0.06); this.good(1, x2, s.y, false); } }
      if (hit && this.invuln <= 0) { smp("hurt", 0.5); this.hurt(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, bg = ART.tp_bg;
      if (okImg(bg)) { var s = H / 480, bw = 800 * s, o = (this.off * 0.25) % bw; for (var x = -o; x < W; x += bw) c.drawImage(bg, x, 0, bw + 1, H); } else { c.fillStyle = "#cfe9f7"; c.fillRect(0, 0, W, H); }
      var floor = H - this.gh;
      for (i = 0; i < this.ob.length; i++) { var o2 = this.ob[i], sx = o2.wx - this.off, topTip = o2.gy - o2.gap / 2, botTip = o2.gy + o2.gap / 2;
        if (okImg(ART.tp_rockdown)) c.drawImage(ART.tp_rockdown, sx - 54, -20, 108, topTip + 20);
        if (okImg(ART.tp_rock)) c.drawImage(ART.tp_rock, sx - 54, botTip, 108, floor - botTip + 20); }
      for (i = 0; i < this.st.length; i++) { var st = this.st[i]; art(c, "tp_star", st.wx - this.off, st.y + Math.sin(now / 200 + i) * 4, 34, null, Math.sin(now / 300 + i) * 0.2); }
      if (okImg(ART.tp_ground)) { var gw = 808 * (this.gh / 71), go = this.off % gw; for (var gx = -go; gx < W; gx += gw) c.drawImage(ART.tp_ground, gx, floor - 6, gw + 1, this.gh + 6); }
      for (i = 0; i < this.pf.length; i++) { var p = this.pf[i]; c.globalAlpha = 1 - p.t / 0.5; art(c, "tp_puff", p.x, p.y, 22 + p.t * 30); c.globalAlpha = 1; }
      var fr = "tp_plane" + (1 + Math.floor(now / 70) % 3); c.globalAlpha = this.fadeA(); art(c, fr, this.x, this.y, 66, null, clamp(this.vy / 900, -0.45, 0.6)); c.globalAlpha = 1;
      this.ghost(this.x + 50, this.y + 60, now);
    }
  });
  regD("avioncito", "Avioncito", "Tocá para subir. Pasá entre las rocas y agarrá las estrellas.", "#ff4d6d", Avioncito, "sky");

  /* Galaxia: arrastrá la nave, dispara sola; rompé los meteoritos y las naves enemigas */
  var Galaxia = G("Galaxia", { jz: true, real: true, ctl: "drag",
    init: function () { this.px = this.cx; this.tx = this.px; this.py = this.H - this.pb - 120; this.ls = []; this.mt = []; this.bm = []; this.sp = 0.6; this.fire = 0.3; this.scr = 0; },
    drag: function (x) { this.tx = clamp(x, 34, this.W - 34); },
    boom: function (x, y, s) { this.bm.push({ x: x, y: y, t: 0, s: s || 1 }); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, j; this.scr += 60 * dt; var m = 900 * dt; this.px += clamp(this.tx - this.px, -m, m);
      this.fire -= dt; if (this.fire <= 0) { this.fire = 0.2; this.ls.push({ x: this.px, y: this.py - 40 }); smp("laser", 0.18, 1 + Math.random() * 0.08); }
      for (i = this.ls.length - 1; i >= 0; i--) { this.ls[i].y -= 900 * dt; if (this.ls[i].y < -30) this.ls.splice(i, 1); }
      for (i = this.bm.length - 1; i >= 0; i--) { this.bm[i].t += dt; if (this.bm[i].t > 0.35) this.bm.splice(i, 1); }
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.55, 0.95) / k; var en = Math.random() < 0.25 && this.t > 4, big = !en && Math.random() < 0.4;
        this.mt.push(en ? { x: rnd(40, this.W - 40), y: -40, vx: 0, vy: 90 * k, r: 34, hp: 2, en: 1, img: Math.random() < 0.5 ? "ss_enemy1" : "ss_enemy2", rot: 0, vr: 0 } : { x: rnd(30, this.W - 30), y: -50, vx: rnd(-30, 30), vy: rnd(110, 170) * k, r: big ? 40 : 22, hp: big ? 3 : 1, big: big, img: big ? (Math.random() < 0.5 ? "ss_met_big1" : "ss_met_big3") : "ss_met_med1", rot: rnd(0, 6), vr: rnd(-2, 2) }); }
      for (i = this.mt.length - 1; i >= 0; i--) { var o = this.mt[i]; if (o.en) { o.vx += clamp(this.px - o.x, -1, 1) * 160 * dt; o.vx *= Math.pow(0.5, dt); } o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt; if (o.hitT > 0) o.hitT -= dt;
        for (j = this.ls.length - 1; j >= 0; j--) { var l = this.ls[j]; if (Math.abs(l.x - o.x) < o.r && Math.abs(l.y - o.y) < o.r + 10) { this.ls.splice(j, 1); o.hp--; o.hitT = 0.08; this.bm.push({ x: l.x, y: l.y, t: 0.15, s: 0.6 }); break; } }
        if (o.hp <= 0) { this.mt.splice(i, 1); this.boom(o.x, o.y, o.r / 26); smp("boom", 0.45, 0.9 + Math.random() * 0.25); this.burst(o.x, o.y, o.en ? "#3a3a46" : "#8a5a33", o.big ? 18 : 10); this.good(o.big || o.en ? 2 : 1, o.x, o.y, false);
          if (o.big) for (var q = 0; q < 2; q++) this.mt.push({ x: o.x + (q ? 14 : -14), y: o.y, vx: q ? 90 : -90, vy: o.vy, r: 16, hp: 1, img: "ss_met_small1", rot: 0, vr: 4 }); continue; }
        if (Math.hypot(o.x - this.px, o.y - this.py) < o.r + 26 && this.invuln <= 0) { this.mt.splice(i, 1); this.boom(this.px, this.py, 1.4); smp("hurt", 0.6); this.hurt(); if (this.state !== "play") return; continue; }
        if (o.y > this.H + 60) this.mt.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, bg = ART.ss_bg;
      if (okImg(bg)) { var o = this.scr % 256; for (var y = -256 + o; y < H; y += 256) for (var x = 0; x < W; x += 256) c.drawImage(bg, x, y, 257, 257); } else { c.fillStyle = "#2b1d3a"; c.fillRect(0, 0, W, H); }
      for (i = 0; i < 4; i++) art(c, "ss_star", (i * 97 + 30) % W, ((i * 173 + this.scr * 2) % (H + 20)) - 10, 14);
      for (i = 0; i < this.ls.length; i++) art(c, "ss_laser", this.ls[i].x, this.ls[i].y, 9);
      for (i = 0; i < this.mt.length; i++) { var m = this.mt[i]; if (m.hitT > 0) c.globalAlpha = 0.6; art(c, m.img, m.x, m.y, m.r * 2.3, null, m.en ? Math.PI : m.rot); c.globalAlpha = 1; }
      for (i = 0; i < this.bm.length; i++) { var b = this.bm[i], k = b.t / 0.35; c.globalAlpha = 1 - k; art(c, "ss_hit", b.x, b.y, (40 + 90 * k) * b.s, null, b.t * 6); c.globalAlpha = 1; }
      var fl = 16 + Math.sin(now / 40) * 4; art(c, "ss_fire", this.px - 15, this.py + 30 + fl / 2, 8, fl); art(c, "ss_fire", this.px + 15, this.py + 30 + fl / 2, 8, fl);
      c.globalAlpha = this.fadeA(); art(c, "ss_ship", this.px, this.py, 78); c.globalAlpha = 1;
      this.ghostDrag(this.py + 80, now, true);
    }
  });
  regD("galaxia", "Galaxia", "Arrastrá la nave de costado. Dispara sola: rompé los meteoritos y esquivalos.", "#ff4d6d", Galaxia, "space");
