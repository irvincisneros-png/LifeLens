/* LifeLens review-only release-candidate shell. */
const APP_VERSION = "1.0.0-rc.1";
const CACHE_VERSION = `lifelens-shell-${APP_VERSION}-v23`;
const REQUIRED_PATHS = [
  "/",
  "/about",
  "/microscope",
  "/microscope/drawing",
  "/living/evidence",
  "/habitat/investigate",
  "/investigations/prepared-slides",
  "/cells/theory-scale",
  "/cells/compare",
  "/cells/organelles",
  "/cells/processes",
  "/cells/specialisation",
  "/cells/organisation",
  "/classify/purpose",
  "/classify/compare",
  "/classify/keys",
  "/classify/taxonomy",
  "/dossier",
  "/practice",
  "/mastery",
  "/explore",
  "/progress",
  "/teacher",
  "/manifest.webmanifest",
  "/specimens/onion-epidermis.jpg",
  "/specimens/cheek-cells.jpg",
  "/specimens/fungal-hyphae.jpg",
  "/specimens/ecoli-sem.jpg",
  "/specimens/paramecium.jpg",
  "/specimens/nanoflagellate-scale.jpg",
  "/icon-192.png",
  "/icon-512.png",
  "/icon-maskable-512.png",
];

// `npm run build` replaces this list in dist/client/sw.js with every emitted
// JavaScript, stylesheet and static asset recorded by Vite. Keep the source
// fallback empty so local development remains honest: only a released build
// claims that its route code is available after the first successful load.
const BUILT_ASSET_PATHS = [];
const PRECACHE_PATHS = [...new Set([...REQUIRED_PATHS, ...BUILT_ASSET_PATHS])];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      const responses = await Promise.all(
        PRECACHE_PATHS.map(async (path) => {
          const response = await fetch(path, { cache: "reload" });
          if (!response.ok)
            throw new Error(`Required shell path failed: ${path}`);
          return [path, response];
        }),
      );
      await Promise.all(
        responses.map(([path, response]) => cache.put(path, response)),
      );
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter(
              (name) =>
                name.startsWith("lifelens-shell-") && name !== CACHE_VERSION,
            )
            .map((name) => caches.delete(name)),
        ),
      ),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type === "SKIP_WAITING") {
    self.skipWaiting();
    return;
  }

  if (event.data?.type === "CHECK_CACHE") {
    event.waitUntil(
      caches.open(CACHE_VERSION).then(async (cache) => {
        const matches = await Promise.all(
          PRECACHE_PATHS.map((path) => cache.match(path)),
        );
        event.ports[0]?.postMessage({
          ready: matches.every(Boolean),
          version: CACHE_VERSION,
        });
      }),
    );
  }
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok && REQUIRED_PATHS.includes(url.pathname)) {
            const copy = response.clone();
            event.waitUntil(
              caches
                .open(CACHE_VERSION)
                .then((cache) => cache.put(url.pathname, copy)),
            );
          }
          return response;
        })
        .catch(async () => {
          if (!REQUIRED_PATHS.includes(url.pathname)) {
            return new Response(
              "This LifeLens path is not available offline. Return to a released route.",
              {
                status: 503,
                headers: { "Content-Type": "text/plain; charset=utf-8" },
              },
            );
          }
          return (
            (await caches.match(url.pathname)) ??
            new Response(
              "LifeLens needs one successful online load before offline use.",
              {
                status: 503,
                headers: { "Content-Type": "text/plain; charset=utf-8" },
              },
            )
          );
        }),
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (!response.ok || response.type === "opaque") return response;
        const copy = response.clone();
        event.waitUntil(
          caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy)),
        );
        return response;
      });
    }),
  );
});
