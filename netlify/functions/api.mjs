// API de Swipe Arcade: cuentas (usuario + PIN), estado del jugador, amigos, mensajes y reportes.
// Todo se guarda en Netlify Blobs, con claves separadas para no pisar datos entre escrituras:
//   u/<usuario>              cuenta (salt + hash del PIN)
//   s/<token>                sesión
//   st/<usuario>             estado del jugador (algoritmo, likes, guardados, récords, foto)
//   f/<usuario>/<amigo>      amistad (una clave por lado, solo se crea cuando el otro acepta)
//   fr/<destino>/<origen>    pedido de amistad pendiente
//   m/<a~b>/<tiempo>-<rand>  un mensaje por clave (solo se agregan, nunca se reescriben)
//   lm/<a~b>                 el último mensaje de cada charla (se reescribe al enviar, para no listar todos los mensajes)
//   r/<tiempo>-<rand>        reporte de un mensaje
//   agg/trends               gustos de todos juntos (sin nombres), se recalcula cada 10 minutos
//   p/<usuario>              teléfonos suscriptos a avisos · pr/<usuario> último aviso del algoritmo · cfg/vapid clave de avisos
import { getStore } from "@netlify/blobs";
import { scrypt, randomBytes, timingSafeEqual, createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";
import { vapid, addSub, rmSub, pushTo } from "../lib/push.mjs";
import CAT from "../lib/catalog.mjs";

const NAME = /^[a-z0-9_.]{3,16}$/;
const J = (d, s = 200) => Response.json(d, { status: s });
// Un error nunca puede quedar silencioso ni trabar algo: se registra en la consola de Netlify (Functions → logs).
const log = (...a) => console.error("[api]", ...a);
const store = () => getStore({ name: "arcade", consistency: "strong" });
const hashPin = async (pin, salt) => (await scrypt(pin, salt, 32)).toString("hex");
const conv = (a, b) => (a < b ? a + "~" + b : b + "~" + a);
const rid = () => Date.now().toString().padStart(14, "0") + "-" + randomBytes(3).toString("hex");
const same = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && timingSafeEqual(x, y); };

// Límites por IP (no solo por usuario): así nadie puede bloquearle la cuenta a otro desde otra conexión,
// ni crear cuentas o probar PINs sin freno. Los topes son holgados porque varios compañeros pueden compartir IP (escuela).
// En Netlify confiamos en x-nf-client-connection-ip (lo pone el edge de Netlify, no spoofeable).
// Fuera de Netlify, usamos x-forwarded-for si TRUSTED_PROXY_COUNT está configurado (número de proxies de confianza).
// Si no hay proxy de confianza conocido (desarrollo local), usamos el primer IP de x-forwarded-for o x-real-ip como mejor esfuerzo.
// En producción sin proxy conocido, devolvemos "unknown" para no confiar en headers spoofeables (el límite por usuario sigue activo).
const ON_NETLIFY = process.env.NETLIFY === "true";
const TRUSTED_PROXY_COUNT = Number(process.env.TRUSTED_PROXY_COUNT) || 0;
const IS_DEV = process.env.NODE_ENV !== "production";
const ipOf = (req) => {
  if (ON_NETLIFY) {
    const ip = req.headers.get("x-nf-client-connection-ip");
    if (ip) return ip.trim().replace(/[^a-f0-9.:]/gi, "").slice(0, 45) || "unknown";
  }
  if (TRUSTED_PROXY_COUNT > 0) {
    const fwd = req.headers.get("x-forwarded-for") || "";
    const parts = fwd.split(",").map(s => s.trim()).filter(Boolean);
    if (parts.length >= TRUSTED_PROXY_COUNT) {
      const ip = parts[parts.length - TRUSTED_PROXY_COUNT];
      return ip.replace(/[^a-f0-9.:]/gi, "").slice(0, 45) || "unknown";
    }
  }
  // Fallback para desarrollo local: mejor esfuerzo con headers comunes
  if (IS_DEV) {
    const fwd = req.headers.get("x-forwarded-for") || "";
    const firstFwd = fwd.split(",")[0]?.trim();
    const realIp = req.headers.get("x-real-ip") || "";
    const ip = firstFwd || realIp;
    if (ip) return ip.replace(/[^a-f0-9.:]/gi, "").slice(0, 45) || "unknown";
  }
  return "unknown";
};
const WIN = 600000, REG_WIN = 3600000, LOGIN_IP_MAX = 40, REG_IP_MAX = 20;
const over = async (st, k, max, win) => { const f = await st.get(k, { type: "json" }); return !!f && f.n >= max && Date.now() - f.t < win; };
const bump = async (st, k, win) => { const f = await st.get(k, { type: "json" }), live = f && Date.now() - f.t < win; await st.setJSON(k, { n: live ? f.n + 1 : 1, t: live ? f.t : Date.now() }); };
// Las sesiones duran 30 días desde que se crean; pasado ese tiempo hay que volver a entrar con el PIN.
const SESSION_MS = 30 * 24 * 3600 * 1000;
// Barrido de sesiones vencidas (como mucho una vez por día, al entrar alguien) para que no se acumulen en el almacenamiento.
async function sweepSessions(st) {
  const g = await st.get("cfg/sweep", { type: "json" });
  if (g && Date.now() - g.t < 24 * 3600 * 1000) return;
  await st.setJSON("cfg/sweep", { t: Date.now() });
  const { blobs } = await st.list({ prefix: "s/" }), keys = blobs.slice(0, 2000).map((b) => b.key);
  for (let i = 0; i < keys.length; i += 20) await Promise.all(keys.slice(i, i + 20).map(async (k) => {
    const s = await st.get(k, { type: "json" }).catch(() => null);
    if (!s || !(Date.now() - s.t < SESSION_MS)) await st.delete(k).catch(() => {});
  }));
}
async function newSession(st, u) { await sweepSessions(st).catch(() => {}); const t = randomBytes(24).toString("hex"); await st.setJSON("s/" + t, { u, t: Date.now() }); return t; }
// La sesión también se guarda en una cookie (misma duración que en el servidor): así el navegador te recuerda aunque borre el almacenamiento de la página.
const COOKIE = (t) => "sa=" + t + "; Path=/; Max-Age=" + SESSION_MS / 1000 + "; HttpOnly; Secure; SameSite=Lax";
function tokenOf(req) {
  const h = req.headers.get("x-token");
  if (h) return h;
  const m = (req.headers.get("cookie") || "").match(/(?:^|;\s*)sa=([a-f0-9]{48})/);
  return m ? m[1] : "";
}
const withCookie = (d, t) => new Response(JSON.stringify(d), { status: 200, headers: { "content-type": "application/json", "set-cookie": COOKIE(t) } });
async function who(req, st) {
  const t = tokenOf(req);
  if (!/^[a-f0-9]{48}$/.test(t)) return null;
  const s = await st.get("s/" + t, { type: "json" });
  if (!s) return null;
  if (!(Date.now() - s.t < SESSION_MS)) { await st.delete("s/" + t).catch(() => {}); return null; }
  return s.u;
}
// Aprendizaje colectivo (como "a los que les gusta esto también les gusta…"):
// por cada jugador mira cuánto lo enganchó cada juego por vez que le apareció; con eso arma
// pop = qué tan bueno es cada juego para todos, y nb = juegos que les gustan a las mismas personas.
// Los números del estado los manda cada jugador: se limitan a rangos razonables para que nadie pueda inflar o hundir un juego.
const num = (v, max) => { v = Number(v); return Number.isFinite(v) ? Math.min(Math.max(v, 0), max) : 0; };
export function cleanSt(s) {
  s = s && typeof s === "object" ? s : {};
  const n = num(s.n, 1000), m = Math.max(n, 1); // k/r/nb/rec se suman como mucho una vez por aparición
  return { n, t: num(s.t, 3000), k: Math.min(num(s.k, 1000), m), r: Math.min(num(s.r, 1000), m), nb: Math.min(num(s.nb, 1000), m), rec: Math.min(num(s.rec, 1000), m) };
}
function engOf(s, likes, saved, id) {
  s = cleanSt(s);
  const n = Math.max(s.n || 0, (s.t > 2 || s.k > 0) ? 1 : 0); if (!n) return null;
  const e = Math.min(s.t || 0, 3000) / 40 + 0.8 * (s.r || 0) + 1.2 * (s.nb || 0) + 0.8 * (s.rec || 0) - 1.5 * (s.k || 0) + (likes[id] ? 4 : 0) + (saved[id] ? 6 : 0);
  return Math.min(e / n, 25); // tope por jugador y juego
}
function computeTrends(states) {
  const sum = {}, cnt = {}, liked = [], lk = {}, sv = {}, secs = {};
  for (const P of states) {
    if (!P || !P.st) continue;
    const L = P.likes || {}, S = P.saved || {}, mine = [];
    for (const id in L) lk[id] = (lk[id] || 0) + 1;
    for (const id in S) sv[id] = (sv[id] || 0) + 1;
    // Cuánto dura una partida normal de cada juego (para comparar justo: un cronómetro dura menos que un corredor).
    for (const id in P.st) { const q = cleanSt(P.st[id]), n = Math.max(q.n || 0, 1); if ((q.t || 0) > 1) (secs[id] = secs[id] || []).push(Math.min(q.t, 3000) / n); }
    for (const id in P.st) { const e = engOf(P.st[id] || {}, L, S, id); if (e === null) continue; sum[id] = (sum[id] || 0) + e; cnt[id] = (cnt[id] || 0) + 1; if (e > 0.8) mine.push([id, e]); }
    mine.sort((a, b) => b[1] - a[1]); liked.push(mine.slice(0, 40).map((x) => x[0]));
  }
  const pop = {}; for (const id in sum) pop[id] = +(sum[id] / (cnt[id] + 2)).toFixed(2);
  const lc = {}, co = {};
  for (const L of liked) {
    for (const a of L) lc[a] = (lc[a] || 0) + 1;
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; (co[a] = co[a] || {})[b] = (co[a][b] || 0) + 1; (co[b] = co[b] || {})[a] = (co[b][a] || 0) + 1; }
  }
  const nb = {};
  for (const a in co) { const arr = []; for (const b in co[a]) { const sm = co[a][b] / Math.sqrt(lc[a] * lc[b]); if (co[a][b] >= 2 && sm > 0.15) arr.push([b, +sm.toFixed(2)]); } arr.sort((x, y) => y[1] - x[1]); if (arr.length) nb[a] = arr.slice(0, 8); }
  const md = {}; for (const id in secs) { const v = secs[id].sort((x, y) => x - y); if (v.length >= 2) md[id] = Math.round(v[Math.floor(v.length / 2)]); }
  return { pop, nb, lk, sv, md, users: liked.length };
}
// Para el administrador: qué juegos se saltean más y cuáles enganchan más, con los datos reales de todos (sin nombres).
export function computeGameStats(states, cat) {
  const G = {}; let players = 0;
  for (const P of states) {
    if (!P || !P.st) continue; players++;
    const L = P.likes || {}, S = P.saved || {};
    for (const id in P.st) {
      if (cat && !cat[id]) continue;
      const s = cleanSt(P.st[id]), n = Math.max(s.n || 0, (s.t > 2 || s.k > 0) ? 1 : 0); if (!n) continue;
      const g = G[id] || (G[id] = { id, name: (cat && cat[id]) || id, n: 0, k: 0, t: 0, p: 0, like: 0, save: 0, e: 0 });
      g.n += n; g.k += Math.min(s.k || 0, n); g.t += Math.min(s.t || 0, 3000); g.p++; if (L[id]) g.like++; if (S[id]) g.save++; g.e += engOf(s, L, S, id) || 0;
    }
  }
  const all = Object.values(G).filter((g) => g.n >= 3).map((g) => ({ id: g.id, name: g.name, n: g.n, p: g.p, skip: +(g.k / g.n).toFixed(2), sec: Math.round(g.t / g.n), like: g.like, save: g.save, e: +(g.e / g.p).toFixed(2) }));
  const skipped = all.filter((g) => g.skip > 0).sort((a, b) => b.skip - a.skip || b.n - a.n).slice(0, 20);
  const best = all.filter((g) => g.e > 0 && g.skip < 0.5).sort((a, b) => b.e - a.e || b.sec - a.sec).slice(0, 20);
  return { players, games: Object.keys(G).length, skipped, best };
}
// Solo se aceptan los servicios de avisos reales de los navegadores (Chrome/Android, Firefox, Edge/Windows, Safari):
// si no, el servidor mandaría pedidos a cualquier dirección que elija un usuario.
const PUSH_HOSTS = ["fcm.googleapis.com", "android.googleapis.com", "push.services.mozilla.com", "notify.windows.com", "push.apple.com"];
export function pushHostOk(ep) {
  try { const u = new URL(String(ep)); return u.protocol === "https:" && !u.port && !u.username && PUSH_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith("." + h)); } catch { return false; }
}
async function isFriend(st, a, b) { return (await st.get("f/" + a + "/" + b)) !== null; }

// Ahorro de datos: si lo que pide el teléfono no cambió, responde "igual que antes" (304) sin mandar nada.
export default async (req) => {
  const res = await handle(req);
  if (req.method !== "GET" || res.status !== 200) return res;
  const txt = await res.text(), tag = '"' + createHash("sha1").update(txt).digest("base64").slice(0, 20) + '"';
  const h = { "content-type": "application/json", etag: tag, "cache-control": "private, no-cache" }, sc = res.headers.get("set-cookie"); if (sc) h["set-cookie"] = sc;
  if (req.headers.get("if-none-match") === tag) return new Response(null, { status: 304, headers: h });
  return new Response(txt, { status: 200, headers: h });
};
async function handle(req) {
  const st = store(), url = new URL(req.url), path = url.pathname.replace(/^\/api\//, ""), m = req.method;
  let body = {};
  // el estado puede venir comprimido (gzip) para gastar menos datos
  if (m !== "GET") { try { const b = Buffer.from(await req.arrayBuffer()); body = JSON.parse(b[0] === 0x1f && b[1] === 0x8b ? gunzipSync(b, { maxOutputLength: 1000000 }).toString("utf8") : b.toString("utf8")); } catch { body = {}; } }
  try {
    if (path === "register" && m === "POST") {
      const ip = ipOf(req), rk = "xr/" + ip;
      if (await over(st, rk, REG_IP_MAX, REG_WIN)) return J({ error: "Se crearon muchas cuentas desde esta conexión. Probá más tarde." }, 429);
      const name = String(body.name || "").trim().toLowerCase(), pin = String(body.pin || "");
      if (!NAME.test(name)) return J({ error: "El usuario tiene que tener de 3 a 16 caracteres: letras, números, punto o guion bajo." }, 400);
      if (!/^\d{4,6}$/.test(pin)) return J({ error: "El PIN tiene que ser de 4 a 6 números." }, 400);
      const salt = randomBytes(16).toString("hex");
      const { modified } = await st.setJSON("u/" + name, { name, salt, hash: await hashPin(pin, salt), created: Date.now() }, { onlyIfNew: true });
      if (!modified) return J({ error: "Ese usuario ya existe. Probá otro." }, 409);
      await bump(st, rk, REG_WIN);
      const tk = await newSession(st, name);
      return withCookie({ token: tk, name, state: null, admin: false }, tk);
    }
    if (path === "login" && m === "POST") {
      const name = String(body.name || "").trim().toLowerCase(), pin = String(body.pin || "");
      // El bloqueo es por usuario + IP (queda bloqueado quien falla, no la víctima) y además hay un tope de fallos por IP.
      const ip = ipOf(req), fk = "x/" + ip + "/" + name, ik = "xi/" + ip;
      if ((NAME.test(name) && await over(st, fk, 8, WIN)) || await over(st, ik, LOGIN_IP_MAX, WIN)) return J({ error: "Demasiados intentos. Esperá 10 minutos." }, 429);
      const user = NAME.test(name) ? await st.get("u/" + name, { type: "json" }) : null;
      if (!user || !/^\d{4,6}$/.test(pin) || !same(await hashPin(pin, user.salt), user.hash)) {
        await bump(st, ik, WIN);
        if (user) await bump(st, fk, WIN);
        return J({ error: "Usuario o PIN incorrectos." }, 401);
      }
      await st.delete(fk);
      const tk = await newSession(st, name);
      return withCookie({ token: tk, name, state: await st.get("st/" + name, { type: "json" }), admin: !!user.admin }, tk);
    }

    if (path === "trends" && m === "GET") {
      const VENT = 10 * 60 * 1000; // el resultado recalculado vale 10 minutos
      // Ventana de candado corta (2 min): si el recálculo se corta, se reintenta en el próximo pedido en vez de quedar trabado 10 minutos.
      const win = Math.floor(Date.now() / (2 * 60 * 1000)), lockKey = "agg/lock/" + win;
      const leido = () => st.get("agg/trends", { type: "json" }).catch(() => null);
      const fresco = (c) => !!c && Date.now() - c.at < VENT;
      const enviar = (c) => J(Object.assign({}, c.data, { trendsCached: true }));
      // computeTrends es async: si se devuelve sin esperar, Response.json lo serializa como {} y el cliente no ve nada.
      // Ante todo fallo se manda la última copia conocida; si no hay, una estructura vacía pero válida.
      const fallo = async (c, e) => {
        log("trends: no se pudo recalcular", (e && e.message) || String(e));
        if (c && c.data) return enviar(c);
        try { return enviar({ data: await computeTrends([]) }); }
        catch (e2) { log("trends: tampoco el vacío", (e2 && e2.message) || String(e2)); return J({ msg: 0, jug: 0, games: {} }); }
      };
      const c = await leido();
      if (fresco(c)) return J(c.data);
      // Sin sesión solo se devuelve lo guardado (aunque esté viejo): recalcular lee a todos los usuarios.
      if (!(await who(req, st))) return c && c.data ? enviar(c) : await fallo(null, "sin sesión y sin caché");
      // Candado atómico: una sola clave por ventana, que se crea solo si no existe.
      // Así se recalcula como mucho una vez por ventana (aunque lleguen pedidos a la vez o falle un intento)
      // y no hace falta borrar candados viejos (borrarlos a mano permitía que dos pedidos recalcularan juntos).
      // Blobs no tiene expiración de claves (la opción "expiresAfter" no existe en @netlify/blobs),
      // pero no hace falta: la clave cambia con la ventana, así un candado huérfano se abandona solo en 2 minutos.
      let mio = false;
      try {
        mio = (await st.setJSON(lockKey, { at: Date.now() }, { onlyIfNew: true })).modified;
      } catch (e) {
        // Si el candado ni se pudo escribir (Blobs caído), se calcula igual: es lo único que evita mostrar tendencias viejas.
        log("trends: no se pudo tomar el candado, se calcula igual", (e && e.message) || String(e));
        mio = true;
      }
      try {
        if (!mio) return c && c.data ? enviar(c) : await fallo(await leido(), "otro pedido está recalculando");
        // Otro pedido pudo terminar de recalcular justo antes de que tomáramos el candado: se vuelve a mirar el caché.
        const c2 = await leido();
        if (fresco(c2)) return J(c2.data);
        const { blobs } = await st.list({ prefix: "st/" });
        const states = [];
        const keys = blobs.slice(0, 1000).map((b) => b.key);
        for (let i = 0; i < keys.length; i += 20) states.push(...(await Promise.all(keys.slice(i, i + 20).map((k) => st.get(k, { type: "json" }).catch(() => null)))));
        const data = computeTrends(states);
        // Se suelta el candado ANTES de escribir el resultado: si la escritura falla, el próximo pedido reintenta.
        await st.delete(lockKey).catch(() => {});
        try {
          await st.setJSON("agg/trends", { at: Date.now(), data });
          return J(data);
        } catch (e) { return await fallo(c2, e); }
      } catch (e) {
        await st.delete(lockKey).catch(() => {}); // nunca se deja el candado trabado por un corte
        return await fallo(null, e);
      }
    }
    if (path === "push/key" && m === "GET") return J({ key: (await vapid(st)).publicKey });
    const me = await who(req, st);
    if (!me) return J({ error: "Tenés que entrar de nuevo." }, 401);

    if (path === "me" && m === "GET") {
      const user = await st.get("u/" + me, { type: "json" });
      const tk = tokenOf(req);
      return withCookie({ token: tk, name: me, state: await st.get("st/" + me, { type: "json" }), admin: !!(user && user.admin) }, tk);
    }
    if (path === "logout" && m === "POST") {
      await st.delete("s/" + tokenOf(req));
      return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json", "set-cookie": "sa=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax" } });
    }
    if (path === "state" && m === "PUT") {
      const s = JSON.stringify(body.state || {});
      if (s.length > 400000) return J({ error: "Datos demasiado grandes." }, 413);
      await st.set("st/" + me, s);
      return J({ ok: true });
    }
    if (path === "friends" && m === "GET") {
      const pre = "f/" + me + "/", { blobs } = await st.list({ prefix: pre });
      const friends = await Promise.all(blobs.map(async (b) => {
        const n = b.key.slice(pre.length), ck = "lm/" + conv(me, n);
        // Se lee el último mensaje guardado aparte (una clave por charla). Si no existe todavía
        // (charla vieja anterior a este cambio), se busca como antes: lista los mensajes y toma el último.
        const last = await st.get(ck, { type: "json" }).catch(() => null);
        if (last) return { name: n, lastKey: last.k, last };
        const { blobs: ms } = await st.list({ prefix: "m/" + conv(me, n) + "/" });
        const keys = ms.map((x) => x.key).sort(), lastKey = keys[keys.length - 1] || "";
        const last2 = lastKey ? await st.get(lastKey, { type: "json" }) : null;
        // Se guarda para que la próxima vez no haga falta listar los mensajes de esta charla.
        if (last2) await st.setJSON(ck, { k: lastKey, ...last2 }).catch(() => {});
        return { name: n, lastKey, last: last2 };
      }));
      friends.sort((a, b) => (b.lastKey > a.lastKey ? 1 : -1));
      return J({ friends });
    }
    if (path === "bests" && m === "GET") {
      const pre = "f/" + me + "/", { blobs } = await st.list({ prefix: pre }), bests = {}, weeks = {};
      await Promise.all(blobs.map(async (b) => { const n = b.key.slice(pre.length), s = await st.get("st/" + n, { type: "json" }); bests[n] = (s && s.best) || {}; if (s && s.wk && typeof s.wk.p === "number") weeks[n] = { k: String(s.wk.k || ""), p: s.wk.p }; }));
      return J({ bests, weeks });
    }
    if (path === "friends" && m === "POST") {
      const n = String(body.name || "").trim().replace(/^@/, "").toLowerCase();
      if (n === me) return J({ error: "No te podés agregar a vos mismo." }, 400);
      if (!NAME.test(n) || (await st.get("u/" + n)) === null) return J({ error: "No existe ningún usuario con ese nombre." }, 404);
      if (await isFriend(st, me, n)) return J({ ok: true, name: n });
      const { blobs } = await st.list({ prefix: "f/" + me + "/" });
      if (blobs.length >= 60) return J({ error: "Llegaste al máximo de amigos." }, 400);
      // Si el otro ya te había mandado un pedido, agregarlo es aceptarlo: ahí sí queda la amistad en los dos lados.
      if ((await st.get("fr/" + me + "/" + n)) !== null) {
        await st.setJSON("f/" + me + "/" + n, { t: Date.now() });
        await st.setJSON("f/" + n + "/" + me, { t: Date.now() });
        await st.delete("fr/" + me + "/" + n);
        await st.delete("fr/" + n + "/" + me);
        return J({ ok: true, name: n });
      }
      // Si no, queda un pedido pendiente: el otro tiene que aceptarlo.
      const { blobs: inc } = await st.list({ prefix: "fr/" + n + "/" });
      if (inc.length >= 60 && !inc.some((b) => b.key === "fr/" + n + "/" + me)) return J({ error: "Ese usuario tiene demasiados pedidos pendientes." }, 400);
      await st.setJSON("fr/" + n + "/" + me, { t: Date.now() });
      return J({ ok: true, name: n, pending: true, msg: "Le mandaste un pedido de amistad a " + n + ". Cuando lo acepte van a ser amigos." });
    }
    // Pedidos de amistad que te mandaron (para aceptar o rechazar).
    if (path === "friends/requests" && m === "GET") {
      const pre = "fr/" + me + "/", { blobs } = await st.list({ prefix: pre });
      return J({ requests: blobs.map((b) => b.key.slice(pre.length)) });
    }
    if (path === "friends/accept" && m === "POST") {
      const n = String(body.name || "").trim().replace(/^@/, "").toLowerCase();
      if (!NAME.test(n) || (await st.get("fr/" + me + "/" + n)) === null) return J({ error: "No hay ningún pedido de ese usuario." }, 404);
      const { blobs } = await st.list({ prefix: "f/" + me + "/" });
      if (blobs.length >= 60) return J({ error: "Llegaste al máximo de amigos." }, 400);
      await st.setJSON("f/" + me + "/" + n, { t: Date.now() });
      await st.setJSON("f/" + n + "/" + me, { t: Date.now() });
      await st.delete("fr/" + me + "/" + n);
      await st.delete("fr/" + n + "/" + me);
      return J({ ok: true, name: n });
    }
    if (path === "friends/reject" && m === "POST") {
      const n = String(body.name || "").trim().replace(/^@/, "").toLowerCase();
      if (NAME.test(n)) await st.delete("fr/" + me + "/" + n);
      return J({ ok: true });
    }
    if (path === "friends" && m === "DELETE") {
      const n = String(body.name || "").toLowerCase();
      // Se borra de los dos lados: si no, el otro seguiría pudiendo escribirte y ver tus récords.
      if (NAME.test(n)) { await st.delete("f/" + me + "/" + n); await st.delete("f/" + n + "/" + me); }
      return J({ ok: true });
    }
    if (path === "msgs" && m === "GET") {
      const n = String(url.searchParams.get("with") || "").toLowerCase(), after = String(url.searchParams.get("after") || "");
      if (!NAME.test(n) || !(await isFriend(st, me, n))) return J({ error: "No son amigos." }, 403);
      const { blobs } = await st.list({ prefix: "m/" + conv(me, n) + "/" });
      const keys = blobs.map((b) => b.key).filter((k) => k > after).sort().slice(-60);
      const msgs = (await Promise.all(keys.map(async (k) => { const v = await st.get(k, { type: "json" }); return v ? { k, ...v } : null; }))).filter(Boolean);
      return J({ msgs });
    }
    if (path === "msgs" && m === "POST") {
      const n = String(body.to || "").toLowerCase();
      if (!NAME.test(n) || !(await isFriend(st, me, n))) return J({ error: "No son amigos." }, 403);
      const msg = { from: me, t: Date.now() };
      if (body.game) { if (!/^[a-z0-9_]{1,24}$/.test(String(body.game))) return J({ error: "Juego inválido." }, 400); msg.game = String(body.game); }
      else { const text = String(body.text || "").trim().slice(0, 300); if (!text) return J({ error: "Mensaje vacío." }, 400); msg.text = text; }
      const k = "m/" + conv(me, n) + "/" + rid(), ck = "lm/" + conv(me, n);
      await st.setJSON(k, msg);
      // El "último mensaje" de la charla se pisa solo si el que llega es más nuevo (las claves son
      // tiempo + azar, así que se comparan como texto). Sin esto, con dos envíos casi simultáneos el
      // que terminaba último guardaba el mensaje más viejo y la lista de amigos quedaba mal hasta el próximo.
      // Además, si esta escritura falla el mensaje ya está guardado: no se hace fallar el envío
      // (si no, el usuario reintentaba y el mensaje se duplicaba).
      try {
        const prev = await st.get(ck, { type: "json" });
        if (!prev || !prev.k || k > prev.k) await st.setJSON(ck, { k, ...msg });
      } catch (e) { console.error("ultimo mensaje", e); }
      try { await pushTo(st, n, { title: me, body: msg.game ? "Te mandó un juego: " + (CAT[msg.game] || "jugalo") : msg.text, chat: me, tag: "chat-" + me }); } catch (e) { console.error("push", e); }
      return J({ msg: { k, ...msg } });
    }
    if (path === "push/sub" && m === "POST") {
      const sub = body.sub || {}, k = sub.keys || {};
      if (!/^https:\/\/[^\s]{10,900}$/.test(String(sub.endpoint || "")) || !pushHostOk(sub.endpoint) || !k.p256dh || !k.auth || String(k.p256dh).length > 200 || String(k.auth).length > 100) return J({ error: "Suscripción inválida." }, 400);
      await addSub(st, me, sub);
      return J({ ok: true });
    }
    if (path === "push/unsub" && m === "POST") { await rmSub(st, me, String(body.endpoint || "")); return J({ ok: true }); }
    if (path === "report" && m === "POST") {
      const n = String(body.with || "").toLowerCase(), k = String(body.k || "");
      if (!NAME.test(n) || !k.startsWith("m/" + conv(me, n) + "/")) return J({ error: "Reporte inválido." }, 400);
      const msg = await st.get(k, { type: "json" });
      if (!msg) return J({ error: "Ese mensaje ya no existe." }, 404);
      // Un mismo mensaje se reporta una sola vez por persona, y cada persona puede mandar hasta 20 reportes por día:
      // si no, se podía tapar con basura el panel del administrador (que muestra solo los últimos 100).
      const dk = "rd/" + me + "/" + createHash("sha1").update(k).digest("hex");
      if ((await st.get(dk)) !== null) return J({ ok: true });
      const rl = "xrp/" + me;
      if (await over(st, rl, 20, 86400000)) return J({ error: "Mandaste muchos reportes hoy. Probá mañana." }, 429);
      await st.setJSON(dk, { t: Date.now() });
      await bump(st, rl, 86400000);
      await st.setJSON("r/" + rid(), { by: me, k, msg, t: Date.now() });
      return J({ ok: true });
    }
    if (path === "admin" && m === "POST") {
      const code = Netlify.env.get("ADMIN_CODE");
      // Tope de intentos (igual que el login): 5 códigos fallidos cada 10 minutos por cuenta.
      const ak = "xa/" + me, af = await st.get(ak, { type: "json" }), recent = af && Date.now() - af.t < 600000;
      if (recent && af.n >= 5) return J({ error: "Demasiados intentos. Esperá 10 minutos." }, 429);
      if (!code || !same(String(body.code || ""), code)) {
        await st.setJSON(ak, { n: recent ? af.n + 1 : 1, t: Date.now() });
        return J({ error: "Código incorrecto." }, 403);
      }
      if (af) await st.delete(ak);
      const user = await st.get("u/" + me, { type: "json" });
      user.admin = true; await st.setJSON("u/" + me, user);
      return J({ ok: true });
    }
    const user = await st.get("u/" + me, { type: "json" });
    const admin = !!(user && user.admin);
    if (path === "reports" && m === "GET") {
      if (!admin) return J({ error: "Solo administradores." }, 403);
      const { blobs } = await st.list({ prefix: "r/" });
      const keys = blobs.map((b) => b.key).sort().slice(-100);
      const reports = (await Promise.all(keys.map(async (r) => { const v = await st.get(r, { type: "json" }); return v ? { r, ...v } : null; }))).filter(Boolean);
      return J({ reports });
    }
    if (path === "users" && m === "GET") {
      // lista de cuentas para el administrador: nombre, cuándo se creó y cuándo jugó por última vez (nunca el PIN)
      if (!admin) return J({ error: "Solo administradores." }, 403);
      const { blobs } = await st.list({ prefix: "u/" });
      const users = (await Promise.all(blobs.slice(0, 500).map(async (b) => {
        const u = await st.get(b.key, { type: "json" }).catch(() => null); if (!u) return null;
        const s = await st.get("st/" + u.name, { type: "json" }).catch(() => null);
        return { name: u.name, created: u.created || 0, last: (s && s.ts) || 0, admin: !!u.admin };
      }))).filter(Boolean).sort((a, b) => (b.last ? 1 : 0) - (a.last ? 1 : 0) || (b.last - a.last) || (b.created - a.created));
      return J({ users });
    }
    if (path === "gamestats" && m === "GET") {
      if (!admin) return J({ error: "Solo administradores." }, 403);
      const { blobs } = await st.list({ prefix: "st/" });
      const states = await Promise.all(blobs.map((b) => st.get(b.key, { type: "json" }).catch(() => null)));
      return J(computeGameStats(states, CAT));
    }
    if (path === "resolve" && m === "POST") {
      if (!admin) return J({ error: "Solo administradores." }, 403);
      const r = String(body.r || ""); if (!r.startsWith("r/")) return J({ error: "Inválido." }, 400);
      const rep = await st.get(r, { type: "json" });
      if (rep && body.del && String(rep.k).startsWith("m/")) {
        await st.delete(rep.k);
        // Si el mensaje borrado era el "último" de la charla, se actualiza ese dato para que no siga mostrándose.
        const cv = String(rep.k).split("/")[1] || "", ck = "lm/" + cv, lm = await st.get(ck, { type: "json" }).catch(() => null);
        if (lm && lm.k === rep.k) {
          const { blobs: ms } = await st.list({ prefix: "m/" + cv + "/" }), keys = ms.map((x) => x.key).sort(), lk = keys[keys.length - 1];
          const v = lk ? await st.get(lk, { type: "json" }) : null;
          if (v) await st.setJSON(ck, { k: lk, ...v }); else await st.delete(ck);
        }
      }
      await st.delete(r);
      return J({ ok: true });
    }
    return J({ error: "No encontrado." }, 404);
  } catch (e) {
    console.error(e);
    return J({ error: "Error del servidor. Probá de nuevo." }, 500);
  }
};

export const config = { path: "/api/*" };
