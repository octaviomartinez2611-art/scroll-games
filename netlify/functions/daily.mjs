// Avisos del algoritmo 10 veces por día (9, 10, 12, 13, 15, 16, 18, 19, 21 y 22 h de Argentina): rota entre
// un juego nuevo para vos, volver a tu favorito y romper tu récord. Nunca de noche.
import { getStore } from "@netlify/blobs";
import { pushTo, pickFor, recoText, favFor, recFor, favText, recText } from "../lib/push.mjs";
import CAT from "../lib/catalog.mjs";

export default async () => {
  const st = getStore({ name: "arcade", consistency: "strong" });
  const now = Date.now();
  // Slot en hora Argentina: zona IANA con Intl (respeta DST histórico y cambios futuros)
  const slot = Number(
    new Intl.DateTimeFormat("es-AR", {
      timeZone: "America/Argentina/Buenos_Aires",
      hour: "numeric",
      hour12: false,
    }).formatToParts(new Date(now)).find((p) => p.type === "hour").value
  );
  const tr = ((await st.get("agg/trends", { type: "json" })) || {}).data || {};
  const { blobs } = await st.list({ prefix: "p/" });
  let n = 0;
  // Antes se recorría de a un usuario: con muchos usuarios la función se cortaba a mitad de camino (límite de tiempo)
  // y siempre se quedaban sin aviso los mismos del final. Ahora se procesan de a 10 a la vez, se arranca desde un
  // lugar distinto en cada pasada y se frena a tiempo (los que falten los toma la próxima pasada).
  const LIMIT = now + 20000, off = blobs.length ? slot % blobs.length : 0, order = blobs.slice(off).concat(blobs.slice(0, off));
  const work = async (b) => {
    if (Date.now() > LIMIT) return;
    const user = b.key.slice(2);
    try {
      const last = (await st.get("pr/" + user, { type: "json" })) || { t: 0, ids: [] };
      if (now - last.t < 50 * 60 * 1000) return;
      const P = (await st.get("st/" + user, { type: "json" })) || {};
      if (P.ts && now - P.ts < 20 * 60 * 1000) return; // está jugando ahora
      const skip = new Set(last.ids || []), k = slot + user.length, kinds = ["reco", "fav", "reco", "rec"];
      let msg = null;
      for (let i = 0; i < 4 && !msg; i++) {
        const kind = kinds[(k + i) % 4];
        if (kind === "reco") { const r = pickFor(P, tr, CAT); if (r && !skip.has(r.id)) msg = { id: r.id, body: recoText(CAT, r, k) }; }
        else if (kind === "fav") { const id = favFor(P, CAT, now, skip); if (id) msg = { id, body: favText(CAT, id, k) }; }
        else { const id = recFor(P, CAT, skip); if (id) msg = { id, body: recText(CAT, id, P.best[id], k) }; }
      }
      if (!msg) return;
      if (await pushTo(st, user, { title: "Toki", body: msg.body, game: msg.id, tag: "reco" })) n++;
      await st.setJSON("pr/" + user, { t: now, ids: (last.ids || []).concat(msg.id).slice(-20) });
    } catch (e) { console.error(user, e); }
  };
  for (let i = 0; i < order.length && Date.now() <= LIMIT; i += 10) await Promise.all(order.slice(i, i + 10).map(work));
  console.log("avisos:", n, "de", blobs.length, "usuarios con avisos");
  return new Response("ok");
};
export const config = { schedule: "0 0,1,12,13,15,16,18,19,21,22 * * *" };
