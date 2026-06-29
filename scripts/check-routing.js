import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const canonicalRoutes = [
  "posts",
  "tags",
  "about",
  "resume",
  "archives",
  "search",
];
const sourceExtensions = new Set([".astro", ".js", ".jsx", ".ts", ".tsx"]);
const distExtensions = new Set([".html"]);

function collectFiles(directory, extensions) {
  if (!existsSync(directory)) return [];

  return readdirSync(directory).flatMap(entry => {
    const path = join(directory, entry);
    const stats = statSync(path);

    if (stats.isDirectory()) return collectFiles(path, extensions);

    return [...extensions].some(extension => path.endsWith(extension)) ? [path] : [];
  });
}

function assertNoBareRouteLinks(files) {
  for (const file of files) {
    const source = readFileSync(file, "utf8");

    for (const route of canonicalRoutes) {
      const bareRouteHref = new RegExp(
        `href\\s*=\\s*(?:\\{\\s*)?["'\`]\\/${route}(?:["'\`?#])`
      );

      if (bareRouteHref.test(source)) {
        throw new Error(`${file} links to /${route} instead of /${route}/`);
      }
    }
  }
}

assertNoBareRouteLinks(collectFiles("src", sourceExtensions));
assertNoBareRouteLinks(collectFiles("dist", distExtensions));

const nginxConfig = readFileSync("nginx.static.conf", "utf8");
const dockerfile = readFileSync("Dockerfile.prod", "utf8");

if (!/absolute_redirect\s+off;/.test(nginxConfig)) {
  throw new Error(
    "nginx.static.conf must disable absolute_redirect to avoid HTTP Location headers behind TLS termination"
  );
}

if (!/COPY\s+nginx\.static\.conf\s+\/etc\/nginx\/conf\.d\/default\.conf/.test(dockerfile)) {
  throw new Error("Dockerfile.prod must copy nginx.static.conf into the active Nginx config path");
}

console.log("Routing checks passed");
