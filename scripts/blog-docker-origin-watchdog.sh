#!/bin/bash
set -euo pipefail

PROJECT_DIR="/Users/mumong/.openclaw/workspace/projects/blog-huhu"
HEALTH_URL="http://127.0.0.1:4321/health"
DOCKER_APP="/Applications/Docker.app"

if /usr/bin/curl -fsS --max-time 5 "$HEALTH_URL" >/dev/null; then
  exit 0
fi

echo "$(date '+%Y-%m-%d %H:%M:%S') blog Docker origin health check failed; ensuring Docker is running" >&2

if ! /usr/local/bin/docker info >/dev/null 2>&1; then
  if [ -d "$DOCKER_APP" ]; then
    /usr/bin/open -a Docker
  fi

  for _ in $(seq 1 90); do
    if /usr/local/bin/docker info >/dev/null 2>&1; then
      break
    fi
    /bin/sleep 2
  done
fi

if ! /usr/local/bin/docker info >/dev/null 2>&1; then
  echo "$(date '+%Y-%m-%d %H:%M:%S') Docker daemon is not available" >&2
  exit 1
fi

cd "$PROJECT_DIR"
/usr/local/bin/docker compose -f docker-compose.prod.yml up -d
