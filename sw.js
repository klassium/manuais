// Guarda a app no telemóvel para abrir mesmo sem rede. Muda o número quando mudares a app.
const VERSAO = "manuais-2";
const FICHEIROS = ["./", "index.html", "app.js", "glossario.js", "indice.js", "pdf.min.js", "pdf.worker.min.js", "manifest.json", "icone.png"];
self.addEventListener("install", e => e.waitUntil(caches.open(VERSAO).then(c => c.addAll(FICHEIROS.map(f => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("manuais-") && k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSAO).then(async c => {
    const antes = await c.match(e.request, { ignoreSearch: true });
    if (antes) return antes;
    const r = await fetch(e.request);
    if (r.ok) c.put(e.request, r.clone());
    return r;
  }));
});
