#!/usr/bin/env bash
set -Eeuo pipefail
umask 077
export NODE_OPTIONS="--dns-result-order=ipv4first --no-network-family-autoselection"
root=/var/www/html/chheacoder
id="${1:?Supply release ID}"
[[ "$id" =~ ^[a-f0-9]{40}-[0-9]+-[0-9]+$ ]] || { echo 'Invalid release ID'; exit 1; }
release="$root/releases/$id"
[[ "$(realpath "$release")" == "$release" ]] || exit 1
test -f "$release/server.js"
test "$(cat "$release/RELEASE_ID")" = "$id"
test -r "$root/shared/.env.production"
test -w "$root/shared"
command -v pm2 >/dev/null
command -v flock >/dev/null
exec 9>"$root/.deploy.lock"
flock -n 9 || { echo 'Another deployment is running'; exit 1; }
node -e 'const r=require(process.argv[1]); if(r.platform!==process.platform || r.arch!==process.arch || r.nodeMajor!==process.versions.node.split(".")[0]) { console.error("Use Linux x64 and the same Node major as CI (22)"); process.exit(1); } require("node:sqlite");' "$release/runtime.json"
ln -sfn "$root/shared/.env.production" "$release/.env.production"
previous=''
if [[ -L "$root/current" ]]; then
  previous="$(readlink -f "$root/current")"
elif [[ -e "$root/current" ]]; then
  echo 'current must be a symlink managed by this deployment'; exit 1
fi
if [[ -n "$previous" ]]; then
  if [[ "$previous" != "$root/releases/"* ]] || [[ ! -f "$previous/ecosystem.config.cjs" ]]; then
    echo 'Previous release is outside the release directory or incomplete'; exit 1
  fi
fi
switch_to() {
  ln -sfn "$1" "$root/current.next"
  mv -Tf "$root/current.next" "$root/current"
}
rollback() {
  trap - ERR INT TERM
  echo 'Activation failed; restoring the previous application release.'
  if [[ -n "$previous" ]]; then
    switch_to "$previous"
    pm2 startOrRestart "$previous/ecosystem.config.cjs" --only chheacoder-web --update-env 9>&-
    pm2 save 9>&-
    node "$previous/verify-release.mjs" http://127.0.0.1:3001 "$(cat "$previous/RELEASE_ID")"
  else
    pm2 stop chheacoder-web 9>&- || true
    unlink "$root/current"
    echo 'First deployment failed. The old ubuntu-owned service was not changed.'
  fi
  exit 1
}
trap rollback ERR INT TERM
switch_to "$release"
pm2 startOrRestart "$release/ecosystem.config.cjs" --only chheacoder-web --update-env 9>&-
node "$release/verify-release.mjs" http://127.0.0.1:3001 "$id"
if [[ "${2:-}" == "verify-public" ]]; then
  node "$release/verify-release.mjs" https://chheacoder.pro "$id"
fi
pm2 save 9>&-
trap - ERR INT TERM
echo "Activated $id. Previous release: ${previous:-none}"
# Keep all releases for explicit rollback. Do not delete shared state or auto-prune.
