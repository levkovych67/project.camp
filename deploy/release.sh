#!/usr/bin/env bash
# Запускається на сервері в /opt/project-camp: ./release.sh <тег>
# Образ project-camp:<тег> уже має бути на сервері. Якщо нова версія не стає здоровою,
# повертає попередню й завершується з помилкою.
set -euo pipefail
cd "$(dirname "$0")"
TAG="${1:?usage: release.sh <image tag>}"
KEEP=3

[ -f .env ] || { echo "no .env here: see deploy/env.example" >&2; exit 1; }
docker image inspect "project-camp:$TAG" >/dev/null
exec 9>.release.lock
flock -w 300 9
PREVIOUS="$(sed -n 's/^IMAGE_TAG=//p' .env)"
mkdir -p data

set_tag() {
  if grep -q '^IMAGE_TAG=' .env; then sed -i "s/^IMAGE_TAG=.*/IMAGE_TAG=$1/" .env
  else printf 'IMAGE_TAG=%s\n' "$1" >> .env; fi
}
up() { docker compose up -d --remove-orphans --wait --wait-timeout 90; }

set_tag "$TAG"
if ! up; then
  echo "!! $TAG did not become healthy" >&2
  docker compose logs --tail 50 web caddy >&2 || true
  if [ -n "$PREVIOUS" ] && [ "$PREVIOUS" != "$TAG" ]; then
    set_tag "$PREVIOUS"
    up && echo "!! rolled back to $PREVIOUS" >&2
  fi
  exit 1
fi

# Caddyfile змонтовано файлом: зміни підхоплює лише перечитування
docker compose exec -T -w /etc/caddy caddy caddy reload || echo "!! WARNING: caddy reload failed" >&2
# Лишаємо останні версії для відкату
docker images project-camp --format '{{.Tag}}' | awk -v keep="$KEEP" -v cur="$TAG" -v prev="$PREVIOUS" \
  '$0 != cur && $0 != prev && ++n > keep - 2 { print "project-camp:" $0 }' | xargs -r docker rmi >/dev/null || true
echo "released $TAG"
