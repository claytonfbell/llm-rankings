#!/usr/bin/env bash
# Deploy llm-rankings to the webserver, where nginx proxies
# llmrankings.claybell.net -> http://127.0.0.1:3002.
#
# The app is stateless: the rankings snapshot is baked into the image, so a
# deploy is: build a linux/amd64 image here, smoke-test it, ship it over SSH,
# and replace the container. Run /update-rankings first to refresh the data.
#
# Usage:
#   ./deploy.sh                   # deploy to webserver (ssh alias)
#   ./deploy.sh root@other.host   # deploy elsewhere
set -euo pipefail

REMOTE=${1:-webserver}
DEST=/opt/llm-rankings
IMAGE=llm-rankings:latest
PLATFORM=linux/amd64
SMOKE_PORT=3998
SMOKE_NAME=llm-rankings-smoke
REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$REPO_ROOT"

echo "==> Building $IMAGE for $PLATFORM"
docker build --platform "$PLATFORM" -t "$IMAGE" .

echo "==> Smoke-testing the image locally on 127.0.0.1:$SMOKE_PORT"
docker rm -f "$SMOKE_NAME" >/dev/null 2>&1 || true
docker run -d --platform "$PLATFORM" --name "$SMOKE_NAME" \
  -p "127.0.0.1:$SMOKE_PORT:3000" "$IMAGE" >/dev/null
# Always clean up the smoke container, even if a check below fails.
trap 'docker rm -f "$SMOKE_NAME" >/dev/null 2>&1 || true' EXIT

for _ in $(seq 1 40); do
  curl -fsS -o /dev/null "http://127.0.0.1:$SMOKE_PORT/" 2>/dev/null && break
  sleep 1
done

# The app is an SPA: the server returns the HTML shell and the table is rendered
# in the browser, so check for the shell and the JS bundle it references.
smoke_html=$(mktemp)
home_code=$(curl -s -o "$smoke_html" -w '%{http_code}' "http://127.0.0.1:$SMOKE_PORT/" || true)
bundle=$(grep -o '/assets/[^"]*\.js' "$smoke_html" | head -1 || true)
bundle_code=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$SMOKE_PORT$bundle" || true)
if [[ "$home_code" != "200" || -z "$bundle" || "$bundle_code" != "200" ]]; then
  echo "!! Smoke test failed: / = $home_code, bundle '$bundle' = $bundle_code. Container logs:" >&2
  docker logs --tail 40 "$SMOKE_NAME" >&2
  rm -f "$smoke_html"
  exit 1
fi
rm -f "$smoke_html"

docker rm -f "$SMOKE_NAME" >/dev/null
trap - EXIT

echo "==> Transferring image to $REMOTE"
docker save "$IMAGE" | gzip -1 | ssh "$REMOTE" 'gunzip | docker load'

echo "==> Installing compose file at $REMOTE:$DEST"
ssh "$REMOTE" "mkdir -p $DEST"
scp -q docker-compose.yml "$REMOTE:$DEST/docker-compose.yml"

echo "==> Restarting container"
# Remove the pre-rename container if it is still running so it frees port 3002.
ssh "$REMOTE" 'docker rm -f llm-model-rankings >/dev/null 2>&1 || true'
ssh "$REMOTE" "cd $DEST && docker compose up -d --force-recreate --remove-orphans"

echo "==> Pruning superseded image layers on $REMOTE"
ssh "$REMOTE" 'docker image prune -f' >/dev/null

echo "==> Verifying container on $REMOTE"
ssh "$REMOTE" 'curl -fsS -m 10 -o /dev/null http://127.0.0.1:3002/ && echo "    responds on :3002"'

echo "==> Done. nginx on $REMOTE proxies llmrankings.claybell.net -> http://127.0.0.1:3002"
