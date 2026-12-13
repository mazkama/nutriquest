#!/usr/bin/env bash
# Build the checked-out commit into a new release folder, switch to it, and roll back if it is unhealthy.
# Run from the repository checkout (the GitHub Actions workspace). Requires node, npm, pm2, curl.
set -euo pipefail

APP_ROOT="${APP_ROOT:-/www/nutriquest}"
DATA_DIR="${DATA_DIR:-/www/nutriquest-data}"
PORT="${PORT:-2613}"
KEEP_RELEASES="${KEEP_RELEASES:-3}"
APP_NAME="${APP_NAME:-nutriquest}"
ENV_FILE="$DATA_DIR/.env.production.local"

log() { printf '\n==> %s\n' "$*"; }

[ -f "$ENV_FILE" ] || { echo "Tidak ada $ENV_FILE (isi NUTRIQUEST_DB_PATH dan NUTRIQUEST_APP_URL)."; exit 1; }
DB_PATH="$(sed -n 's/^NUTRIQUEST_DB_PATH=//p' "$ENV_FILE" | tail -n1)"
[ -n "$DB_PATH" ] || { echo "NUTRIQUEST_DB_PATH belum diisi di $ENV_FILE."; exit 1; }
NODE_BIN="$(command -v node)"
SHA="$(git rev-parse --short HEAD)"
RELEASE="$APP_ROOT/releases/$(date +%Y%m%d-%H%M%S)-$SHA"
PREVIOUS="$(readlink -f "$APP_ROOT/current" 2>/dev/null || true)"

start_app() {
  pm2 delete "$APP_NAME" >/dev/null 2>&1 || true
  NODE_ENV=production pm2 start "$1/node_modules/next/dist/bin/next" --name "$APP_NAME" --cwd "$1" \
    --interpreter "$NODE_BIN" --time -- start -p "$PORT" -H 127.0.0.1
}

healthy() {
  for _ in $(seq 1 30); do
    if curl -fsS "http://127.0.0.1:$PORT/api/health" | grep -q '"status":"ok"'; then return 0; fi
    sleep 2
  done
  return 1
}

log "Commit $SHA, Node $("$NODE_BIN" -v)"
mkdir -p "$APP_ROOT/releases" "$DATA_DIR/backups"

if [ -f "$DB_PATH" ]; then
  log "Backup database"
  NUTRIQUEST_DB_PATH="$DB_PATH" "$NODE_BIN" scripts/backup-db.mjs "$DATA_DIR/backups"
  ls -1t "$DATA_DIR"/backups/nutriquest-*.sqlite 2>/dev/null | tail -n +15 | xargs -r rm -f
fi

log "Siapkan rilis $RELEASE"
mkdir -p "$RELEASE"
git archive HEAD | tar -x -C "$RELEASE"
ln -s "$ENV_FILE" "$RELEASE/.env.production.local"

log "Install dan build"
(cd "$RELEASE" && npm ci --no-audit --no-fund && npm run build)

log "Jalankan rilis baru"
start_app "$RELEASE"
if ! healthy; then
  echo "Rilis baru tidak sehat. Log terakhir:"
  pm2 logs "$APP_NAME" --lines 40 --nostream || true
  if [ -n "$PREVIOUS" ] && [ -d "$PREVIOUS" ]; then
    log "Rollback ke $PREVIOUS"
    start_app "$PREVIOUS"
    healthy && echo "Rollback berhasil." || echo "Rollback juga gagal, periksa server."
    pm2 save >/dev/null
  fi
  rm -rf "$RELEASE"
  exit 1
fi

ln -sfn "$RELEASE" "$APP_ROOT/current.tmp" && mv -Tf "$APP_ROOT/current.tmp" "$APP_ROOT/current"
pm2 save >/dev/null

log "Hapus rilis lama (simpan $KEEP_RELEASES terakhir)"
ls -1dt "$APP_ROOT"/releases/*/ | tail -n +"$((KEEP_RELEASES + 1))" | xargs -r rm -rf

log "Selesai: $SHA aktif di port $PORT"
