const CACHE_VERSION = "blog-nav-v20260709-anchao";
const HTML_CACHE = `${CACHE_VERSION}-html`;
const ASSET_CACHE = `${CACHE_VERSION}-assets`;
const INITIAL_HTML_ROUTES = [
  "/",
  "/en/",
  "/posts/",
  "/en/posts/",
  "/search/",
  "/en/search/",
  "/tags/",
  "/en/tags/",
];
const HTML_CACHE_BYPASS_PREFIXES = ["/resume/", "/lab/", "/anchao/"];

function sameOrigin(url) {
  return url.origin === self.location.origin;
}

function normalizedHtmlRequest(request) {
  const url = new URL(request.url);
  url.search = "";
  url.hash = "";
  if (!url.pathname.endsWith("/") && !url.pathname.includes(".")) {
    url.pathname = `${url.pathname}/`;
  }
  return new Request(url.toString(), {
    headers: request.headers,
    method: "GET",
    credentials: "same-origin",
    redirect: "follow",
  });
}

function isHtmlRequest(request) {
  if (request.mode === "navigate") return true;
  return request.headers.get("accept")?.includes("text/html") ?? false;
}

function isRouteRequest(url) {
  return !url.pathname.includes(".") && !isCacheableAsset(url);
}

function shouldBypassHtmlCache(url) {
  return HTML_CACHE_BYPASS_PREFIXES.some(prefix => url.pathname.startsWith(prefix));
}

function isCacheableAsset(url) {
  return (
    url.pathname.startsWith("/_astro/") ||
    url.pathname === "/favicon.svg" ||
    url.pathname === "/og.png"
  );
}

async function cachedHtmlResponse(request) {
  const cacheKey = normalizedHtmlRequest(request);
  const cacheUrl = new URL(cacheKey.url);

  if (shouldBypassHtmlCache(cacheUrl)) return fetch(cacheKey, { cache: "no-store" });

  const cache = await caches.open(HTML_CACHE);
  const cached = await cache.match(cacheKey);

  try {
    const response = await fetch(cacheKey, {
      cache: "no-store",
      headers: { Accept: "text/html" },
    });
    const contentType = response.headers.get("content-type") || "";
    if (response.ok && contentType.includes("text/html")) {
      cache.put(cacheKey, response.clone());
    }
    return response;
  } catch {
    if (cached) return cached;
  }

  const response = await fetch(cacheKey, {
    cache: "reload",
    headers: { Accept: "text/html" },
  });
  if (response.ok) return response;

  throw new Error(`Unable to load ${cacheKey.url}`);
}

async function cachedAssetResponse(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

self.addEventListener("install", event => {
  event.waitUntil(
    caches
      .open(HTML_CACHE)
      .then(cache => cache.addAll(INITIAL_HTML_ROUTES).catch(() => undefined))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys =>
        Promise.all(
          keys
            .filter(key => !key.startsWith(CACHE_VERSION))
            .map(key => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (!sameOrigin(url) || url.pathname.startsWith("/cdn-cgi/")) return;

  if (isHtmlRequest(request) || isRouteRequest(url)) {
    event.respondWith(cachedHtmlResponse(request));
    return;
  }

  if (isCacheableAsset(url)) {
    event.respondWith(cachedAssetResponse(request));
  }
});
