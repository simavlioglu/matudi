const CACHE = "babavance-v103";
const SHELL = ["./tamekran.js", "./", "./index.html", "./manifest.json", "./bv-sdk.js", "./bv-menu.css", "./bv-parti.css", "./bv-tema.css", "./bv-tema.js", "./bv-ses.js", "./kadro-mola.js", "./kadro-kontrol.js", "./kadro-kontrol.css", "./kadro-ton.css", "./kadro-sakin.js", "./kadro-model.js", "./kadro-kart.js", "./kadro-cal.js", "./kadro-hedef.js", "./kadro-yedek.js", "./kadro-toren3d.js", "./kadro-menu.js", "./kadro-giris.js", "./kadro-fut.js", "./kadro-oylama.js", "./kadro-yuva.js", "./kadro-canta.js", "./kadro-foto.js", "./kadro-zar.js", "./kadro-cal.css", "./kadro-saha.js", "./kadro-motor.js", "./kadro-tarz.js", "./kadro-mac.js", "./kadro-sahne.js", "./kadro-rozet.js", "./kadro-sahne.css", "./bv-site.css", "./bv-ikon.js", "./bv-masa.js", "./bv-oda.js", "./bv-admin.js", "./test.html", "./bv-tek.js", "./bv-kontrol.js"];
const ALLOWED_CDNS = ["cdnjs.cloudflare.com", "cdn.jsdelivr.net"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  const isSameOrigin = url.origin === location.origin;
  const isAllowedCdn = ALLOWED_CDNS.includes(url.hostname);
  if (!isSameOrigin && !isAllowedCdn) return;
  e.respondWith(
    // no-cache: tarayıcı önbelleğindeki eski dosya yeni sayfayla karışmasın
    (isSameOrigin ? fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(e.request))
      .then(res => {
        if (res && (res.status === 200 || res.type === "opaque")) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
