  /* ---------- ok36 (28/11): plataforma al nivel de TikTok ---------- */
  var IC36 = {
    like: '<svg viewBox="0 0 24 24"><path d="M12 21C12 21 3 15.5 3 9.2C3 6.3 5.2 4.5 7.6 4.5C9.5 4.5 11.1 5.6 12 7.2C12.9 5.6 14.5 4.5 16.4 4.5C18.8 4.5 21 6.3 21 9.2C21 15.5 12 21 12 21Z"/></svg>',
    save: '<svg viewBox="0 0 24 24"><path d="M6.6 3h10.8c.9 0 1.6.7 1.6 1.6V21l-7-4.7L5 21V4.6C5 3.7 5.7 3 6.6 3z"/></svg>',
    send: '<svg viewBox="0 0 24 24"><path d="M13.6 4.2v3.9C7.4 8.6 3.6 12.6 3 19.6c2-3.1 5.2-4.8 10.6-4.8v4l7.4-7.3z"/></svg>',
    help: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><path d="M9.5 9.4a2.6 2.6 0 1 1 3.6 2.4c-.8.4-1.1.9-1.1 1.7" fill="none" stroke="#000" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="17" r="1.35" fill="#000"/></svg>',
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12.5-7.5z"/></svg>',
    cup: '<svg viewBox="0 0 24 24"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4h-.4A5 5 0 0 1 13 14.9V18h3v3H8v-3h3v-3.1A5 5 0 0 1 8.4 12H8a4 4 0 0 1-4-4V5h3zm10 4v3a2 2 0 0 0 1-1.7V7zM7 7H6v1.3A2 2 0 0 0 7 10z"/></svg>',
    menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    grid: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1"/></svg>',
    bm: '<svg viewBox="0 0 24 24"><path d="M6.6 3.5h10.8c.6 0 1.1.5 1.1 1.1v15.6l-6.5-4.4-6.5 4.4V4.6c0-.6.5-1.1 1.1-1.1z"/></svg>',
    ht: '<svg viewBox="0 0 24 24"><path d="M12 20.5S3.5 15.2 3.5 9.3c0-2.6 2-4.3 4.2-4.3 1.8 0 3.3 1 4.3 2.6 1-1.6 2.5-2.6 4.3-2.6 2.2 0 4.2 1.7 4.2 4.3 0 5.9-8.5 11.2-8.5 11.2z"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><path d="M4 20l1.2-4A8 8 0 1 1 8.3 19z"/><path d="M9.2 8.6c.3-.6.9-.5 1.1 0l.5 1.3c.1.3 0 .6-.3.9l-.4.4c.5 1 1.3 1.8 2.3 2.3l.4-.4c.3-.3.6-.4.9-.3l1.3.5c.5.2.6.8 0 1.1-1.6 1-5.2-1.5-5.8-4.2-.1-.6-.1-1.2 0-1.6z" fill="#fff" stroke="none"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    share: '<svg viewBox="0 0 24 24"><path d="M12 15V3.5M7.5 8L12 3.5 16.5 8"/><path d="M5 12v7.5h14V12"/></svg>',
    no: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M6 6l12 12"/></svg>',
    addf: '<svg viewBox="0 0 24 24"><circle cx="10" cy="8" r="3.6"/><path d="M3.5 20c.6-3.7 3.1-5.6 6.5-5.6 1.3 0 2.5.3 3.5.8M18 13v6M15 16h6"/></svg>'
  };
  function hue36(s) { var h = 0; s = String(s || ""); for (var k = 0; k < s.length; k++) h = (h * 31 + s.charCodeAt(k)) % 360; return h; }
  function fmt36(n) { return n < 1000 ? String(n) : n < 1e6 ? (Math.round(n / 100) / 10).toString().replace(".", ",") + " mil" : (Math.round(n / 1e5) / 10).toString().replace(".", ",") + " M"; }
  var NAME2ID = {}; CATALOG.forEach(function (g) { NAME2ID[g.name] = g.id; });

  /* miniaturas: se dibuja el juego en un lienzo escondido y se guarda la imagen (como la portada de un video) */
  var THM36 = {}, THQ = [], thBox = null, thBusy = false;
  function thMake(cfg) {
    if (!thBox) { thBox = document.createElement("section"); thBox.className = "slide"; thBox.setAttribute("aria-hidden", "true"); thBox.style.cssText = "position:fixed;left:-3000px;top:0;width:360px;height:640px;pointer-events:none"; document.body.appendChild(thBox); }
    thBox.innerHTML = '<canvas></canvas><div class="hud"><div class="l"><span class="hearts">' + HEART + HEART + HEART + '</span><span class="lv"><b>Nv 1</b><i><s></s></i><em></em></span></div><div class="c"><span class="score">0</span><span class="best">Mejor 0</span></div><div></div></div>';
    thBox.style.background = themeFor(cfg).bg;
    var g = new cfg.ctor(thBox, cfg); g.render(performance.now());
    var c = document.createElement("canvas"); c.width = 216; c.height = 384; var x = c.getContext("2d"); x.fillStyle = themeFor(cfg).bg; x.fillRect(0, 0, 216, 384); x.drawImage(g.cv, 0, 0, 216, 384);
    try { g.cv.width = g.cv.height = 1; } catch (e) {}
    return c.toDataURL("image/jpeg", 0.78);
  }
  function thRun() {
    thBusy = false; if (!THQ.length) return;
    var it = THQ.shift(), id = it[0];
    if (THM36[id] === undefined && byId[id]) { try { THM36[id] = thMake(byId[id]); } catch (e) { THM36[id] = ""; } }
    var u = THM36[id] || ""; it[1](u);
    for (var k = THQ.length - 1; k >= 0; k--) if (THQ[k][0] === id) { THQ[k][1](u); THQ.splice(k, 1); }
    if (THQ.length) { thBusy = true; setTimeout(thRun, view === "play" ? 250 : 8); }
  }
  function thumb(id, cb) { if (THM36[id] !== undefined) { cb(THM36[id]); return; } THQ.push([id, cb]); if (!thBusy) { thBusy = true; setTimeout(thRun, 16); } }
  var thObs = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (!e.isIntersecting) return; var el = e.target; thObs.unobserve(el); thumb(el.dataset.th, function (u) { if (u) el.style.backgroundImage = "url(" + u + ")"; }); });
  }, { rootMargin: "200px" }) : null;
  function thLater(el, id) { el.dataset.th = id; el.classList.add("thm"); if (THM36[id]) { el.style.backgroundImage = "url(" + THM36[id] + ")"; return; } if (thObs) thObs.observe(el); else thumb(id, function (u) { if (u) el.style.backgroundImage = "url(" + u + ")"; }); }

  /* feed: nombre + qué hacer abajo a la izquierda, como el texto de un video */
  function capFor(sl) {
    if (!sl || sl.querySelector(".cap2")) return; var cfg = sl.cfg, gn = sl.querySelector(".gname"), daily = gn && /^Desafío de hoy/.test(gn.textContent);
    var cap = document.createElement("div"); cap.className = "cap2";
    var hp = HELP[cfg.id], line = hp ? hp[0] : String(cfg.how || "").split(". ")[0].replace(/\.$/, "");
    cap.innerHTML = (daily ? '<em class="tag">Desafío de hoy</em>' : "") + '<b></b><div class="ds"><span></span><em class="more" hidden>más</em></div><div class="rv" hidden></div>';
    cap.querySelector("b").textContent = cfg.name; cap.querySelector(".ds span").textContent = line;
    // tocar el nombre o la descripción abre la ayuda (la descripción no entra entera)
    [cap.querySelector("b"), cap.querySelector(".ds")].forEach(function (el) {
      el.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      el.addEventListener("click", function (e) { e.stopPropagation(); if (slides[activeIdx()] === sl) $("rHelp").click(); });
    });
    sl.appendChild(cap);
    requestAnimationFrame(function () { var s2 = cap.querySelector(".ds span"); cap.querySelector(".more").hidden = !(s2.scrollWidth > s2.clientWidth + 1); });
  }
  function capRival(sl) {
    if (!sl) return; var rv = sl.querySelector(".cap2 .rv"); if (!rv) return; var id = sl.cfg.id, ra = rankFor(id), top = null, k;
    for (k = 0; k < ra.length; k++) if (!ra[k].me && ra[k].best > 0) { top = ra[k]; break; }
    var mine = P.best[id] || 0, txt = top ? "Récord de " + top.name + ": " + top.best : mine > 0 ? "Tu récord: " + mine : "";
    rv.hidden = !txt; if (txt) { rv.innerHTML = IC36.cup; var t = document.createElement("span"); t.textContent = txt; rv.appendChild(t); }
  }
  addSlide = (function (o) { return function (cfg) { o.call(this, cfg); capFor(slides[slides.length - 1]); }; })(addSlide);
  slides.forEach(capFor);

  /* barra de la derecha: los íconos de siempre (contorno) con el nombre de cada uno abajo (29/11: "estaba bien como antes, poné los nombres") */
  [["rLike", "Me gusta"], ["rSave", "Guardar"], ["rSend", "Enviar"], ["rHelp", "Ayuda"]].forEach(function (q) { var s = $(q[0]).querySelector("span"); if (s) s.textContent = q[1]; });
  function railCounts() {
    var a = clamp(activeIdx(), 0, N - 1), sl = slides[a]; if (!sl) return;
    capRival(sl);
  }
  syncRail = (function (o) { return function () { o.apply(this, arguments); railCounts(); }; })(syncRail);
  var rc36 = -1; setInterval(function () { var a = activeIdx(); if (a !== rc36 && view === "play") { rc36 = a; railCounts(); } }, 300);

  /* barra de abajo con palabras */
  [].forEach.call(document.querySelectorAll(".tab"), function (t) { var l = document.createElement("span"); l.className = "tl"; l.textContent = { play: "Inicio", friends: "Amigos", profile: "Perfil" }[t.dataset.v] || ""; t.appendChild(l); });

  /* hojas: cruz arriba, tocar afuera cierra */
  function sheetX(sh) { var c = sh.querySelector(".card"); if (!c || c.querySelector(".shx")) return; var x = document.createElement("button"); x.className = "shx"; x.setAttribute("aria-label", "Cerrar"); x.innerHTML = IC36.x; x.onclick = function () { closeSheets(); }; c.appendChild(x); sh.addEventListener("click", function (e) { if (e.target === sh) closeSheets(); }); }
  $("sdT").textContent = "Enviar a";

  /* compartir: copiar link, compartir y "No me interesa" (lo saca del feed, como en TikTok) */
  var shAct = document.createElement("div"); shAct.className = "shact";
  function actBtn(ic, lbl, red, fn) { var b = document.createElement("button"); b.innerHTML = '<i' + (red ? ' class="red"' : '') + '>' + ic + '</i><span></span>'; b.querySelector("span").textContent = lbl; b.onclick = fn; shAct.appendChild(b); return b; }
  function curId() { var sl = slides[activeIdx()]; return sl && sl.cfg.id; }
  var SITE = "https://swipe-arcade-juegos.netlify.app/";
  function linkOf(id) { return SITE + "#" + id.replace(/_/g, "-"); }
  function shareTxt(id) { var g = byId[id]; return "Jugá a " + (g ? g.name : "esto") + " en Toki: " + linkOf(id); }
  // el link a la vista y ya marcado, por si el teléfono no deja copiar solo
  var shLink = document.createElement("div"); shLink.className = "shlink"; shLink.hidden = true; shLink.innerHTML = '<input readonly aria-label="Link del juego">';
  var shIn = shLink.querySelector("input"); shIn.addEventListener("focus", function () { shIn.select(); });
  function copyTxt(u, done) {
    var fall = function () { var ok = false; try { shLink.hidden = false; shIn.value = u; shIn.focus(); shIn.select(); shIn.setSelectionRange(0, u.length); ok = document.execCommand("copy"); } catch (e) {} done(ok); };
    try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(u).then(function () { done(true); }, fall); return; } } catch (e) {}
    fall();
  }
  var cpB = actBtn(IC36.link, "Copiar link", false, function () {
    var u = linkOf(curId()), sp = cpB.querySelector("span");
    copyTxt(u, function (ok) { sp.textContent = ok ? "Copiado" : "Copialo abajo"; setTimeout(function () { sp.textContent = "Copiar link"; }, 1800); });
  });
  var waB = document.createElement("a"); waB.className = "shbtn"; waB.target = "_blank"; waB.rel = "noopener"; waB.innerHTML = '<i class="wa">' + IC36.wa + '</i><span>WhatsApp</span>'; shAct.appendChild(waB);
  $("rSend").addEventListener("click", function () { var id = curId(); if (id) waB.href = "https://wa.me/?text=" + encodeURIComponent(shareTxt(id)); shLink.hidden = true; });
  actBtn(IC36.no, "No me interesa", false, function () {
    var a = activeIdx(), id = curId(); if (!id) return; P.ni = P.ni || {}; P.ni[id] = 1; save(); closeSheets();
    trimAfter(a); fillFeed(a); setTimeout(function () { feed.scrollTo({ top: (a + 1) * feed.clientHeight, behavior: "smooth" }); }, 80);
  });
  $("sendList").parentNode.insertBefore(shAct, $("sendCancel"));
  $("sendList").parentNode.insertBefore(shLink, $("sendCancel"));
  // 29/11: DOS botones. "Enviar" = mandarlo a un amigo dentro de Toki (la hoja de siempre).
  // "Compartir" = el menú para compartir del teléfono (el de iPhone: WhatsApp, Instagram, mensajes…).
  var rShare = document.createElement("button"); rShare.id = "rShare"; rShare.setAttribute("aria-label", "Compartir");
  rShare.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 14.5V3.5M7.5 8L12 3.5 16.5 8"/><path d="M6 11H5v9.5h14V11h-1"/></svg><span>Compartir</span>';
  $("rSend").parentNode.insertBefore(rShare, $("rHelp"));
  rShare.addEventListener("click", function () {
    var id = curId(); if (!id) return;
    var fallback = function () { $("rSend").click(); $("sdT").textContent = "Compartir"; };
    try { if (navigator.share) { navigator.share({ title: "Toki", text: shareTxt(id), url: linkOf(id) }).catch(function (er) { if (!er || er.name !== "AbortError") fallback(); }); return; } } catch (er) {}
    fallback();
  });
  $("rSend").addEventListener("click", function () { $("sdT").textContent = "Enviar a"; });

  /* ajustes en su propia hoja (como el menú de TikTok) */
  var setSh = document.createElement("div"); setSh.className = "sheet"; setSh.id = "setSheet"; setSh.hidden = true;
  setSh.innerHTML = '<div class="card" role="dialog" aria-modal="true" aria-labelledby="stT"><h2 id="stT">Ajustes</h2></div>';
  $("sheet").parentNode.insertBefore(setSh, $("sheet"));
  closeSheets = (function (o) { return function () { o.apply(this, arguments); setSh.hidden = true; }; })(closeSheets);
  [$("sendSheet"), $("pickSheet"), setSh].forEach(sheetX);

  /* perfil como TikTok: arriba el nombre, números, botones, pestañas con íconos y grilla de juegos con su imagen */
  (function () {
    var pp = $("pProfile"), top = document.createElement("div"), lg = pp.querySelector(".brand svg");
    top.className = "ptop"; top.innerHTML = '<span class="pl"></span><h1 id="pHandle"></h1><button id="pMenu" aria-label="Ajustes">' + IC36.menu + '</button>';
    if (lg) top.querySelector(".pl").appendChild(lg);
    pp.insertBefore(top, pp.firstChild);
    var st = pp.querySelector(".stats"), fr = document.createElement("div"); fr.className = "stat"; fr.innerHTML = '<b id="stFr">0</b><span>Amigos</span>'; st.insertBefore(fr, st.firstChild);
    var sp = st.querySelectorAll(".stat span"); if (sp[2]) sp[2].textContent = "Días seguidos";
    var bt = document.createElement("div"); bt.className = "pbtns"; bt.innerHTML = '<button class="main" id="pEdit">Editar perfil</button><button class="ic" id="pAdd" aria-label="Agregar amigos">' + IC36.addf + '</button>';
    pp.insertBefore(bt, pp.querySelector(".tabs2"));
    var db = $("dailyBtn"), dn = $("dailyName"); db.innerHTML = ""; var dth = document.createElement("i"); dth.className = "dth thm"; var dtx = document.createElement("span"); dtx.className = "dtx"; dtx.innerHTML = "<span>Desafío de hoy</span>"; dtx.appendChild(dn); var go = document.createElement("span"); go.className = "go"; go.textContent = "Jugar";
    db.appendChild(dth); db.appendChild(dtx); db.appendChild(go); pp.insertBefore(db, bt.nextSibling);
    $("tabSaved").innerHTML = IC36.bm; $("tabSaved").setAttribute("aria-label", "Guardados"); $("tabLiked").innerHTML = IC36.ht; $("tabLiked").setAttribute("aria-label", "Me gusta");
    var card = setSh.querySelector(".card"), mv = [], n = $("tiles").nextSibling;
    while (n) { mv.push(n); n = n.nextSibling; }
    mv.forEach(function (el) { if (el !== db) card.appendChild(el); });
    $("pMenu").addEventListener("click", function () { setSh.hidden = false; });
    $("pEdit").addEventListener("click", function () { var ni = $("nameIn"); if (ni.readOnly) $("photoIn").click(); else { ni.focus(); ni.select(); } });
    $("pAdd").addEventListener("click", function () { setView("friends"); setTimeout(function () { var a = $("addIn"); if (a && !a.closest("[hidden]")) a.focus(); }, 60); });
    profTab = "saved";
  })();
  renderProfile = (function (o) {
    return function () {
      o.apply(this, arguments);
      var me = typeof ME !== "undefined" && ME ? "@" + ME : (P.name || "Jugador"), frs = typeof FR !== "undefined" && FR ? FR : (P.friends || []);
      $("pHandle").textContent = me; $("stFr").textContent = frs.length;
      ["Saved", "Liked"].forEach(function (k) { $("tab" + k).setAttribute("aria-selected", String(profTab === k.toLowerCase())); });
      thLater($("dailyBtn").querySelector(".dth"), dailyGame().id);
      var t = $("tiles"), ids; t.innerHTML = "";
      if (profTab === "played") ids = CATALOG.filter(function (g) { var s = P.st[g.id]; return (P.best[g.id] || 0) > 0 || (s && s.t > 4); }).sort(function (a, b) { return ((P.st[b.id] || {}).ls || 0) - ((P.st[a.id] || {}).ls || 0); });
      else { var set = profTab === "saved" ? P.saved : P.likes; ids = CATALOG.filter(function (g) { return set[g.id]; }); }
      if (!ids.length) { var e = document.createElement("p"); e.className = "empty"; e.style.gridColumn = "1 / -1"; e.textContent = profTab === "played" ? "Los juegos que juegues van a aparecer acá." : profTab === "saved" ? "Guardá juegos con el marcador y aparecen acá." : "Tocá el corazón en un juego y aparece acá."; t.appendChild(e); return; }
      ids.forEach(function (g) {
        var b = document.createElement("button"); b.className = "tile"; b.setAttribute("aria-label", g.name);
        var nm = document.createElement("b"); nm.textContent = g.name; b.appendChild(nm);
        var bs = P.best[g.id] || 0; if (bs) { var sm = document.createElement("small"); sm.innerHTML = IC36.play; sm.appendChild(document.createTextNode(String(bs))); b.appendChild(sm); }
        b.onclick = function () { goTo(g.id); }; t.appendChild(b); thLater(b, g.id);
      });
    };
  })(renderProfile);

  /* elegir juego para mandar: grilla con imágenes */
  $("chatGame").addEventListener("click", function () { [].forEach.call($("pickList").children, function (b) { var id = NAME2ID[b.textContent]; if (id) thLater(b, id); }); });

  /* chat: avatar arriba y el juego enviado con su imagen */
  var cav = document.createElement("span"); cav.className = "av cav"; $("chatName").parentNode.insertBefore(cav, $("chatName"));
  renderChat = (function (o) {
    return function () {
      o.apply(this, arguments);
      var nm = $("chatName").textContent || ""; cav.textContent = (nm[0] || "?").toUpperCase(); cav.style.setProperty("--h", hue36(nm));
      [].forEach.call($("msgs").querySelectorAll(".gcard"), function (c) {
        if (c.querySelector(".gth")) return; var b = c.querySelector("b"), id = b && NAME2ID[b.textContent]; if (!id) return;
        var th = document.createElement("div"); th.className = "gth"; var bb = document.createElement("b"); bb.textContent = b.textContent; th.appendChild(bb); c.insertBefore(th, c.firstChild); thLater(th, id);
      });
    };
  })(renderChat);
