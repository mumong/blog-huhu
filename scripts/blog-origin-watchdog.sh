#!/bin/bash
set -euo pipefail

LABEL="com.mumong.blog-origin"
PLIST="/Users/mumong/Library/LaunchAgents/${LABEL}.plist"
HEALTH_URL="http://127.0.0.1:4321/health"

if /usr/bin/curl -fsS --max-time 5 "$HEALTH_URL" >/dev/null; then
  exit 0
fi

echo "$(date '+%Y-%m-%d %H:%M:%S') blog origin health check failed; restarting ${LABEL}" >&2

if /bin/launchctl print "gui/$(/usr/bin/id -u)/${LABEL}" >/dev/null 2>&1; then
  /bin/launchctl kickstart -k "gui/$(/usr/bin/id -u)/${LABEL}"
else
  /bin/launchctl bootstrap "gui/$(/usr/bin/id -u)" "$PLIST"
  /bin/launchctl kickstart "gui/$(/usr/bin/id -u)/${LABEL}"
fi
