// Prueba de la IP con la que el servidor cuenta intentos de clave y registros nuevos.
// Regla: el que manda el pedido puede inventar x-forwarded-for (una IP distinta en cada intento),
// así que la única que sirve es la que agrega el propio camino, que va al FINAL de esa lista.
// Cómo se corre: node --test netlify/functions
//
// No importa api.mjs entero (eso pediría instalada la librería de almacenamiento, que acá no se usa).
// Lee las dos líneas reales de api.mjs (lastIp e ipOf), las arma como módulo en un archivo temporario
// y prueba ESA implementación, así sigue probando el código que se publica.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const src = readFileSync(fileURLToPath(new URL("./api.mjs", import.meta.url)), "utf8");
const lineas = src.split("\n").filter((l) => /^(const lastIp|const ipOf)\s*=/.test(l));
assert.equal(lineas.length, 2, "api.mjs debería tener las dos líneas lastIp e ipOf");
const mod = tmpdir() + "/ip-de-api.mjs";
writeFileSync(mod, lineas.join("\n") + "\nexport { ipOf };\n");
const { ipOf } = await import(mod);

// Finge un pedido: lee encabezados como los lee Netlify (Headers).
const req = (h) => ({ headers: new Headers(h) });

test("usa la IP que agrega el camino (la última), no la que inventa el cliente", () => {
  // Un atacante pone seis direcciones falsas delante; la 9.9.9.9 es la que agregó Netlify.
  const h = { "x-forwarded-for": "1.2.3.4, 5.6.7.8, 9.9.9.1, 10.0.0.1, 11.0.0.1, 12.0.0.1, 9.9.9.9" };
  assert.equal(ipOf(req(h)), "9.9.9.9");
});

test("cada intento con una IP falsa distinta sigue contando en la misma clave", () => {
  const claves = new Set();
  for (let i = 0; i < 12; i++) {
    claves.add(ipOf(req({ "x-forwarded-for": `10.0.${i}.${i}, 203.0.113.7` })));
  }
  assert.equal(claves.size, 1, "si da más de una clave, el límite de intentos se puede saltar");
  assert.equal([...claves][0], "203.0.113.7");
});

test("prioriza la IP suelta que manda Netlify", () => {
  const h = { "x-forwarded-for": "1.2.3.4, 9.9.9.9", "x-nf-client-connection-ip": "198.51.100.23" };
  assert.equal(ipOf(req(h)), "198.51.100.23");
});

test("IPv6, basura y largo máximo", () => {
  assert.equal(ipOf(req({ "x-forwarded-for": "2001:db8::42, 2001:db8::1" })), "2001:db8::1");
  // Un header escrito a propósito para romper el código termina saneado (solo quedan caracteres de IP).
  assert.equal(ipOf(req({ "x-forwarded-for": '1.1.1.1 , "<xss> 2.2.2.2' })), "2.2.2.2");
  assert.ok(ipOf(req({ "x-forwarded-for": "9".repeat(300) })).length <= 45);
  assert.equal(ipOf(req({ "x-forwarded-for": "  ,  8.8.8.8 " })), "8.8.8.8");
});

test("sin encabezados no revienta: clave 'unknown'", () => {
  assert.equal(ipOf(req({})), "unknown");
  assert.equal(ipOf(req({ "x-forwarded-for": "" })), "unknown");
});
