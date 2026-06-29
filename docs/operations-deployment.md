# Personal Site Operations and Deployment

Updated: 2026-06-29

This document records how `blog.mumong.cn` is developed, built, deployed, and moved to another host later.

The core idea is simple:

- Develop and visually debug on the Mac.
- Build a static Astro site.
- Package the static files into a small Nginx Docker image.
- Deploy the static output to GitHub Pages for the current public site.
- Keep the Docker/Nginx image as a portable fallback for VPS, NAS, or other hosts.

## 1. Project Map

Project root:

```bash
/Users/mumong/.openclaw/workspace/projects/blog-huhu
```

Important files:

```text
src/pages/index.astro                         # public homepage route
src/pages/lab/home.astro                      # local/lab preview route
src/components/home/MumongKineticHome.astro   # current animated homepage
public/sw.js                                  # service worker cache strategy
public/CNAME                                  # GitHub Pages custom domain
public/.nojekyll                              # Disable Jekyll processing on GitHub Pages
nginx.static.conf                             # production Nginx static-site config
Dockerfile                                    # development Docker image
Dockerfile.prod                               # production static Nginx image
docker-compose.yml                            # local development compose
docker-compose.prod.yml                       # production compose
.github/workflows/deploy-pages.yml            # GitHub Pages deployment workflow
deploy.sh                                     # legacy one-command production helper
```

Current homepage rule:

- `/` and `/lab/home/` both render `MumongKineticHome`.
- `/lab/home/` is useful for local review before publishing.
- Public homepage is served from `/`.

## 2. Development vs Deployment

### Development

Development is where design, content, animation, and layout are changed.

Recommended on the Mac:

```bash
cd /Users/mumong/.openclaw/workspace/projects/blog-huhu
npm install
npm run dev
```

Open:

```text
http://127.0.0.1:4321/
http://127.0.0.1:4321/lab/home/
```

Use local development for:

- Homepage animation iteration.
- Copy and article changes.
- Image/material replacement.
- Chinese/English switching checks.
- Mobile and desktop layout checks.

Avoid using the public site as the first test target. The public site may involve Docker rebuilds, Cloudflare cache, service worker cache, and Tunnel state.

### Production Build

Production is a static build:

```bash
npm run build
```

This creates:

```text
dist/
```

The production Docker image copies `dist/` into Nginx:

```dockerfile
FROM nginx:1.29-alpine
COPY nginx.static.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html
```

This means the production site does not need Node.js at runtime. Node is only needed during image build.

## 3. Current Production Topology

Target public setup:

```text
Visitor
  -> https://blog.mumong.cn
  -> DNS CNAME
  -> GitHub Pages
  -> static Astro files from dist/
```

Current/legacy setup before DNS cutover:

```text
Visitor
  -> https://blog.mumong.cn
  -> Cloudflare
  -> Cloudflare Tunnel
  -> Mac cloudflared process
  -> http://127.0.0.1:4321
  -> Docker container blog-huhu-prod
  -> Nginx static files
```

Current local production origin:

```text
http://127.0.0.1:4321
```

Current Docker container:

```text
blog-huhu-prod
```

Current Cloudflare Tunnel config:

```text
~/.cloudflared/config.yml
blog.mumong.cn -> http://127.0.0.1:4321
```

Current LaunchAgent:

```text
~/Library/LaunchAgents/com.mumong.cloudflared-blog.plist
```

Important detail:

- GitHub Pages should become the primary public hosting path.
- Docker serves the site locally and remains a fallback deployment option.
- Cloudflare Tunnel is legacy once `blog.mumong.cn` points to GitHub Pages.
- If the Mac sleeps or `cloudflared` disconnects, the legacy public path can show Cloudflare 1033/502 even when the Docker container is healthy.

## 4. GitHub Pages Deployment

GitHub Pages deployment files:

```text
.github/workflows/deploy-pages.yml
public/CNAME
public/.nojekyll
```

Build command:

```bash
npm ci
npm run build
```

Output directory:

```text
dist
```

Custom domain:

```text
blog.mumong.cn
```

DNS target for a subdomain custom domain:

```text
blog.mumong.cn CNAME mumong.github.io
```

The GitHub Actions workflow deploys `dist/` whenever `main` is pushed.

## 5. Local Docker Production Deployment

Build and start the local production container:

```bash
cd /Users/mumong/.openclaw/workspace/projects/blog-huhu
npm run deploy:build
npm run deploy:up
```

Equivalent raw commands:

```bash
docker build -f Dockerfile.prod -t blog-huhu:prod .
docker compose -f docker-compose.prod.yml up -d
```

Check local production:

```bash
docker ps --format 'table {{.Names}}\t{{.Image}}\t{{.Ports}}\t{{.Status}}' | rg 'blog|NAMES'
curl -sS -o /dev/null -w 'local %{http_code} %{time_total}\n' http://127.0.0.1:4321/health
curl -sS http://127.0.0.1:4321/ | rg 'Mumong|Real Workflows|media-lightbox|project-shape-blur-edge'
```

Expected:

- Container status includes `healthy`.
- `/health` returns `200`.
- Root HTML contains current homepage markers.

## 6. Public Verification

After GitHub Pages deploys and DNS is pointed at GitHub Pages, verify the public route:

```bash
curl --noproxy '*' -sS -o /dev/null -w 'public %{http_code} %{time_total}\n' --max-time 10 https://blog.mumong.cn/
curl --noproxy '*' -sS https://blog.mumong.cn/ | rg 'Mumong|Real Workflows|media-lightbox|project-shape-blur-edge'
```

Interpretation:

- Local `200` but public `1033` or `502`: Tunnel or Cloudflare edge problem.
- Local stale and public stale: Docker image/container was not rebuilt or restarted.
- Local new but public stale: Cloudflare cache or service worker/browser cache.
- Public slow but `200`: Tunnel path is alive but unstable or far from the current network.

## 7. Cloudflare Cache and Service Worker

Current cache strategy:

- `_astro/*` assets: long immutable cache.
- HTML routes: `no-cache, max-age=0, must-revalidate`.
- `sw.js`: `no-cache, no-store, must-revalidate`.
- Resume PDF routes are blocked by Nginx for privacy.

When the browser still shows an old homepage:

1. Check local Docker first.
2. Check public HTML with `curl`.
3. Purge Cloudflare cache if public HTML is old.
4. Hard refresh the browser or unregister old service worker if only one browser is stale.

Do not assume every stale page is Cloudflare. The chain has four layers:

```text
Docker image -> Nginx headers -> Cloudflare cache -> browser/service worker cache
```

## 8. Tunnel Stability Notes

The current Cloudflare Tunnel depends on the Mac staying awake and connected.

Known failure patterns:

- Mac sleeps or enters maintenance sleep.
- Network switches between Wi-Fi, hotspot, VPN, or proxy.
- `cloudflared` loses edge connection.
- `cloudflared` version is old.
- Tunnel is running, but there is no active connector.

Useful checks:

```bash
pmset -g assertions
cloudflared tunnel info blog-mumong-cn
tail -120 ~/Library/Logs/cloudflared-blog.err.log
pgrep -fl cloudflared
```

Restart Tunnel:

```bash
launchctl kickstart -k gui/$(id -u)/com.mumong.cloudflared-blog
```

If the site is important to keep online, do not use a sleeping Mac as the long-term origin. Move the same Docker setup to an always-on VPS, mini server, NAS, or platform service.

## 9. Future Deployment Targets

The project is already portable because runtime is only static Nginx.

### Option A: GitHub Pages

Current preferred free deployment path.

Topology:

```text
Visitor -> blog.mumong.cn -> GitHub Pages -> dist/
```

Pros:

- Free.
- Does not require the Mac to stay awake.
- Keeps `blog.mumong.cn` as the visitor-facing domain.
- Uses GitHub Actions to rebuild automatically.

Tradeoff:

- Mainland China access can be less predictable than a备案 mainland CDN, but it avoids Mac/Tunnel instability.

### Option B: VPS or Cloud Server With Docker

Best general-purpose future path.

Topology:

```text
Visitor -> Cloudflare DNS/CDN -> VPS public IP -> Docker Nginx container
```

Deployment steps:

```bash
git pull
docker build -f Dockerfile.prod -t blog-huhu:prod .
docker compose -f docker-compose.prod.yml up -d
curl http://127.0.0.1:4321/health
```

On a VPS, change `docker-compose.prod.yml` port binding depending on the outer proxy:

```yaml
ports:
  - "127.0.0.1:4321:80"   # if Caddy/Nginx/Cloudflare Tunnel is on the same host
```

or:

```yaml
ports:
  - "80:80"               # only if exposing container directly
```

Recommended VPS outer layer:

- Caddy for automatic HTTPS, or
- Nginx reverse proxy with Let's Encrypt, or
- Cloudflare Tunnel if you do not want to expose ports.

### Option C: Cloudflare Tunnel on an Always-On Host

Same as now, but move `cloudflared` from the Mac to a stable machine.

Topology:

```text
Visitor -> Cloudflare -> Tunnel on server -> 127.0.0.1:4321 -> Docker Nginx
```

This keeps the no-open-port model and avoids Mac sleep problems.

### Option D: Other Static Hosting

Because the site builds to `dist/`, it can also run on:

- Cloudflare Pages
- Vercel
- Netlify
- GitHub Pages
- Any object storage + CDN

Build command:

```bash
npm ci
npm run build
```

Output directory:

```text
dist
```

This is the lowest-maintenance option, but platform-specific routing, service worker behavior, and security headers must be checked after migration.

## 10. Recommended Update Workflow

Use this flow for future homepage/content changes:

1. Develop on Mac:

```bash
npm run dev
```

2. Review locally:

```text
http://127.0.0.1:4321/lab/home/
```

3. Run checks:

```bash
npm run build
npm run lint
npm run test:routing
```

4. Push to GitHub:

```bash
git push origin main
```

5. GitHub Actions deploys `dist/` to Pages.

6. Optionally keep Docker image fresh:

```bash
npm run deploy:build
```

7. Start/recreate local fallback container only when needed:

```bash
npm run deploy:up
```

8. Verify local Docker fallback:

```bash
curl -sS -o /dev/null -w 'local %{http_code} %{time_total}\n' http://127.0.0.1:4321/health
```

9. Verify public:

```bash
curl --noproxy '*' -sS -o /dev/null -w 'public %{http_code} %{time_total}\n' --max-time 10 https://blog.mumong.cn/
```

10. If public is stale, check GitHub Actions, DNS, Cloudflare DNS/cache, and browser service worker cache.

## 11. Privacy Rules

Keep these rules unless intentionally changing them:

- Do not expose full resume PDFs by default.
- Keep `/resume/*.pdf` blocked in `nginx.static.conf`.
- Prefer contact entry points over raw phone/company details.
- Treat public homepage copy as shareable and privacy-safe.

Current Nginx privacy rule:

```nginx
location ~* ^/resume/.*\.pdf$ {
  return 404;
}
```

## 12. Power and Cost Notes

Running Docker plus Cloudflare Tunnel on the Mac is convenient, but it is not ideal as a permanent public origin:

- The Mac must stay awake.
- Tunnel reconnects can cause 1033/502.
- Local animations do not affect static Nginx much, but development servers and browser testing can use CPU/GPU.
- Public uptime depends on home network stability.

For lower power and better reliability:

- Develop on Mac.
- Deploy to GitHub Pages as static hosting.
- Keep the same Docker image for a small always-on Linux host if needed.
- Or deploy `dist/` to static hosting.

## 13. Quick Incident Playbook

### Public 1033 or 502

```bash
curl -sS -o /dev/null -w 'local %{http_code} %{time_total}\n' http://127.0.0.1:4321/health
cloudflared tunnel info blog-mumong-cn
tail -120 ~/Library/Logs/cloudflared-blog.err.log
launchctl kickstart -k gui/$(id -u)/com.mumong.cloudflared-blog
```

If DNS has already moved to GitHub Pages, 1033 should no longer come from the Mac Tunnel path. If it still appears, check whether Cloudflare is still proxying `blog.mumong.cn` to the old Tunnel.

### GitHub Pages Deploy Fails

```bash
gh run list --repo mumong/blog-huhu --limit 5
gh run view --repo mumong/blog-huhu --log
```

Check that repository Pages source is set to GitHub Actions and that `public/CNAME` contains `blog.mumong.cn`.

### Public Still Shows Old Homepage

```bash
curl -sS http://127.0.0.1:4321/ | rg 'Real Workflows|media-lightbox'
curl --noproxy '*' -sS https://blog.mumong.cn/ | rg 'Real Workflows|media-lightbox'
```

- Local old: rebuild/restart Docker.
- Local new, public old: purge Cloudflare or wait for cache revalidation.
- Public new, browser old: browser/service worker cache.

### Container Is Down

```bash
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs --tail=100
docker compose -f docker-compose.prod.yml up -d
```

## 14. Migration Checklist

Before moving to another host:

- Create or use the `mumong/blog-huhu` GitHub repository.
- Push the project to `main`.
- Enable GitHub Pages with GitHub Actions as the source.
- Configure Pages custom domain as `blog.mumong.cn`.
- Point `blog.mumong.cn` DNS CNAME to `mumong.github.io`.
- Verify `/`, `/lab/home/`, articles, images, service worker, and privacy-blocked resume PDFs.
- Stop the old Mac Docker/Tunnel only after the GitHub Pages public route is verified.

The clean migration target is:

```text
Mac = development and design review
GitHub Pages = primary production hosting
Docker image = portable fallback runtime
```
