  /* ---------- juegos con dibujos reales, tanda 2 (Kenney) ---------- */
  /* fondo que cubre toda la pantalla (escala al alto y se repite a lo ancho) */
  var RBG_SC = { bg_colorforest: "forest", bg_forest: "forest", bg_colorgrass: "day", bg_colorfall: "autumn", bg_colordesert: "desert", bg_desert: "desert", bg_castles: "day", bg_empty: "day", pr_bg_colored_grass: "day", pr_bg_colored_land: "day", pr_bg_colored_desert: "desert", pr_bg_colored_shroom: "forest", pr_bg_blue_land: "day", jp_bg_layer1: "sky", jp_bg_layer2: "-", jp_bg_layer3: "-", jp_bg_layer4: "-", bge_mountains: "-", bge_hills: "-", bge_hillsLarge: "-", bge_mountainA: "-", bge_mountainB: "-", bge_mountainC: "-", bge_cloudLayer1: "-", bge_cloudLayerB1: "-" };
  function rbg(c, k, W, H, off, fill) {
    var scm = RBG_SC[k]; if (scm && typeof SC === "function") { if (scm === "-") return; SC(c, W, H, (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000, scm, { gy: H * 0.84, off: (off || 0) * 2.5, pt: 50 }); return; }
    var im = ART[k]; if (!okImg(im)) { c.fillStyle = fill || "#9fd3e8"; c.fillRect(0, 0, W, H); return; }
    if (k.indexOf("bge_cloud") === 0) { for (var q = 0; q < 4; q++) { var cw = 90 + (q % 2) * 50, cx0 = ((q * 157 - (off || 0) * 0.6) % (W + cw * 2) + W + cw * 2) % (W + cw * 2) - cw; art(c, "jp_cloud", cx0, H * (0.18 + (q % 3) * 0.17), cw); } return; }
    if (k.indexOf("bge_") === 0) { var sh = Math.min(H * 0.45, 190), sw = sh * im.naturalWidth / im.naturalHeight, so = ((off || 0) % sw + sw) % sw; for (var sx = -so; sx < W; sx += sw) c.drawImage(im, sx, H - sh, sw + 1, sh); return; }
    var s = H / im.naturalHeight, w = im.naturalWidth * s, o = ((off || 0) % w + w) % w;
    for (var x = -o; x < W; x += w) c.drawImage(im, x, 0, w + 1, H);
  }
  /* repetir una imagen en mosaico */
  function rtile(c, k, x0, y0, w, h, tw, oy) {
    var im = ART[k]; if (!okImg(im)) return; var th2 = tw * im.naturalHeight / im.naturalWidth, o = ((oy || 0) % th2 + th2) % th2;
    c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
    for (var y = y0 - th2 + o; y < y0 + h; y += th2) for (var x = x0; x < x0 + w; x += tw) c.drawImage(im, x, y, tw + 0.5, th2 + 0.5);
    c.restore();
  }
  /* media fruta: dibuja una mitad del dibujo (lado -1 o 1), cortada por la línea de ángulo a */
  function rhalf(c, k, x, y, w, a, side, rot) {
    var im = ART[k]; if (!okImg(im)) return; var h = w * im.naturalHeight / im.naturalWidth;
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath(); c.save(); c.rotate(a); c.rect(side < 0 ? -w : 0, -w, w, 2 * w); c.restore(); c.clip();
    c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
  }
  function rshadow(c, x, y, w) { c.fillStyle = "rgba(0,0,0,0.16)"; c.beginPath(); c.ellipse(x, y, w / 2, w / 7, 0, 0, TAU); c.fill(); }

  /* 1. Animalitos: tocá los animales que salen de los pozos antes de que se escondan */
  var ANIM = ["bear", "chick", "cow", "dog", "frog", "monkey", "panda", "pig", "rabbit", "penguin", "owl", "hippo"];
  var Animalitos = G("Animalitos", { jz: true, real: true,
    init: function () {
      this.hs = []; var top = this.pt + 90, bot = this.H - this.pb - 70, cw = (this.W - 70) / 3, rh = (bot - top) / 3;
      for (var r = 0; r < 3; r++) for (var q = 0; q < 3; q++) this.hs.push({ x: 18 + cw * (q + 0.5), y: top + rh * (r + 0.75), a: null });
      this.sp = 0.5; this.hw = Math.min(96, cw * 0.82);
    },
    act: function (x, y) {
      var best = null, bd = 1e9;
      for (var i = 0; i < this.hs.length; i++) { var h = this.hs[i], a = h.a; if (!a || a.hit) continue; var ay = h.y - a.up * this.hw * 0.62, d = Math.hypot(x - h.x, y - ay); if (d < this.hw * 0.75 && d < bd) { bd = d; best = h; } }
      if (!best) return; best.a.hit = 0.001; smp("punch", 0.5, 0.95 + Math.random() * 0.2); this.good(1, best.x, best.y - this.hw * 0.7, bd < 18); this.burst(best.x, best.y - this.hw * 0.5, "#ffd23f", 8);
    },
    step: function (dt) {
      var k = 1 + Math.min(1.4, this.t * 0.014), i; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.45, 0.85) / k; var free = this.hs.filter(function (h) { return !h.a; }); if (free.length) { var h = free[Math.floor(Math.random() * free.length)]; h.a = { k: ANIM[Math.floor(Math.random() * ANIM.length)], up: 0, ph: 0, stay: rnd(1.0, 1.5) / Math.sqrt(k) }; smp("pluck", 0.12, 1.4 + Math.random() * 0.4); } }
      for (i = 0; i < this.hs.length; i++) { var a = this.hs[i].a; if (!a) continue;
        if (a.hit) { a.hit += dt; a.up = Math.max(0, a.up - dt * 5); if (a.hit > 0.3) this.hs[i].a = null; continue; }
        a.ph += dt; if (a.ph < 0.15) a.up = a.ph / 0.15; else if (a.ph < 0.15 + a.stay) a.up = 1; else { a.up = Math.max(0, 1 - (a.ph - 0.15 - a.stay) / 0.15); if (a.up <= 0) { this.hs[i].a = null; smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, hw = this.hw; rbg(c, "bg_colorgrass", W, H, 0, "#7fd36b");
      c.fillStyle = "#22c06e"; c.fillRect(0, this.pt + 50, W, H); var g = ART.sg_grass1;
      for (i = 0; i < this.hs.length; i++) { var h = this.hs[i], a = h.a;
        c.fillStyle = "#3b2414"; c.beginPath(); c.ellipse(h.x, h.y, hw * 0.55, hw * 0.2, 0, 0, TAU); c.fill();
        if (a) { var sq = a.hit ? 1 - Math.min(1, a.hit * 3) * 0.35 : 1; c.save(); c.beginPath(); c.rect(h.x - hw, h.y - hw * 2, hw * 2, hw * 2); c.clip();
          var ay = h.y + hw * 0.5 - a.up * hw * 1.05; c.translate(h.x, ay + hw * 0.5); c.scale(1 + (1 - sq) * 0.6, sq); art(c, "an_" + a.k, 0, -hw * 0.5, hw); c.restore();
          if (a.hit) { c.globalAlpha = Math.max(0, 1 - a.hit * 3); art(c, "sg_shot_brown_large", h.x, ay, hw * 0.45); c.globalAlpha = 1; } }
        c.fillStyle = "#6b4426"; c.beginPath(); c.ellipse(h.x, h.y, hw * 0.55, hw * 0.2, 0, 0, PI_); c.fill(); c.fillStyle = "#86592f"; c.beginPath(); c.ellipse(h.x, h.y + 2, hw * 0.55, hw * 0.12, 0, 0, PI_); c.fill(); }
      var w = null; for (i = 0; i < this.hs.length; i++) if (this.hs[i].a && !this.hs[i].a.hit) w = this.hs[i]; if (w) this.ghost(w.x + 10, w.y - hw * 0.2, now);
    }
  });
  var PI_ = Math.PI;
  regD("animalitos", "Animalitos", "Tocá los animales que salen de los pozos antes de que se escondan.", "#ffd23f", Animalitos, "farm");

  /* 2. Feria: tiro al blanco de feria, tocá los patitos que pasan */
  var Feria = G("Feria", { jz: true, real: true,
    init: function () { this.rows = []; var top = this.pt + 110, bot = this.H - this.pb - 40, n = 3; for (var r = 0; r < n; r++) this.rows.push({ y: top + (bot - top) * (r + 0.7) / n, dir: r % 2 ? -1 : 1, ds: [], sp: r * 0.9 + 0.2 }); this.holes = []; this.wv = 0; },
    act: function (x, y) {
      var best = null, bd = 1e9, row = null;
      for (var r = 0; r < this.rows.length; r++) { var R = this.rows[r]; for (var i = 0; i < R.ds.length; i++) { var d = R.ds[i]; if (d.down) continue; var dd = Math.hypot(x - d.x, y - (R.y - 52)); if (dd < 46 && dd < bd) { bd = dd; best = d; row = R; } } }
      this.holes.push({ x: x, y: y, t: 0 }); if (this.holes.length > 8) this.holes.shift();
      if (!best) { smp("click", 0.25); return; }
      best.down = 0.001; smp("tin", 0.5, 0.9 + Math.random() * 0.25); this.good(best.gold ? 2 : 1, best.x, row.y - 90, bd < 14); this.burst(best.x, row.y - 50, "#ffd23f", 7);
    },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), i, r; this.wv += dt;
      for (r = 0; r < this.rows.length; r++) { var R = this.rows[r]; if (this.t < r * 4) continue; R.sp -= dt;
        if (R.sp <= 0) { R.sp = rnd(1.1, 2.0) / k; var gold = Math.random() < 0.2; R.ds.push({ x: R.dir > 0 ? -40 : this.W + 40, v: rnd(80, 115) * k, k: gold ? "sg_duck_target_yellow" : (Math.random() < 0.5 ? "sg_duck_yellow" : "sg_duck_brown"), gold: gold }); }
        for (i = R.ds.length - 1; i >= 0; i--) { var d = R.ds[i]; if (d.down) { d.down += dt; if (d.down > 0.5) R.ds.splice(i, 1); continue; } d.x += R.dir * d.v * dt; d.bob = Math.sin(this.wv * 6 + d.x * 0.05) * 3;
          if ((R.dir > 0 && d.x > this.W + 40) || (R.dir < 0 && d.x < -40)) { R.ds.splice(i, 1); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } } }
      for (i = this.holes.length - 1; i >= 0; i--) { this.holes[i].t += dt; if (this.holes[i].t > 0.6) this.holes.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, r; rtile(c, "sg_bg_wood", 0, 0, W, H, 128);
      art(c, "sg_cloud1", W * 0.25, this.pt + 40, 120); art(c, "sg_cloud2", W * 0.75, this.pt + 70, 110); art(c, "sg_tree_oak", W * 0.12, this.rows[0].y - 70, 70); art(c, "sg_tree_pine", W * 0.88, this.rows[0].y - 80, 60);
      for (r = 0; r < this.rows.length; r++) { var R = this.rows[r];
        for (i = 0; i < R.ds.length; i++) { var d = R.ds[i], fall = d.down ? Math.min(1, d.down * 4) : 0;
          c.save(); c.translate(d.x, R.y + 10); c.rotate(-R.dir * fall * 1.3); c.translate(0, -(R.y + 10));
          art(c, "sg_stick_wood", d.x, R.y - 10 + d.bob, 16, 60); c.save(); c.translate(d.x, R.y - 52 + d.bob); c.scale(R.dir, 1); art(c, d.k, 0, 0, 78); c.restore(); c.restore(); }
        rtile(c, r % 2 ? "sg_water2" : "sg_water1", 0, R.y - 18, W, 70, 132, 0);
        c.save(); c.translate(((this.wv * 30 * (r % 2 ? -1 : 1)) % 132), 0); c.restore(); }
      rtile(c, "sg_grass1", 0, H - this.pb - 30, W, 60, 120, 0);
      for (i = 0; i < this.holes.length; i++) { c.globalAlpha = 1 - this.holes[i].t / 0.6; art(c, "sg_shot_grey_large", this.holes[i].x, this.holes[i].y, 26); c.globalAlpha = 1; }
      var im = ART.sg_curtain_top; if (okImg(im)) { var cw = 120, ch = cw * im.naturalHeight / im.naturalWidth; for (var x = 0; x < W; x += cw) c.drawImage(im, x, this.pt - 10, cw + 1, ch); }
      art(c, "sg_curtain", 22, H * 0.42, 50, H * 0.9); c.save(); c.translate(W - 22, H * 0.42); c.scale(-1, 1); art(c, "sg_curtain", 0, 0, 50, H * 0.9); c.restore();
      var g = null; for (r = 0; r < this.rows.length && !g; r++) for (i = 0; i < this.rows[r].ds.length; i++) { var dd = this.rows[r].ds[i]; if (!dd.down && dd.x > 40 && dd.x < W - 80) { g = [dd.x, this.rows[r].y - 30]; break; } } if (g) this.ghost(g[0], g[1], now);
    }
  });
  regD("feria", "Tiro de feria", "Tocá los patitos de la feria antes de que se escapen. Los dorados valen doble.", "#ff9f1c", Feria, "arcade");

  /* 3. Canasta: arrastrá el bol y atrapá las frutas */
  var FRU = ["apple", "banana", "orange", "pear", "strawberry", "cherries", "pineapple", "grapes", "lemon"];
  var Canasta = G("Canasta", { jz: true, real: true, ctl: "drag",
    init: function () { this.bx = this.cx; this.tx = this.cx; this.by = this.H - this.pb - 70; this.fr = []; this.sp = 0.6; this.sq = 0; },
    drag: function (x) { this.tx = clamp(x, 50, this.W - 50); },
    step: function (dt) {
      var k = 1 + Math.min(1.3, this.t * 0.012), i; this.bx += clamp(this.tx - this.bx, -1100 * dt, 1100 * dt); this.sq = Math.max(0, this.sq - dt * 4); this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.6, 1.0) / k; this.fr.push({ x: rnd(40, this.W - 80), y: this.pt - 20, vy: rnd(150, 210) * k, k: FRU[Math.floor(Math.random() * FRU.length)], r: rnd(-2, 2), a: 0 }); }
      for (i = this.fr.length - 1; i >= 0; i--) { var f = this.fr[i]; f.vy += 140 * dt; f.y += f.vy * dt; f.a += f.r * dt;
        if (f.y > this.by - 28 && f.y < this.by + 10 && Math.abs(f.x - this.bx) < 62) { this.fr.splice(i, 1); this.sq = 1; smp("pop", 0.5, 0.9 + Math.random() * 0.3); this.good(1, f.x, this.by - 50, Math.abs(f.x - this.bx) < 14); this.burst(f.x, this.by - 20, "#ff4d6d", 6); continue; }
        if (f.y > this.H - this.pb + 20) { this.fr.splice(i, 1); smp("soft", 0.5); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colorforest", W, H, 0, "#a6e3c9");
      c.fillStyle = "#3fb86b"; c.fillRect(0, this.by + 26, W, H);
      for (i = 0; i < this.fr.length; i++) { var f = this.fr[i]; art(c, "fd_" + f.k, f.x, f.y, 58, null, f.a); }
      rshadow(c, this.bx, this.by + 34, 120); c.save(); c.translate(this.bx, this.by + 30); c.scale(1 + this.sq * 0.12, 1 - this.sq * 0.12); art(c, "fd_bowl", 0, -30, 130); c.restore();
      this.ghostDrag(this.by + 40, now);
    }
  });
  regD("canasta", "Canasta", "Arrastrá el bol de costado y atrapá todas las frutas.", "#3ddc84", Canasta, "farm");

  /* 4. Hamburguesa: atrapá los ingredientes y armá la hamburguesa más alta */
  function ingr(c, k, x, y, w) { var h2 = w / 2; c.save(); c.translate(x, y);
    if (k === "meatPatty") { c.fillStyle = "#7a4a2a"; c.beginPath(); c.roundRect ? c.roundRect(-h2, -9, w, 18, 9) : c.rect(-h2, -9, w, 18); c.fill(); c.strokeStyle = "#5a3018"; c.lineWidth = 2; for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * w / 6 - 4, -6); c.lineTo(i * w / 6 + 4, 6); c.stroke(); } }
    else if (k === "cheese") { c.fillStyle = "#ffc21a"; c.fillRect(-h2, -5, w, 10); c.beginPath(); c.moveTo(-h2 * 0.5, 5); c.lineTo(-h2 * 0.35, 16); c.lineTo(-h2 * 0.2, 5); c.moveTo(h2 * 0.3, 5); c.lineTo(h2 * 0.45, 13); c.lineTo(h2 * 0.6, 5); c.fill(); }
    else if (k === "tomatoSlice") { c.fillStyle = "#e23d3d"; c.beginPath(); c.roundRect ? c.roundRect(-h2 * 0.85, -6, w * 0.85, 12, 6) : c.rect(-h2 * 0.85, -6, w * 0.85, 12); c.fill(); c.fillStyle = "#ff8a7a"; c.fillRect(-h2 * 0.6, -2, w * 0.6, 4); }
    else if (k === "cabbage") { c.fillStyle = "#4caf50"; c.beginPath(); c.moveTo(-h2 - 4, 0); for (var q = 0; q <= 8; q++) c.lineTo(-h2 - 4 + q * (w + 8) / 8, q % 2 ? -8 : 2); c.lineTo(h2 + 4, 6); c.lineTo(-h2 - 4, 6); c.fill(); c.fillStyle = "#7bd67f"; c.fillRect(-h2, -1, w, 3); }
    else if (k === "eggCooked") { c.fillStyle = "#ffffff"; c.beginPath(); c.ellipse(0, 0, h2 * 0.8, 9, 0, 0, TAU); c.fill(); dot(c, 0, -2, 8, "#ffc21a"); }
    else { art(c, "fd_" + k, 0, 0, w); }
    c.restore(); }

  var ING = ["meatPatty", "cheese", "tomatoSlice", "cabbage", "eggCooked", "meatPatty", "cheese"];
  var Hamburguesa = G("Hamburguesa", { jz: true, real: true, ctl: "drag",
    init: function () { this.bx = this.cx; this.tx = this.cx; this.by = this.H - this.pb - 50; this.st2 = []; this.fr = []; this.sp = 0.7; this.done = 0; },
    drag: function (x) { this.tx = clamp(x, 60, this.W - 60); },
    step: function (dt) {
      var k = 1 + Math.min(1.1, this.t * 0.01), i; this.bx += clamp(this.tx - this.bx, -1000 * dt, 1000 * dt); this.sp -= dt; if (this.done > 0) this.done -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.8, 1.2) / k; this.fr.push({ x: rnd(50, this.W - 90), y: this.pt - 10, vy: rnd(140, 190) * k, k: ING[Math.floor(Math.random() * ING.length)] }); }
      var topY = this.by - 14 - this.st2.length * 14;
      for (i = this.fr.length - 1; i >= 0; i--) { var f = this.fr[i]; f.vy += 120 * dt; f.y += f.vy * dt; var lx = this.st2.length ? this.st2[this.st2.length - 1].dx : 0;
        if (f.y > topY - 14 && f.y < topY + 14 && Math.abs(f.x - (this.bx + lx)) < 56) { this.fr.splice(i, 1); this.st2.push({ k: f.k, dx: clamp(f.x - this.bx, -24, 24) * 0.6 }); smp("soft", 0.6, 1 + this.st2.length * 0.05); this.good(1, f.x, topY - 30, Math.abs(f.x - this.bx - lx) < 10);
          if (this.st2.length >= 8) { this.st2 = []; this.done = 1.1; smp("confirm", 0.5); this.add(3); this.burst(this.bx, this.by - 80, "#ffd23f", 18); } continue; }
        if (f.y > this.H - this.pb + 20) { this.fr.splice(i, 1); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colorfall", W, H, 0, "#f7c98b");
      c.fillStyle = "#b5693a"; c.fillRect(0, this.by + 10, W, H); c.fillStyle = "#8f4f2a"; c.fillRect(0, this.by + 10, W, 8);
      for (i = 0; i < this.fr.length; i++) ingr(c, this.fr[i].k, this.fr[i].x, this.fr[i].y, 78);
      art(c, "fd_plate", this.bx, this.by + 6, 140);
      c.fillStyle = "#e8b06a"; c.beginPath(); c.roundRect ? c.roundRect(this.bx - 44, this.by - 14, 88, 14, 6) : c.rect(this.bx - 44, this.by - 14, 88, 14); c.fill(); for (i = 0; i < this.st2.length; i++) ingr(c, this.st2[i].k, this.bx + this.st2[i].dx, this.by - 20 - i * 14, 86);
      if (this.done > 0) { var s = 1 + (1.1 - this.done) * 0.4; c.globalAlpha = Math.min(1, this.done * 2); art(c, "fd_burger", this.bx, this.by - 60 - (1.1 - this.done) * 60, 120 * s); c.globalAlpha = 1; }
      this.ghostDrag(this.by + 30, now);
    }
  });
  regD("hamburguesa", "Hamburguesa", "Arrastrá el plato y atrapá los ingredientes: con 8 se arma la hamburguesa.", "#ff9f1c", Hamburguesa, "kitchen");

  /* 5. Cortá frutas: deslizá el dedo y cortá todo lo que salta */
  var CUT = ["watermelon", "apple", "orange", "pineapple", "pear", "lemon", "coconut", "banana"], JUG = { watermelon: "#ff4d6d", apple: "#ffe1a8", orange: "#ff9f1c", pineapple: "#ffd23f", pear: "#e8f5a0", lemon: "#fff06a", coconut: "#ffffff", banana: "#fff2b0" };
  var CortaFrutas = G("CortaFrutas", { jz: true, real: true, ctl: "drag",
    init: function () { this.fr = []; this.hv = []; this.tr = []; this.sp = 0.7; this.lx = null; this.ly = 0; this.spl = []; },
    drag: function (x, y) {
      var px = this.lx, py = this.ly; this.lx = x; this.ly = y; this.tr.push({ x: x, y: y, t: 0 }); if (this.tr.length > 14) this.tr.shift(); if (px === null) return;
      var cut = 0;
      for (var i = this.fr.length - 1; i >= 0; i--) { var f = this.fr[i]; if (segDist(f.x, f.y, px, py, x, y) < f.w * 0.42) { this.fr.splice(i, 1); cut++; var a = Math.atan2(y - py, x - px), nx = -Math.sin(a), ny = Math.cos(a);
        this.hv.push({ k: f.k, x: f.x, y: f.y, vx: f.vx - nx * 90, vy: f.vy - ny * 90, a: a, s: -1, rot: f.rot, vr: -3, w: f.w }, { k: f.k, x: f.x, y: f.y, vx: f.vx + nx * 90, vy: f.vy + ny * 90, a: a, s: 1, rot: f.rot, vr: 3, w: f.w });
        this.spl.push({ x: f.x, y: f.y, c: JUG[f.k], t: 0, r: f.w * 0.5 }); this.burst(f.x, f.y, JUG[f.k], 10); this.good(1, f.x, f.y - 40, false); } }
      if (cut) { smp("soft", 0.6, 1.1 + Math.random() * 0.2); smp("swish", 0.25, 1.3); if (cut >= 2) this.add(cut - 1); }
    },
    release: function () { this.lx = null; },
    step: function (dt) {
      var k = 1 + Math.min(0.8, this.t * 0.008), i, g = 700; this.sp -= dt;
      if (this.sp <= 0) { this.sp = rnd(0.7, 1.2) / k; var n = Math.random() < 0.3 ? 2 : 1; for (var q = 0; q < n; q++) { var x = rnd(60, this.W - 110); this.fr.push({ k: CUT[Math.floor(Math.random() * CUT.length)], x: x, y: this.H + 30, vx: (this.cx - x) * rnd(0.3, 0.7), vy: -rnd(Math.sqrt(2 * g * (this.H * 0.55)), Math.sqrt(2 * g * (this.H * 0.7))), rot: 0, vr: rnd(-3, 3), w: rnd(66, 84) }); } smp("drop", 0.15, 1.3); }
      for (i = this.fr.length - 1; i >= 0; i--) { var f = this.fr[i]; f.vy += g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt; if (f.vy > 0 && f.y > this.H + 40) { this.fr.splice(i, 1); smp("error", 0.3); this.hurt(); if (this.state !== "play") return; } }
      for (i = this.hv.length - 1; i >= 0; i--) { var h = this.hv[i]; h.vy += g * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; if (h.y > this.H + 80) this.hv.splice(i, 1); }
      for (i = this.tr.length - 1; i >= 0; i--) { this.tr[i].t += dt; if (this.tr[i].t > 0.18) this.tr.splice(i, 1); }
      for (i = this.spl.length - 1; i >= 0; i--) { this.spl[i].t += dt; if (this.spl[i].t > 1.2) this.spl.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; SC(c, W, H, now / 1000, "kitchen", { gy: H * 0.86, pt: this.pt });
      for (i = 0; i < this.spl.length; i++) { var s = this.spl[i]; c.globalAlpha = 0.55 * (1 - s.t / 1.2); c.fillStyle = s.c; c.beginPath(); c.arc(s.x, s.y, s.r * (1 + s.t * 0.3), 0, TAU); c.fill(); } c.globalAlpha = 1;
      for (i = 0; i < this.hv.length; i++) { var h = this.hv[i]; rhalf(c, "fd_" + h.k, h.x, h.y, h.w, h.a - h.rot, h.s, h.rot); }
      for (i = 0; i < this.fr.length; i++) { var f = this.fr[i]; art(c, "fd_" + f.k, f.x, f.y, f.w, null, f.rot); }
      if (this.tr.length > 1) { c.strokeStyle = "#ffffff"; c.lineCap = "round"; c.lineJoin = "round"; for (i = 1; i < this.tr.length; i++) { c.lineWidth = 2 + i * 0.8; c.globalAlpha = 1 - this.tr[i].t / 0.18; c.beginPath(); c.moveTo(this.tr[i - 1].x, this.tr[i - 1].y); c.lineTo(this.tr[i].x, this.tr[i].y); c.stroke(); } c.globalAlpha = 1; }
      var w = null; for (i = 0; i < this.fr.length; i++) if (this.fr[i].y < H * 0.7) w = this.fr[i]; if (w) this.ghost(w.x, w.y, now);
    }
  });
  regD("cortafrutas", "Cortá frutas", "Deslizá el dedo sobre las frutas para cortarlas antes de que caigan.", "#ff4d6d", CortaFrutas, "kitchen");

  /* 6. Conejo: rebota solo; arrastrá de costado para subir por las plataformas */
  var Conejo = G("Conejo", { jz: true, real: true, ctl: "drag",
    init: function () { this.x = this.cx; this.tx = this.cx; this.y = this.H - this.pb - 120; this.vy = -720; this.cam = 0; this.pl = []; this.it = []; this.hi = 0; this.face = 1;
      var y = this.H - this.pb - 60; this.pl.push({ x: this.cx, y: y, w: 120, k: "jp_ground_grass" }); this.gy = y; while (this.gy > -this.H) this.mk(); },
    mk: function () { this.gy -= rnd(90, 130) + Math.min(40, this.hi * 0.3); var w = 96, x = rnd(w / 2 + 10, this.W - w / 2 - 60), r = Math.random(), p = { x: x, y: this.gy, w: w, k: "jp_ground_grass", mv: r < 0.15 + Math.min(0.25, this.hi * 0.004) ? rnd(40, 80) * (Math.random() < 0.5 ? -1 : 1) : 0 };
      if (r > 0.85) p.spring = 1; this.pl.push(p); if (Math.random() < 0.45) this.it.push({ x: x, y: this.gy - 46, k: "jp_carrot" }); },
    drag: function (x) { this.tx = clamp(x, 20, this.W - 20); },
    step: function (dt) {
      var i, ox = this.x; this.x += clamp(this.tx - this.x, -900 * dt, 900 * dt); if (Math.abs(this.x - ox) > 0.5) this.face = this.x > ox ? 1 : -1; this.vy += 1500 * dt; var py = this.y; this.y += this.vy * dt;
      for (i = 0; i < this.pl.length; i++) { var p = this.pl[i]; if (p.mv) { p.x += p.mv * dt; if (p.x < p.w / 2 + 10 || p.x > this.W - p.w / 2 - 60) p.mv = -p.mv; }
        if (this.vy > 0 && py + 30 <= p.y - 8 && this.y + 30 >= p.y - 8 && Math.abs(this.x - p.x) < p.w / 2 + 12) { this.y = p.y - 38; this.vy = p.spring ? -1150 : -760; p.sq = 1; smp(p.spring ? "bong" : "grass", p.spring ? 0.4 : 0.35, 1 + Math.random() * 0.2); var lv = Math.round(-p.y / 100); if (lv > this.hi) { this.hi = lv; } } if (p.sq) p.sq = Math.max(0, p.sq - dt * 5); }
      var lim = this.pt + this.H * 0.38; if (this.y < lim) { var d = lim - this.y; this.y = lim; for (i = 0; i < this.pl.length; i++) this.pl[i].y += d; for (i = 0; i < this.it.length; i++) this.it[i].y += d; this.gy += d; this.cam += d; this.mt = (this.mt || 0) + d; if (this.mt > 260) { this.mt -= 260; this.add(1); } }
      while (this.gy > this.pt - 60) this.mk();
      for (i = this.pl.length - 1; i >= 0; i--) if (this.pl[i].y > this.H + 60) this.pl.splice(i, 1);
      for (i = this.it.length - 1; i >= 0; i--) { var t2 = this.it[i]; if (t2.y > this.H + 60) { this.it.splice(i, 1); continue; } if (Math.hypot(t2.x - this.x, t2.y - this.y) < 42) { this.it.splice(i, 1); smp("select", 0.4, 1.2); this.good(1, t2.x, t2.y - 30, false); } }
      if (this.y > this.H + 40) { smp("error", 0.4); this.hurt(); if (this.state !== "play") return; var best = null; for (i = 0; i < this.pl.length; i++) { var q = this.pl[i]; if (q.y < this.H - this.pb - 40 && q.y > this.H * 0.45 && (!best || q.y > best.y)) best = q; } if (!best) { best = { x: this.cx, y: this.H - this.pb - 60, w: 120, k: "jp_ground_grass" }; this.pl.push(best); } this.x = this.tx = best.x; this.y = best.y - 40; this.vy = -760; }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "jp_bg_layer1", W, H, 0, "#b9e6f7");
      var o = this.cam; rbg(c, "jp_bg_layer2", W, H, 0); c.save(); c.translate(0, (o * 0.05) % H); c.restore();
      art(c, "jp_cloud", (W * 0.2 + o * 0.0) % W, ((this.pt + 80 + o * 0.3) % (H + 100)) - 50, 120); art(c, "jp_cloud", (W * 0.7), ((this.pt + 300 + o * 0.3) % (H + 100)) - 50, 100);
      for (i = 0; i < this.pl.length; i++) { var p = this.pl[i], sq = p.sq || 0; art(c, p.k, p.x, p.y + sq * 3, p.w); if (p.spring) art(c, sq > 0 ? "jp_spring_out" : "jp_spring", p.x + 18, p.y - 22, 34); }
      for (i = 0; i < this.it.length; i++) art(c, this.it[i].k, this.it[i].x, this.it[i].y + Math.sin(now / 200 + i) * 4, 34, null, 0.5);
      c.save(); c.translate(this.x, this.y); c.scale(this.face, 1); c.globalAlpha = this.fadeA(); art(c, this.vy < 0 ? "jp_bunny1_jump" : "jp_bunny1_stand", 0, 0, 62); c.restore(); c.globalAlpha = 1;
      this.ghostDrag(this.y + 60, now);
    }
  });
  regD("conejo", "Conejo saltarín", "Rebota solo: arrastrá de costado para subir por las plataformas y comer zanahorias.", "#3ddc84", Conejo, "sky");

  /* 7. Autos: arrastrá tu auto por la ruta y esquivá a los demás */
  var CARS = ["rc_car_blue_2", "rc_car_green_3", "rc_car_yellow_4", "rc_car_black_5", "rc_car_blue_5", "rc_car_yellow_1"];
  var Autos = G("Autos", { jz: true, real: true, ctl: "drag",
    init: function () { this.rw = Math.min(this.W - 70, 300); this.rx = (this.W - 60 - this.rw) / 2 + 4; this.x = this.rx + this.rw / 2; this.tx = this.x; this.y = this.H - this.pb - 110; this.cs = []; this.off = 0; this.sp = 0.5; this.tl = 0; },
    drag: function (x) { this.tx = clamp(x, this.rx + 26, this.rx + this.rw - 26); },
    step: function (dt) {
      var k = 1 + Math.min(1.2, this.t * 0.012), v = 420 * k, i; this.off += v * dt; var ox = this.x; this.x += clamp(this.tx - this.x, -700 * dt, 700 * dt); this.tl = clamp((this.x - ox) / dt / 700, -1, 1) * 0.25;
      this.sp -= dt; if (this.sp <= 0) { this.sp = rnd(0.55, 0.9) / k; var ln = Math.floor(Math.random() * 3); this.cs.push({ x: this.rx + this.rw * (ln + 0.5) / 3 + rnd(-8, 8), y: this.pt - 60, v: rnd(150, 230), k: CARS[Math.floor(Math.random() * CARS.length)] }); }
      for (i = this.cs.length - 1; i >= 0; i--) { var o = this.cs[i]; o.y += (v - o.v) * dt;
        if (!o.hit && Math.abs(o.x - this.x) < 40 && Math.abs(o.y - this.y) < 74 && this.invuln <= 0) { o.hit = 1; smp("metal", 0.6); smp("punch", 0.4, 0.7); this.burst(this.x, this.y - 30, "#ff4d6d", 14); this.hurt(); if (this.state !== "play") return; }
        if (!o.ok && o.y > this.y + 80) { o.ok = 1; if (!o.hit) { this.add(1); smp("swish", 0.15, 1.6); } }
        if (o.y > this.H + 100) this.cs.splice(i, 1); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i, o = this.off; rtile(c, "rc_grass", 0, 0, W, H, 128, o);
      var im = ART.rc_road; if (okImg(im)) { var t = 128, sw = im.naturalWidth, sh = im.naturalHeight, oy = o % t;
        for (var y = -t + oy; y < H; y += t) { c.drawImage(im, 0, 0, sw * 0.35, sh, this.rx, y, t * 0.35, t + 0.5); for (var x = this.rx + t * 0.35; x < this.rx + this.rw - t * 0.35; x += t * 0.3) c.drawImage(im, sw * 0.35, 0, sw * 0.3, sh, x, y, Math.min(t * 0.3, this.rx + this.rw - t * 0.35 - x) + 0.5, t + 0.5); c.drawImage(im, sw * 0.65, 0, sw * 0.35, sh, this.rx + this.rw - t * 0.35, y, t * 0.35, t + 0.5); } }
      c.fillStyle = "rgba(255,255,255,0.75)"; for (var l = 1; l < 3; l++) { var lx = this.rx + this.rw * l / 3; for (var y2 = -60 + (o % 80); y2 < H; y2 += 80) c.fillRect(lx - 3, y2, 6, 40); }
      for (var s = 0; s < 2; s++) for (var y3 = -200 + ((o + s * 170) % 340); y3 < H + 100; y3 += 340) { art(c, s ? "rc_tree_large" : "rc_tree_small", s ? this.rx + this.rw + 30 : this.rx - 26, y3, s ? 70 : 50); }
      for (i = 0; i < this.cs.length; i++) { var q = this.cs[i]; art(c, q.k, q.x, q.y, 56, null, Math.PI + (q.hit ? 0.4 : 0)); }
      c.globalAlpha = this.fadeA(); art(c, "rc_car_red_1", this.x, this.y, 58, null, this.tl); c.globalAlpha = 1;
      this.ghostDrag(this.y + 70, now);
    }
  });
  regD("autos", "Ruta", "Arrastrá tu auto rojo de costado y esquivá a los demás.", "#ff4d6d", Autos, "city");

  /* 8. Ladrillos: arrastrá la paleta y rompé todo */
  var BRK = ["pz_tred", "pz_tyellow", "pz_tgreen", "pz_tblue"];
  var Ladrillos = G("Ladrillos", { jz: true, real: true, ctl: "drag",
    init: function () { this.px = this.cx; this.py = this.H - this.pb - 70; this.pw = 120; this.wall(); this.serve(); },
    wall: function () { this.br = []; var cols = 6, bw = (this.W - 80) / cols, top = this.pt + 70; this.bw = bw; for (var r = 0; r < 5; r++) for (var q = 0; q < cols; q++) this.br.push({ x: 20 + bw * (q + 0.5), y: top + r * bw * 0.52, k: BRK[r % 4] }); },
    serve: function () { this.bx = this.px; this.by = this.py - 30; this.vx = 0; this.vy = 0; this.wait = 0.6; },
    drag: function (x) { this.px = clamp(x, this.pw / 2 + 6, this.W - this.pw / 2 - 6); },
    step: function (dt) {
      var sp = 470 * (1 + Math.min(0.6, this.t * 0.006)), i;
      if (this.wait > 0) { this.wait -= dt; this.bx = this.px; this.by = this.py - 30; if (this.wait <= 0) { var a = rnd(-0.5, 0.5); this.vx = Math.sin(a) * sp; this.vy = -Math.cos(a) * sp; } return; }
      var m = Math.hypot(this.vx, this.vy); this.vx *= sp / m; this.vy *= sp / m;
      var steps = 3; for (var s = 0; s < steps; s++) { this.bx += this.vx * dt / steps; this.by += this.vy * dt / steps;
        if (this.bx < 14) { this.bx = 14; this.vx = Math.abs(this.vx); smp("click", 0.2); } if (this.bx > this.W - 14) { this.bx = this.W - 14; this.vx = -Math.abs(this.vx); smp("click", 0.2); } if (this.by < this.pt + 20) { this.by = this.pt + 20; this.vy = Math.abs(this.vy); smp("click", 0.2); }
        if (this.vy > 0 && this.by > this.py - 22 && this.by < this.py + 6 && Math.abs(this.bx - this.px) < this.pw / 2 + 12) { var off = (this.bx - this.px) / (this.pw / 2); var a2 = clamp(off, -1, 1) * 1.05; this.vx = Math.sin(a2) * sp; this.vy = -Math.cos(a2) * sp; smp("plate", 0.35, 1.2); }
        for (i = this.br.length - 1; i >= 0; i--) { var b = this.br[i], hw = this.bw / 2, hh = this.bw * 0.25; if (Math.abs(this.bx - b.x) < hw + 10 && Math.abs(this.by - b.y) < hh + 10) { this.br.splice(i, 1); if (Math.abs(this.bx - b.x) / hw > Math.abs(this.by - b.y) / hh) this.vx = -this.vx; else this.vy = -this.vy; smp("glass", 0.35, 0.9 + Math.random() * 0.3); this.good(1, b.x, b.y, false); this.burst(b.x, b.y, ["#ff4d6d", "#ffd23f", "#3ddc84", "#4aa3ff"][BRK.indexOf(b.k)], 8); break; } } }
      if (!this.br.length) { smp("confirm", 0.5); this.add(3); this.wall(); this.serve(); }
      if (this.by > this.H + 20) { smp("error", 0.4); this.hurt(); if (this.state !== "play") return; this.serve(); }
    },
    draw: function (now) {
      var c = this.ctx, W = this.W, H = this.H, i; rbg(c, "bg_colordesert", W, H, 0, "#f4e1b0"); c.fillStyle = "rgba(40,20,60,0.35)"; c.fillRect(0, 0, W, H);
      for (i = 0; i < this.br.length; i++) { var b = this.br[i]; art(c, b.k, b.x, b.y, this.bw - 4, this.bw * 0.5 - 2); }
      art(c, "pz_paddle_01", this.px, this.py, this.pw, 26); art(c, "pz_ball", this.bx, this.by, 26);
      this.ghostDrag(this.py + 40, now);
    }
  });
  regD("ladrillos", "Ladrillos", "Arrastrá la paleta de costado y rompé todos los ladrillos con la pelota.", "#4aa3ff", Ladrillos, "arcade");
