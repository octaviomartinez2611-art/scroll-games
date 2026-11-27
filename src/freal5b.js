  /* Bolos con dibujos reales (va después de fnew2.js, donde se define Bolos) */
  Bolos.prototype.real = true;
  Bolos.prototype.draw = function (now) {
    var c = this.ctx, W = this.W, H = this.H, i; rtile(c, "sg_bg_wood", 0, 0, W, H, 110);
    var lx = 20, lw = W - 100; c.fillStyle = "#3a2a20"; c.fillRect(lx - 10, this.pt + 30, 14, H); c.fillRect(lx + lw - 4, this.pt + 30, 14, H);
    rtile(c, "ph_wood_box", lx + 4, this.pt + 30, lw - 8, H, 90); c.fillStyle = "rgba(255,240,210,0.25)"; c.fillRect(lx + 4, this.pt + 30, lw - 8, H);
    c.fillStyle = "#ff4d6d"; for (i = 0; i < 5; i++) { var ax = lx + 30 + i * (lw - 60) / 4; c.beginPath(); c.moveTo(ax, H - this.pb - 150); c.lineTo(ax - 7, H - this.pb - 136); c.lineTo(ax + 7, H - this.pb - 136); c.fill(); }
    for (i = 0; i < this.pins.length; i++) { var p = this.pins[i]; if (p.down && p.position.y < 0) continue; c.globalAlpha = p.down ? 0.5 : 1; c.fillStyle = "rgba(0,0,0,0.18)"; c.beginPath(); c.arc(p.position.x + 3, p.position.y + 4, 12, 0, TAU); c.fill(); dot(c, p.position.x, p.position.y, 12, "#ffffff"); c.strokeStyle = "#ff4d6d"; c.lineWidth = 3; c.beginPath(); c.arc(p.position.x, p.position.y, 7, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    var bx = this.ball ? this.ball.position.x : this.cx - 20, by = this.ball ? this.ball.position.y : this.H - this.pb - 70;
    if (this.ball || (this.throws > 0 && this.wait <= 0)) { dot(c, bx, by, 19, "#5b2a86"); dot(c, bx - 6, by - 6, 6, "#7b45ad"); dot(c, bx - 4, by - 7, 3, "#1c0f2a"); dot(c, bx + 5, by - 6, 3, "#1c0f2a"); dot(c, bx + 1, by + 2, 3, "#1c0f2a"); }
    for (i = 0; i < this.throws; i++) dot(c, 34 + i * 22, this.H - this.pb - 30, 7, "#5b2a86");
    this.ghost(this.cx - 20, this.pt + 140, now);
  };

  /* Torre (grúa con física) con dibujos reales */
  Torre.prototype.real = true;
  Torre.prototype.draw = function (now) {
    var c = this.ctx, W = this.W, H = this.H, i, h = this.hook(), BK = ["ph_wood_beam", "ph_stone_beam", "ph_glass_beam"];
    rbg(c, "pr_bg_colored_land", W, H, 0, "#cfeaf7"); c.fillStyle = "#8fd36b"; c.fillRect(0, this.gy + 20, W, H); for (var x = 0; x < W + 64; x += 64) art(c, "pr_grass", x + 32, this.gy + 52, 65);
    brick(c, "ph_stone_plank", this.cx - 20, this.gy + 10, 124, 22);
    for (i = 0; i < this.bk.length; i++) { var b = this.bk[i]; c.save(); c.translate(b.position.x, b.position.y); c.rotate(b.angle); art(c, BK[i % 3], 0, 0, 72, 40); c.restore(); }
    if (this.fall) { var f = this.fall; c.save(); c.translate(f.position.x, f.position.y); c.rotate(f.angle); art(c, BK[this.bk.length % 3], 0, 0, 72, 40); c.restore(); }
    c.fillStyle = "#ffb703"; c.fillRect(0, this.pt + 18, W, 14); c.fillStyle = "#3a3a46"; for (i = 0; i < W; i += 28) { c.beginPath(); c.moveTo(i, this.pt + 18); c.lineTo(i + 14, this.pt + 32); c.lineTo(i + 20, this.pt + 32); c.lineTo(i + 6, this.pt + 18); c.fill(); }
    c.strokeStyle = "#5d6570"; c.lineWidth = 3; c.beginPath(); c.moveTo(this.hx, this.pt + 30); c.lineTo(h.x, h.y); c.stroke(); c.fillStyle = "#5d6570"; c.fillRect(h.x - 10, h.y - 4, 20, 10);
    if (!this.fall && !this.wait) { art(c, BK[this.bk.length % 3], h.x, h.y + 28, 72, 40); this.ghost(this.cx - 20, this.gy - 40 - this.bk.length * 38, now); }
  };
