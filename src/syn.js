  /* ---------- sonidos armados en el momento (agua, viento, motor, chisporroteo...) ---------- */
  var NBUF = null;
  function noiseB() { if (!NBUF) { NBUF = AC.createBuffer(1, AC.sampleRate * 1.5, AC.sampleRate); var d = NBUF.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return NBUF; }
  function synOK() { if (!P.sound) return false; try { if (!AC) audioUp(); if (!AC) return false; if (AC.state === "suspended") AC.resume(); return true; } catch (e) { return false; } }
  /* ruido filtrado con envolvente: f0→f1 frecuencia del filtro, dur segundos */
  function nz(vol, dur, type, f0, f1, q, att) {
    var t = AC.currentTime, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noiseB(); s.loop = true;
    f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); f.Q.value = q || 1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (att || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(MG); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function tn(vol, dur, type, f0, f1, att) {
    var t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (att || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(MG); o.start(t); o.stop(t + dur + 0.05);
  }
  function syn(k, v, r) {
    if (!synOK()) return; v = v == null ? 0.5 : v; r = r || 1;
    try {
      if (k === "splash") { nz(v, 0.45, "lowpass", 3500 * r, 300, 0.7, 0.005); nz(v * 0.6, 0.25, "bandpass", 900 * r, 2400, 2); }
      else if (k === "drip") { tn(v, 0.12, "sine", 900 * r, 1800 * r); }
      else if (k === "whoosh") { nz(v, 0.3, "bandpass", 400 * r, 2200 * r, 1.4, 0.12); }
      else if (k === "wind") { nz(v, 0.8, "bandpass", 500 * r, 900 * r, 0.8, 0.3); }
      else if (k === "sizzle") { nz(v * 0.6, 0.6, "highpass", 3000, 5000, 0.5, 0.05); }
      else if (k === "crowd") { nz(v, 1.2, "bandpass", 700, 1100, 0.6, 0.25); nz(v * 0.5, 1.0, "bandpass", 1600, 1300, 1.5, 0.3); }
      else if (k === "thud") { tn(v, 0.22, "sine", 140 * r, 45); nz(v * 0.4, 0.08, "lowpass", 800, 200, 1); }
      else if (k === "crack") { nz(v, 0.12, "highpass", 2000 * r, 900, 1, 0.002); tn(v * 0.5, 0.08, "square", 300 * r, 80); }
      else if (k === "squeak") { tn(v * 0.5, 0.14, "sine", 1500 * r, 2600 * r); }
      else if (k === "chirp") { tn(v * 0.4, 0.08, "sine", 2400 * r, 3800 * r); setTimeout(function () { try { tn(v * 0.35, 0.08, "sine", 2600 * r, 4000 * r); } catch (e) {} }, 90); }
      else if (k === "buzz") { tn(v * 0.25, 0.25, "sawtooth", 180 * r, 200 * r, 0.03); }
      else if (k === "honk") { tn(v * 0.3, 0.25, "square", 330 * r, 320 * r, 0.01); tn(v * 0.25, 0.25, "square", 415 * r, 405 * r, 0.01); }
      else if (k === "rumble") { nz(v, 0.9, "lowpass", 220, 60, 0.7, 0.05); }
      else if (k === "boing") { tn(v * 0.5, 0.3, "sine", 180 * r, 520 * r); }
      else if (k === "ding") { tn(v * 0.4, 0.6, "sine", 1320 * r, 1300 * r); tn(v * 0.2, 0.6, "sine", 2640 * r, 2600 * r); }
      else if (k === "slurp") { tn(v * 0.4, 0.18, "sine", 300 * r, 900 * r); nz(v * 0.3, 0.15, "bandpass", 1200, 600, 3); }
      else if (k === "zap") { tn(v * 0.3, 0.15, "sawtooth", 1400 * r, 200 * r); }
      else if (k === "ice") { tn(v * 0.3, 0.25, "triangle", 2200 * r, 1800 * r); nz(v * 0.3, 0.2, "highpass", 5000, 3000, 2); }
      else if (k === "engine") { tn(v * 0.3, 0.4, "sawtooth", 70 * r, 110 * r, 0.05); }
      else if (k === "flap") { nz(v, 0.09, "bandpass", 700 * r, 400, 1.2, 0.01); }
      else if (k === "bark") { tn(v * 0.5, 0.12, "sawtooth", 520 * r, 260 * r, 0.005); nz(v * 0.5, 0.12, "bandpass", 1100 * r, 600, 2, 0.005); setTimeout(function () { try { tn(v * 0.45, 0.1, "sawtooth", 480 * r, 240 * r, 0.005); nz(v * 0.4, 0.1, "bandpass", 1000 * r, 600, 2, 0.005); } catch (e) {} }, 160); }
      else if (k === "moo") { tn(v * 0.4, 0.9, "sawtooth", 150 * r, 115 * r, 0.15); tn(v * 0.2, 0.9, "triangle", 300 * r, 230 * r, 0.15); }
      else if (k === "whistle") { tn(v * 0.35, 0.35, "square", 2300 * r, 2350 * r, 0.01); tn(v * 0.2, 0.35, "sine", 2600 * r, 2500 * r, 0.01); }
      else if (k === "snore") { nz(v, 0.9, "bandpass", 180 * r, 260 * r, 2, 0.4); }
      else if (k === "rope") { nz(v, 0.18, "bandpass", 300 * r, 1500 * r, 2, 0.06); }
      else if (k === "step") { nz(v, 0.06, "lowpass", 900 * r, 200, 1, 0.003); }
      else if (k === "piano") { tn(v * 0.5, 1.1, "triangle", r, r * 0.998, 0.004); tn(v * 0.22, 0.6, "sine", r * 2, r * 1.996, 0.004); tn(v * 0.08, 0.3, "square", r, r, 0.002); }
      else if (k === "glassslide") { nz(v, 0.4, "bandpass", 2400 * r, 1800 * r, 3, 0.02); }
      else if (k === "cheer") { syn("crowd", v); tn(v * 0.25, 0.5, "triangle", 660, 990, 0.05); }
    } catch (e) {}
  }
  /* sonido continuo (motor, viento, agua, chisporroteo): hay que llamar .set(vol, ritmo) en cada cuadro; si se deja de llamar se apaga solo */
  var SLOOPS = [];
  function synLoop(k) {
    var L = { k: k, last: 0, on: false, set: function (v, r) { if (!synOK()) return; if (!this.on) this.start(); this.last = performance.now(); var t = AC.currentTime; this.g.gain.setTargetAtTime(Math.max(0.0001, v), t, 0.05); if (this.o) this.o.frequency.setTargetAtTime((this.f0 || 60) * (r || 1), t, 0.05); if (this.f) this.f.frequency.setTargetAtTime((this.ff || 800) * (r || 1), t, 0.08); },
      start: function () { this.on = true; this.g = AC.createGain(); this.g.gain.value = 0.0001; this.g.connect(MG);
        if (k === "engine") { this.o = AC.createOscillator(); this.o.type = "sawtooth"; this.f0 = 55; this.f = AC.createBiquadFilter(); this.f.type = "lowpass"; this.ff = 600; this.o.connect(this.f); this.f.connect(this.g); this.o.start(); }
        else { this.s = AC.createBufferSource(); this.s.buffer = noiseB(); this.s.loop = true; this.f = AC.createBiquadFilter(); this.f.type = k === "sizzle" ? "highpass" : (k === "water" ? "lowpass" : "bandpass"); this.ff = k === "sizzle" ? 3500 : (k === "water" ? 900 : 600); this.f.Q.value = k === "wind" ? 0.7 : 0.5; this.s.connect(this.f); this.f.connect(this.g); this.s.start(); } SLOOPS.push(this); },
      stop: function () { if (!this.on) return; this.on = false; try { this.g.gain.setTargetAtTime(0.0001, AC.currentTime, 0.05); var self = this; setTimeout(function () { try { if (self.o) self.o.stop(); if (self.s) self.s.stop(); self.g.disconnect(); } catch (e) {} }, 300); } catch (e) {} var i = SLOOPS.indexOf(this); if (i >= 0) SLOOPS.splice(i, 1); } };
    return L;
  }
  setInterval(function () { var n = performance.now(); for (var i = SLOOPS.length - 1; i >= 0; i--) if (n - SLOOPS[i].last > 180) SLOOPS[i].stop(); }, 120);
  /* registrar un juego nuevo con su ayuda corta */
  function RG(id, name, how, acc, cls, scene, help) { regD(id, name, how, acc, cls, scene); if (help && typeof HELP !== "undefined") HELP[id] = help; }
