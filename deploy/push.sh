#!/usr/bin/env bash
# Викладає вже зібраний образ: deploy/push.sh <ssh-хост> <тег>. Ним користуються і GitHub Actions, і ручний деплой:
#   TAG=$(git rev-parse HEAD); docker build -t project-camp:$TAG . && bash deploy/push.sh project-camp $TAG
set -euo pipefail
cd "$(dirname "$0")"
HOST="${1:?usage: push.sh <ssh host> <tag>}"
TAG="${2:?usage: push.sh <ssh host> <tag>}"
DIR=/opt/project-camp

docker save "project-camp:$TAG" | gzip -1 | ssh "$HOST" 'gunzip | docker load'
# Вміст Caddyfile змінюємо на місці (cat >), бо контейнер тримає змонтований файл за inode
for f in docker-compose.yml Caddyfile; do ssh "$HOST" "cat > $DIR/$f" < "$f"; done
ssh "$HOST" "cat > $DIR/release.sh.new && chmod +x $DIR/release.sh.new && mv $DIR/release.sh.new $DIR/release.sh" < release.sh
ssh "$HOST" "$DIR/release.sh $TAG"
