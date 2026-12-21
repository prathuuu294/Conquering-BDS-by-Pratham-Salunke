/* Conquering BDS service worker.
 *
 * - Same-origin files (pages, JS, CSS, images): network first, so a fresh GitHub Pages
 *   deploy shows up straight away; the cached copy is used when offline or the network is slow.
 * - Tailwind CDN and Google Fonts: stale-while-revalidate, so the site still looks right offline.
 * - Everything else (the PythonAnywhere backend, 3D .glb models, range requests) is never
 *   touched, so Oracle answers and PDF building always come live from the server.
 *
 * Bump VERSION whenever you want every device to drop its old cache.
 */
const VERSION = "v1";
const CORE_CACHE = "cbds-core-" + VERSION;
const CDN_CACHE = "cbds-cdn-" + VERSION;
const NETWORK_TIMEOUT_MS = 5000;

const CDN_HOSTS = ["cdn.tailwindcss.com", "fonts.googleapis.com", "fonts.gstatic.com"];

const PRECACHE = [
  "./",
  "./index.html",
  "./labs.html",
  "./oracle.html",
  "./offline.html",
  "./manifest.webmanifest",
  "./assets/theme.css",
  "./assets/tailwind-config.js",
  "./assets/common.js",
  "./assets/pwa.js",
  "./assets/kennedy-lab.js",
  "./assets/ohi-lab.js",
  "./assets/tooth3d.js",
  "./assets/tooth3d-glb.js",
  "./assets/mindmap.js",
  "./assets/img/logo-160.webp",
  "./assets/img/logo-480.webp",
  "./assets/img/icon-192.png",
  "./assets/img/icon-512.png",
  "./assets/img/favicon-32.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CORE_CACHE).then((cache) =>
      // One missing file must not abort the whole install, so add them individually.
      Promise.allSettled(
        PRECACHE.map((url) => cache.add(new Request(url, { cache: "reload" })))
      )
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("cbds-") && k !== CORE_CACHE && k !== CDN_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || req.headers.has("range")) return;

  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    if (url.pathname.endsWith(".glb")) return; // large 3D models: always network
    event.respondWith(networkFirst(req));
    return;
  }

  if (CDN_HOSTS.includes(url.hostname)) {
    event.respondWith(staleWhileRevalidate(req));
  }
  // Anything else (e.g. the PythonAnywhere API) falls through to the network untouched.
});

function fetchWithTimeout(req, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    fetch(req).then(
      (res) => { clearTimeout(timer); resolve(res); },
      (err) => { clearTimeout(timer); reject(err); }
    );
  });
}

async function networkFirst(req) {
  const cache = await caches.open(CORE_CACHE);
  try {
    const res = await fetchWithTimeout(req, NETWORK_TIMEOUT_MS);
    if (res && res.ok) cache.put(req, res.clone());
    return res;
  } catch (err) {
    const cached = await cache.match(req, { ignoreSearch: true });
    if (cached) return cached;
    if (req.mode === "navigate") {
      const offline = await cache.match("./offline.html");
      if (offline) return offline;
    }
    return Response.error();
  }
}

async function staleWhileRevalidate(req) {
  const cache = await caches.open(CDN_CACHE);
  const cached = await cache.match(req);
  const refresh = fetch(req)
    .then((res) => {
      // Opaque (no-cors) responses have status 0 but are fine to cache.
      if (res && (res.ok || res.type === "opaque")) cache.put(req, res.clone());
      return res;
    })
    .catch(() => null);
  return cached || (await refresh) || Response.error();
}
