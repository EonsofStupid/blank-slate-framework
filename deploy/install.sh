#!/usr/bin/env bash
# Installs or updates the site on an Ubuntu server: builds it for Node, installs the systemd
# unit and the nginx site, and starts it. Run it from a checkout of the repository:
#
#   sudo deploy/install.sh
#
# Before the first run:
#   1. sudo deploy/postgres/setup.sh           creates the database, prints DATABASE_URL
#   2. copy deploy/env.example to /etc/<app>/env and fill it in
#
# Settings (all optional):
#   APP_NAME     service and site name         default: site
#   APP_USER     system user the server runs as default: the same as APP_NAME
#   APP_DIR      where the built app lives      default: /opt/<app>
#   ENV_FILE     the environment file           default: /etc/<app>/env
#   SERVER_NAME  the site's domain name         default: _ (answers any name)
#   SKIP_PACKAGES=1  do not install nginx, Node or bun
#
# Safe to run again: it rebuilds, replaces the unit and the site file, and restarts.
set -euo pipefail

APP_NAME="${APP_NAME:-site}"
APP_USER="${APP_USER:-$APP_NAME}"
APP_DIR="${APP_DIR:-/opt/$APP_NAME}"
ENV_FILE="${ENV_FILE:-/etc/$APP_NAME/env}"
SERVER_NAME="${SERVER_NAME:-_}"
repo="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

[ "$(id -u)" = "0" ] || { echo "install: run as root (sudo)." >&2; exit 1; }
case "$APP_NAME" in
  "" | *[!a-z0-9_-]*) echo "install: APP_NAME must be lower-case letters, digits, - and _." >&2; exit 1 ;;
esac
[ -f "$ENV_FILE" ] || {
  echo "install: $ENV_FILE is missing. Copy deploy/env.example there and fill it in." >&2
  exit 1
}

if [ "${SKIP_PACKAGES:-}" != "1" ]; then
  apt-get update -y
  apt-get install -y nginx curl ca-certificates unzip rsync
  if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 22 ]; then
    curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
    apt-get install -y nodejs
  fi
  if ! command -v bun >/dev/null; then
    curl -fsSL https://bun.sh/install | BUN_INSTALL=/usr/local bash
  fi
fi

id "$APP_USER" >/dev/null 2>&1 || useradd --system --home-dir "$APP_DIR" --shell /usr/sbin/nologin "$APP_USER"
chown root:"$APP_USER" "$ENV_FILE"
chmod 640 "$ENV_FILE"

# Build in the checkout with the environment file loaded, because the stage is read at build
# time, then copy only what the server runs.
(
  cd "$repo"
  set -a
  # shellcheck disable=SC1090
  . "$ENV_FILE"
  set +a
  bun install --frozen-lockfile
  bun run build:server
)
mkdir -p "$APP_DIR"
rsync -a --delete "$repo/.output/" "$APP_DIR/.output/"
chown -R root:"$APP_USER" "$APP_DIR"
chmod -R u=rwX,g=rX,o= "$APP_DIR"
# nginx serves the built public files itself, so it may enter the folder and read only those.
chmod o+x "$APP_DIR" "$APP_DIR/.output"
chmod -R o+rX "$APP_DIR/.output/public"

port="$(grep -E '^PORT=' "$ENV_FILE" | tail -1 | cut -d= -f2)"
port="${port:-3000}"
fill() {
  sed -e "s|@APP_NAME@|$APP_NAME|g" -e "s|@APP_USER@|$APP_USER|g" -e "s|@APP_DIR@|$APP_DIR|g" \
    -e "s|@ENV_FILE@|$ENV_FILE|g" -e "s|@NODE_BIN@|$(command -v node)|g" \
    -e "s|@SERVER_NAME@|$SERVER_NAME|g" -e "s|@PORT@|$port|g" "$1"
}
fill "$repo/deploy/systemd/app.service" >"/etc/systemd/system/$APP_NAME.service"
fill "$repo/deploy/nginx/site.conf" >"/etc/nginx/sites-available/$APP_NAME"
ln -sfn "/etc/nginx/sites-available/$APP_NAME" "/etc/nginx/sites-enabled/$APP_NAME"

nginx -t
systemctl daemon-reload
systemctl enable "$APP_NAME" >/dev/null
systemctl restart "$APP_NAME"
systemctl reload nginx

# The health route answers 200 only when the database is reachable.
for _ in 1 2 3 4 5 6 7 8 9 10; do
  if curl -fsS "http://127.0.0.1:$port/api/public/health"; then
    echo
    echo "install: $APP_NAME is running behind nginx as $SERVER_NAME."
    exit 0
  fi
  sleep 1
done
echo "install: the health check did not answer 200. See: journalctl -u $APP_NAME -n 50" >&2
exit 1
