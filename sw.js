/* Service worker: deixa o app funcionar offline.
   Mudou algum arquivo? Aumente VERSAO para o celular baixar a novidade. */
const VERSAO = "v1";
const CACHE = "desbravador-" + VERSAO;
const FONTES_CSS = "https://fonts.googleapis.com/css2?family=Anton&family=Inter:wght@400;500;600;700;800&display=swap";
const ARQUIVOS = [
  "./", "./index.html", "./style.css", "./data.js", "./app.js", "./manifest.webmanifest",
  "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png", "./icons/favicon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(ARQUIVOS);
    // guarda também as fontes do Google (CSS + arquivos .woff2) para funcionar sem internet
    try {
      const resp = await fetch(FONTES_CSS);
      const css = await resp.clone().text();
      await cache.put(FONTES_CSS, resp);
      const urls = [...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1]);
      await Promise.all(urls.map((u) => cache.add(u).catch(() => {})));
    } catch (_) { /* sem internet agora: tenta de novo no próximo acesso */ }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const nomes = await caches.keys();
    await Promise.all(nomes.filter((n) => n.startsWith("desbravador-") && n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const mesmaOrigem = url.origin === location.origin;
  const fonte = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!mesmaOrigem && !fonte) return;

  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const guardado = await cache.match(req, { ignoreSearch: mesmaOrigem });
    // atualiza em segundo plano; mostra já o que está guardado
    const rede = fetch(req).then((resp) => {
      if (resp && (resp.ok || resp.type === "opaque")) cache.put(req, resp.clone());
      return resp;
    }).catch(() => null);
    if (guardado) { e.waitUntil(rede); return guardado; }
    const resp = await rede;
    if (resp) return resp;
    if (req.mode === "navigate") return (await cache.match("./index.html")) || Response.error();
    return Response.error();
  })());
});
