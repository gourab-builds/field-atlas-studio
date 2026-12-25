#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
if [ -x ".local-tools/node_modules/.bin/bun" ]; then PATH="$PWD/.local-tools/node_modules/.bin:$PATH"; export PATH; fi
command -v bun >/dev/null || { echo "Install Bun first: npm install --prefix .local-tools --no-save bun@1.5.0"; exit 1; }
bun install --frozen-lockfile
bun test
bun run typecheck
bun run i18n:check
bun run build
# This archive is corresponding source for AGPL deployments. Only the local
# derivative's tracked working files are included, not upstream Git history,
# credentials, downloaded exports, installed modules or private caches.
python3 scripts/package-source.py
