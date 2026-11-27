# Arma assets.js con los dibujos y sonidos de Kenney (CC0) metidos adentro de la página (data URIs).
import base64, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'kenney')
img, snd = [], []
for f in sorted(os.listdir(D)):
    p = os.path.join(D, f); b = base64.b64encode(open(p, 'rb').read()).decode()
    if f.endswith('.png'): img.append('"%s":"data:image/png;base64,%s"' % (f[:-4], b))
    elif f.endswith('.mp3'): snd.append('"%s":"%s"' % (f[2:-4], b))
js = '''  /* ---------- dibujos y sonidos reales (Kenney, CC0, src/kenney/) ---------- */
  var ART = {}; (function () { var D = {%s}; for (var k in D) { var im = new Image(); im.src = D[k]; ART[k] = im; } })();
  var SNDD = {%s}, SNDB = {};
  function okImg(im) { return im && im.complete && im.naturalWidth > 0; }
  function art(c, k, x, y, w, h, rot) { var im = ART[k]; if (!okImg(im)) return; if (h == null) h = w * im.naturalHeight / im.naturalWidth; if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); } else c.drawImage(im, x - w / 2, y - h / 2, w, h); }
  function smpLoad(k, cb) { if (SNDB[k]) { if (cb) cb(SNDB[k]); return; } if (!SNDD[k] || SNDB[k] === 0) return; SNDB[k] = 0;
    var bin = atob(SNDD[k]), u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    AC.decodeAudioData(u.buffer, function (b) { SNDB[k] = b; if (cb) cb(b); }, function () { delete SNDB[k]; }); }
  var smpWarm = false;
  function smp(k, vol, rate) {
    if (!P.sound) return; try { if (!AC) audioUp(); if (!AC) return; if (AC.state === "suspended") AC.resume();
      if (!smpWarm) { smpWarm = true; for (var q in SNDD) if (q !== k) smpLoad(q); }
      smpLoad(k, function (buf) { var s = AC.createBufferSource(), g = AC.createGain(); s.buffer = buf; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? 0.6 : vol; s.connect(g); g.connect(MG); s.start(); });
    } catch (e) {} }
''' % (','.join(img), ','.join(snd))
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets.js'), 'w', encoding='utf-8').write(js)
print('assets', len(img), 'img', len(snd), 'snd', len(js) // 1024, 'KB')
