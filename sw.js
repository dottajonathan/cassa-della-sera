// Tiene l'app disponibile senza internet. La VERSIONE si cambia in version.js.
importScripts("version.js");
const FILE = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon-180.png", "./version.js"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSIONE).then(c => c.addAll(FILE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSIONE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Risponde subito con la copia salvata (funziona senza internet) e intanto scarica l'eventuale versione nuova.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.open(VERSIONE).then(async c => {
    const salvata = await c.match(e.request, {ignoreSearch: true});
    const rete = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => null);
    return salvata || (await rete) || c.match("./index.html");
  }));
});
