/* Funcionamiento sin conexión de la app.
 * Guarda en caché los archivos de la app (no los datos: esos están en IndexedDB y, si se elige, en Drive).
 * Estrategia: lo guardado se sirve al instante y no se toca: cada publicación trae su versión, que se baja entera antes de
 * sustituir a la anterior (nunca se mezclan archivos de dos). Lo que no esté guardado, de la red.
 * VERSION y APP los rellena scripts/publicar.mjs en cada publicación (versión con fecha y lista real de archivos).
 * Las llamadas a Google no se tocan. */
const VERSION = "workout-20261215-1142";
const APP = ["./","assets/index-BKSs-aTg.css","assets/index-SFAB3Kw_.js","assets/montserrat-latin-wght-normal-l_AIctKy.woff2","favicon.ico","iconos/apple-touch-icon.png","iconos/favicon-16.png","iconos/favicon-32.png","iconos/favicon-48.png","iconos/favicon.svg","iconos/icon-192.png","iconos/icon-512.png","iconos/icon-maskable-512.png","index.html","manifest.webmanifest","tema.js","vendor/exceljs.min.js","vendor/xlsx.full.min.js"];

self.addEventListener("install", e => {
  // cache: "reload": baja los archivos del servidor, no de la caché HTTP del navegador (podría tener un index.html antiguo)
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(APP.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
// solo las cachés de esta app: las otras de xabierplaza.github.io comparten almacén
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("workout-") && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;  // Google y el resto, directos a la red
  e.respondWith(caches.open(VERSION).then(async cache => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    if (cached) return cached;
    const net = fetch(e.request).then(r => { if (r.ok) cache.put(e.request, r.clone()); return r; }).catch(() => null);
    return (await net) || (e.request.mode === "navigate" ? cache.match("index.html") : Response.error());
  }));
});
