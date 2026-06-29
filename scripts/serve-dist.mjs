import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const distRoot = resolve(process.env.DIST_DIR || join(projectRoot, "dist"));
const host = process.env.HOST || "127.0.0.1";
const port = Number.parseInt(process.env.PORT || "4321", 10);

const mimeTypes = new Map([
  [".avif", "image/avif"],
  [".css", "text/css; charset=utf-8"],
  [".gif", "image/gif"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".js", "application/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".mjs", "application/javascript; charset=utf-8"],
  [".pdf", "application/pdf"],
  [".png", "image/png"],
  [".svg", "image/svg+xml; charset=utf-8"],
  [".txt", "text/plain; charset=utf-8"],
  [".wasm", "application/wasm"],
  [".webp", "image/webp"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
  [".xml", "application/xml; charset=utf-8"],
]);

function insideDist(path) {
  return path === distRoot || path.startsWith(distRoot + sep);
}

function cacheControl(path) {
  if (path.includes(`${sep}_astro${sep}`) || path.includes(`${sep}pagefind${sep}`)) {
    return "public, max-age=31536000, immutable";
  }

  if (/\.(?:css|js|mjs|png|jpg|jpeg|gif|svg|webp|ico|woff2?)$/i.test(path)) {
    return "public, max-age=31536000, immutable";
  }

  return "public, max-age=60, stale-while-revalidate=300";
}

function responseHeaders(filePath) {
  return {
    "Cache-Control": cacheControl(filePath),
    "Content-Type": mimeTypes.get(extname(filePath).toLowerCase()) || "application/octet-stream",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
  };
}

function findFile(urlPath) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(urlPath.split("?")[0]);
  } catch {
    return null;
  }
  const safePath = normalize(decodedPath).replace(/^(\.\.(\/|\\|$))+/, "");
  const candidate = resolve(join(distRoot, safePath));

  if (!insideDist(candidate)) return null;
  if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  if (existsSync(candidate) && statSync(candidate).isDirectory()) {
    const indexFile = join(candidate, "index.html");
    if (existsSync(indexFile)) return indexFile;
  }

  const htmlFile = `${candidate}.html`;
  if (insideDist(htmlFile) && existsSync(htmlFile)) return htmlFile;

  return null;
}

function sendFile(req, res, filePath, statusCode = 200) {
  res.writeHead(statusCode, responseHeaders(filePath));

  if (req.method === "HEAD") {
    res.end();
    return;
  }

  const stream = createReadStream(filePath);
  stream.pipe(res);
  stream.on("error", error => {
    console.error(`[blog-origin] stream error for ${filePath}:`, error);
    if (!res.headersSent) res.writeHead(500);
    res.end("Internal Server Error");
  });
}

if (!existsSync(join(distRoot, "index.html"))) {
  console.error(`[blog-origin] dist index not found: ${join(distRoot, "index.html")}`);
  process.exit(1);
}

const server = createServer((req, res) => {
  if (!["GET", "HEAD"].includes(req.method || "")) {
    res.writeHead(405, { Allow: "GET, HEAD" });
    res.end("Method Not Allowed");
    return;
  }

  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const filePath = findFile(url.pathname);

  if (filePath) {
    sendFile(req, res, filePath);
    return;
  }

  const notFound = join(distRoot, "404.html");
  if (existsSync(notFound)) {
    sendFile(req, res, notFound, 404);
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not Found");
});

server.listen(port, host, () => {
  console.log(`[blog-origin] serving ${distRoot} at http://${host}:${port}`);
});

process.on("SIGTERM", () => {
  server.close(() => process.exit(0));
});
