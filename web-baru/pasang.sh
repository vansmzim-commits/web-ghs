#!/bin/sh
# Pakai: sh pasang.sh   -> hasil situs ada di web-baru/dist
set -e
cd "$(dirname "$0")"
jalan() { if command -v node >/dev/null && [ "$(node -p 'process.versions.node.split(".")[0]')" -ge 22 ]; then sh -c "$1"; else docker run --rm -e ASAL -v "$PWD/..":/repo -w /repo/web-baru node:22 sh -c "$1"; fi; }
# Artikel hanya diambil selama domain masih di WordPress lama. Lewati dengan: TANPA_AMBIL=1 sh pasang.sh
[ -n "$TANPA_AMBIL" ] || jalan "node ambil-artikel.mjs"
jalan "npm ci && npm run build"
echo "Selesai: $PWD/dist"
