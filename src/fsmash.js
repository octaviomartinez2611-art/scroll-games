  /* ---------- Latas (16/11: lo que más engancha ahora: romper cosas con física de verdad) ----------
     Tocás donde querés tirar: la pelota sale derecho hacia ese punto (pasa por delante del estante, como tirada desde donde estás parado) y las latas vuelan con física real (matter.js).
     Cada lata que cae del estante es un punto. Si tirás todas, festejo y pirámide más grande; si se acaban las pelotas, perdés una vida. */
  var CAN_COLS = ["#ff4d6d", "#ffd23f", "#3ddc84", "#ff9f1c", "#c77dff", "#ff5fd2"];
  function drawCan(c, w, h, col) {
    fillR(c, -w / 2, -h / 2, w, h, 5, col);
    c.fillStyle = "rgba(255,255,255,0.85)"; c.fillRect(-w / 2, -h * 0.14, w, h * 0.28);
    c.fillStyle = col; c.fillRect(-w / 2, -h * 0.04, w, h * 0.08);
    c.fillStyle = "rgba(0,0,0,0.22)"; c.fillRect(-w / 2, -h / 2, w, 5); c.fillRect(-w / 2, h / 2 - 5, w, 5);
  }
  var Smash = G("Smash", {
    noRamp: true,
    init: function () { this.lvl = 1; this.tries = 0; this.build(); },
    build: function () {
      var M = Matter, W = this.W, H = this.H;
      if (this.eng) M.Engine.clear(this.eng);
      var e = this.eng = M.Engine.create({ positionIterations: 10, velocityIterations: 8 }); e.gravity.y = 1.1;
      var rows = Math.min(5, 2 + this.lvl), cw = 30, ch = 44, top = this.pt + (H - this.pt - this.pb) * 0.40;
      this.shY = top; this.shW = rows * (cw + 2) + 26; this.shX = this.cx;
      this.shelf = M.Bodies.rectangle(this.shX, top + 9, this.shW, 18, { isStatic: true, friction: 0.9, collisionFilter: { category: 2 } });
      M.Composite.add(e.world, this.shelf);
      this.cans = [];
      for (var r = 0; r < rows; r++) {
        var n = rows - r, y = top - ch / 2 - r * ch - 0.5;
        for (var i = 0; i < n; i++) {
          var x = this.shX + (i - (n - 1) / 2) * (cw + 2);
          var b = M.Bodies.rectangle(x, y, cw, ch, { friction: 0.6, frictionStatic: 1, restitution: 0.15, density: 0.0009, chamfer: { radius: 3 } });
          b.col = CAN_COLS[(r * 3 + i) % CAN_COLS.length]; b.down = false; this.cans.push(b);
        }
      }
      M.Composite.add(e.world, this.cans);
      this.balls = rows + 1; this.ball = null; this.lastT = -9; this.wait = 0; this.clearT = 0; this.left = this.cans.length;
      var self = this;
      M.Events.on(e, "collisionStart", function (ev) {
        for (var k = 0; k < ev.pairs.length; k++) {
          var p = ev.pairs[k], bl = self.ball && (p.bodyA === self.ball || p.bodyB === self.ball) ? self.ball : null;
          if (!bl) continue; var other = p.bodyA === bl ? p.bodyB : p.bodyA;
          if (!bl.hit) { bl.hit = true; if (other.col) { var sp = Math.hypot(bl.velocity.x, bl.velocity.y); self.burst(other.position.x, other.position.y, other.col, 10); self._hs = Math.max(self._hs || 0, 0.06); self._sk = self._sk0 = 0.16; self._sa = 6; S.thump(sp > 18); sfx(1300, 0.06, "square", 0.05, 0.6); vib(12); } }
        }
      });
    },
    act: function (x, y) {
      if (this.balls <= 0 || this.clearT > 0 || this.t - this.lastT < 0.3) return;
      var M = Matter, sx = this.cx, sy = this.H - this.pb - 60, dx = x - sx, dy = y - sy, d = Math.hypot(dx, dy) || 1;
      if (this.ball) M.Composite.remove(this.eng.world, this.ball);
      var b = this.ball = M.Bodies.circle(sx, sy, 15, { density: 0.03, restitution: 0.3, friction: 0.2, frictionAir: 0, collisionFilter: { mask: 1 } });
      b.hit = false; M.Composite.add(this.eng.world, b); M.Body.setVelocity(b, { x: dx / d * 30, y: dy / d * 30 });
      this.balls--; this.lastT = this.t; this.wait = 1.6; sfx(260, 0.08, "triangle", 0.06, 1.8);
    },
    step: function (dt) {
      var M = Matter, e = this.eng, n = Math.max(1, Math.round(dt / (1 / 60)));
      for (var k = 0; k < n; k++) {
        var b = this.ball; if (b && !b.hit) M.Body.applyForce(b, b.position, { x: 0, y: -b.mass * e.gravity.y * e.gravity.scale });
        M.Engine.update(e, 1000 / 60);
      }
      for (var i = 0; i < this.cans.length; i++) {
        var c = this.cans[i];
        if (!c.down && c.position.y > this.shY + 40) { c.down = true; this.left--; this.good(1, c.position.x, Math.min(c.position.y, this.H - this.pb - 20), false); if (this.state !== "play") return; }
        if (c.position.y > this.H + 120) { M.Composite.remove(e.world, c); this.cans.splice(i, 1); i--; }
      }
      if (this.ball && this.ball.position.y > this.H + 100) { M.Composite.remove(e.world, this.ball); this.ball = null; }
      if (this.clearT > 0) { this.clearT -= dt; if (this.clearT <= 0) { this.lvl++; this.build(); } return; }
      if (this.left <= 0) { this.clearT = 0.9; this.add(3); S.perfect(); vib([20, 40, 30]); this.burst(this.shX, this.shY - 40, "#ffd23f", 18); this._sk = this._sk0 = 0.3; this._sa = 9; return; }
      if (this.balls <= 0) { this.wait -= dt; if (this.wait <= 0) { this.hurt(); if (this.state !== "play") return; this.build(); } }
    },
    draw: function (now) {
      var c = this.ctx, i;
      fillR(c, this.shX - this.shW / 2, this.shY, this.shW, 18, 4, "#b07a45");
      c.fillStyle = "#8a5a2e"; c.fillRect(this.shX - this.shW / 2 + 14, this.shY + 18, 12, this.H); c.fillRect(this.shX + this.shW / 2 - 26, this.shY + 18, 12, this.H);
      for (i = 0; i < this.cans.length; i++) { var b = this.cans[i]; c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle); drawCan(c, 30, 44, b.col); c.restore(); }
      if (this.ball) { var p = this.ball.position; c.save(); c.translate(p.x, p.y); c.rotate(this.ball.angle); dot(c, 0, 0, 15, "#fff"); c.strokeStyle = "#ff4d6d"; c.lineWidth = 2.5; c.beginPath(); c.arc(-10, 0, 9, -0.9, 0.9); c.stroke(); c.beginPath(); c.arc(10, 0, 9, Math.PI - 0.9, Math.PI + 0.9); c.stroke(); c.restore(); }
      for (i = 0; i < this.balls; i++) dot(c, this.cx - (this.balls - 1) * 17 + i * 34, this.H - this.pb - 60, 13, "#fff");
      if (!this.acts && this.balls > 0 && this.state === "play") this.ghost(this.shX, this.shY - 60, now);
    }
  });
  regD("smash", "Latas", "Tocá donde querés tirar la pelota. Tirá todas las latas del estante.", "#ff4d6d", Smash, "circus");
  if (typeof JUICE !== "undefined") JUICE.smash = 1;
