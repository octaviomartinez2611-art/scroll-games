# ok34 (27/11, "cero realista, no tenés imágenes"): juegos con dibujos y sonidos reales (Kenney, CC0).
# assets.py arma assets.js (imágenes y sonidos en base64); freal.js tiene los juegos con real: true,
# que se dibujan directo (sin escenario de formas ni base corrida 4 px).
def R34(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)

import subprocess as _sp
_sp.run(['python3', 'assets.py'], check=True)
_J = '  if (typeof JUICE !== "undefined") JUICE.smash = 1;\n'
R34(_J, _J + open('assets.js', encoding='utf-8').read() + '\n' + open('syn.js', encoding='utf-8').read() + '\n' + open('scenery.js', encoding='utf-8').read() + '\n' + open('freal.js', encoding='utf-8').read() + '\n' + open('freal2.js', encoding='utf-8').read() + '\n' + open('freal3.js', encoding='utf-8').read() + '\n' + open('freal4.js', encoding='utf-8').read() + '\n' + open('freal5.js', encoding='utf-8').read() + '\n' + open('freal6.js', encoding='utf-8').read() + '\n' + open('freal7.js', encoding='utf-8').read() + '\n' + ''.join(open(f, encoding='utf-8').read() + '\n' for f in sorted(__import__('glob').glob('fg[0-9]*.js'))))
R34('''    c.clearRect(0, 0, this.W, this.H); decor(c, this);
    layers(this.cv.width, this.cv.height);''', '''    c.clearRect(0, 0, this.W, this.H);
    if (this.real) { c.save(); try { this.draw(now); } finally { c.restore(); c.globalAlpha = 1; } } else { decor(c, this);
    layers(this.cv.width, this.cv.height);''')
R34('''c.drawImage(TMP, 0, Math.round(4 * d)); c.drawImage(LAY, 0, 0); c.restore();
''', '''c.drawImage(TMP, 0, Math.round(4 * d)); c.drawImage(LAY, 0, 0); c.restore(); }
''')
print('ok34')
# pedirle al navegador que no borre lo guardado (iPhone/Android pueden limpiar el almacenamiento de las páginas)
R34('  function save() {', '  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}\n  function save() {')
R34('  var MENOS = [', open('freal5b.js', encoding='utf-8').read() + '  var MENOS = [')
