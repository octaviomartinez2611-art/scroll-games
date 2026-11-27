  /* ok33: racha de juegos */
  var META = 8;
  function metaPaint(g) {
    var hd = g.el && g.el.score && g.el.score.closest(".hud"); if (!hd) return;
    var m = hd.querySelector(".meta"), r = hd.querySelector(".racha"), i;
    if (m) { if (m.children.length !== META) { m.innerHTML = ""; for (i = 0; i < META; i++) m.appendChild(document.createElement("i")); } var n = g.state === "ready" ? 0 : Math.min(META, g.score); for (i = 0; i < META; i++) m.children[i].className = i < n ? "on" : ""; }
    if (r) { var ch = P.chain || 0; if (g._broke) { r.className = "racha rota"; r.textContent = "Racha " + g._broke; } else { r.className = "racha" + (ch > 0 ? " on" : "") + (ch >= 5 ? " hot" : ""); r.textContent = "Racha " + ch; } }
  }
  var mhud0 = Game.prototype.hud; Game.prototype.hud = function () { mhud0.apply(this, arguments); try { metaPaint(this); } catch (e) {} };
  Game.prototype.win = function () {
    if (this.state !== "play" || this._won) return; this._won = true;
    P.chain = (P.chain || 0) + 1; if (P.chain > (P.chainBest || 0)) P.chainBest = P.chain;
    var bonus = 3 + P.chain * 2; P.xp = (P.xp || 0) + bonus; var wk0 = weekKey(); if (!P.wk || P.wk.k !== wk0) P.wk = { k: wk0, p: 0 }; P.wk.p += bonus;
    this.juice = true; var cols = ["#ff4d6d", "#ffd23f", "#3ddc84", "#4dc3ff", "#c77dff"]; for (var i = 0; i < 5; i++) this.burst(this.cx + rnd(-90, 90), this.cy + rnd(-140, 60), cols[i], 16);
    this._winAt = performance.now(); try { S.rec(); } catch (e) {} vib([40, 50, 40, 50, 90]);
    this.end();
    var r = this.el.score.closest(".hud").querySelector(".racha"); if (r) { r.classList.remove("pop"); void r.offsetWidth; r.classList.add("pop"); }
  };
  var mgood0 = Game.prototype.good; Game.prototype.good = function () { mgood0.apply(this, arguments); if (this.state === "play" && this.score >= META) this.win(); };
  var madd0 = Game.prototype.add; Game.prototype.add = function () { madd0.apply(this, arguments); if (this.state === "play" && this.score >= META) this.win(); };
  var mend0 = Game.prototype.end; Game.prototype.end = function () { if (this.state === "play" && !this._won) { if ((P.chain || 0) >= 2) this._broke = P.chain; P.chain = 0; } return mend0.apply(this, arguments); };
  var mreset0 = Game.prototype.reset; Game.prototype.reset = function () { this._won = false; this._broke = 0; this._winAt = 0; return mreset0.apply(this, arguments); };
  var mtap0 = Game.prototype.tap; Game.prototype.tap = function () { if (this.state === "over" && this._won) return; return mtap0.apply(this, arguments); };
  var mramp0 = Game.prototype.ramp; Game.prototype.ramp = function () { var r = mramp0.apply(this, arguments); if (this.noRamp) return r; return r * (1 + Math.min(0.4, (P.chain || 0) * 0.04)); };
  var mrender0 = Game.prototype.render; Game.prototype.render = function (now) {
    mrender0.call(this, now); if (!this._won || !this._winAt) return; var k = (performance.now() - this._winAt) / 700; if (k > 1) return;
    var c = this.ctx, d = this.cv.width / this.W; c.save(); c.setTransform(d, 0, 0, d, 0, 0); var e = 1 - Math.pow(1 - Math.min(1, k * 1.6), 3), r = 60 * e;
    c.globalAlpha = k < 0.75 ? 1 : (1 - k) / 0.25; c.fillStyle = "#ffd23f"; c.beginPath(); c.arc(this.cx, this.cy, r, 0, TAU); c.fill();
    c.strokeStyle = "#17121f"; c.lineWidth = 12 * e; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(this.cx - 26 * e, this.cy); c.lineTo(this.cx - 6 * e, this.cy + 20 * e); c.lineTo(this.cx + 28 * e, this.cy - 22 * e); c.stroke(); c.restore();
  };
